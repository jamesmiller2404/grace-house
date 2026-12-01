import { lexicalToText } from "@/lib/lexicalToText";

export type BlockAlign = "left" | "center" | "right";
export type ParagraphTextAlign = "left" | "justify" | "right";
export type ParagraphWidth = "narrow" | "standard" | "wide";
export type HeadingSize = "large" | "medium" | "small";
export type MediaSize = "small" | "medium" | "large" | "full";

/**
 * Canonical content block shared across all block-based collections
 * (Mission Page, Custom Pages, Donate, Events, Feeding the Streets,
 * Intro/Welcome, and Stories / Lives Changed).
 */
export type ContentBlock =
  | {
      type: "paragraph";
      text: string;
      /** Lexical rich-text content; preferred over legacy plain text. */
      content?: unknown;
      /** Style the opening character of the first word as a drop cap. */
      dropCap?: boolean;
      /** Sentence justification inside the paragraph. */
      textAlign?: ParagraphTextAlign;
      /** Horizontal placement of the paragraph block on the page. */
      blockAlign?: BlockAlign;
      /** Reading measure width of the paragraph block. */
      textWidth?: ParagraphWidth;
      /** Legacy optional link label (used on older plain-text blocks). */
      linkLabel?: string;
      /** Legacy optional link URL. */
      linkHref?: string;
    }
  | {
      type: "heading";
      text: string;
      /** Horizontal alignment of the heading. */
      blockAlign?: BlockAlign;
      /** Visual heading size. */
      headingSize?: HeadingSize;
      /** Legacy optional link label. */
      linkLabel?: string;
      /** Legacy optional link URL. */
      linkHref?: string;
    }
  | {
      type: "photo";
      image: string;
      alt: string;
      caption?: string;
      /** Horizontal placement of the photo (and caption) on the page. */
      blockAlign?: BlockAlign;
      /** Display width of the photo. */
      mediaSize?: MediaSize;
      /** Whether to show the 2px ink border frame around the photo. */
      showBorder?: boolean;
      /** Pan & zoom framing inside the photo frame. */
      imagePositionX?: number;
      imagePositionY?: number;
      imageZoom?: number;
    }
  | {
      type: "video";
      videoUrl: string;
      caption?: string;
      /** Horizontal placement of the video on the page. */
      blockAlign?: BlockAlign;
      /** Display width of the video player. */
      mediaSize?: MediaSize;
    }
  | {
      type: "divider";
      image: string;
      alt?: string;
      align?: BlockAlign;
    };

export type RawPayloadBlock = {
  type?: unknown;
  text?: unknown;
  content?: unknown;
  dropCap?: unknown;
  textAlign?: unknown;
  blockAlign?: unknown;
  textWidth?: unknown;
  headingSize?: unknown;
  mediaSize?: unknown;
  showBorder?: unknown;
  image?: unknown;
  imagePositionX?: unknown;
  imagePositionY?: unknown;
  imageZoom?: unknown;
  videoUrl?: unknown;
  caption?: unknown;
  dividerImagePath?: unknown;
  dividerImage?: unknown;
  dividerAlign?: unknown;
  linkLabel?: unknown;
  linkHref?: unknown;
};

export type MapPayloadBlocksOptions = {
  /** Default block alignment when unset on a document row (e.g. "center" for Stories). */
  defaultBlockAlign?: BlockAlign;
  /** Default photo border when unset on a document row (defaults to true). */
  defaultPhotoBorder?: boolean;
  /**
   * Optional custom image resolver (used by client-side live previews where
   * uploads may still be numeric IDs resolved asynchronously).
   */
  resolveImage?: (image: unknown) => { url: string; alt: string };
};

function parseBlockAlign(
  value: unknown,
  fallback: BlockAlign,
): BlockAlign {
  return value === "left" || value === "center" || value === "right"
    ? value
    : fallback;
}

function parseTextAlign(value: unknown): ParagraphTextAlign {
  return value === "justify" || value === "right" ? value : "left";
}

function parseTextWidth(value: unknown): ParagraphWidth {
  return value === "narrow" || value === "wide" ? value : "standard";
}

function parseHeadingSize(value: unknown): HeadingSize {
  return value === "large" || value === "small" ? value : "medium";
}

function parseMediaSize(value: unknown): MediaSize {
  return value === "small" || value === "medium" || value === "full"
    ? value
    : "large";
}

function defaultResolveImage(image: unknown): { url: string; alt: string } {
  if (typeof image === "string") {
    return { url: image, alt: "" };
  }
  if (image && typeof image === "object") {
    const obj = image as {
      url?: unknown;
      thumbnailURL?: unknown;
      alt?: unknown;
    };
    const url =
      typeof obj.url === "string" && obj.url
        ? obj.url
        : typeof obj.thumbnailURL === "string"
          ? obj.thumbnailURL
          : "";
    const alt = typeof obj.alt === "string" ? obj.alt : "";
    return { url, alt };
  }
  return { url: "", alt: "" };
}

function resolveDivider(block: RawPayloadBlock): {
  image: string;
  alt: string;
  align: BlockAlign;
} {
  const align = parseBlockAlign(block.dividerAlign, "center");
  if (
    typeof block.dividerImagePath === "string" &&
    block.dividerImagePath.trim()
  ) {
    return {
      image: block.dividerImagePath.trim(),
      alt: "",
      align,
    };
  }
  if (block.dividerImage && typeof block.dividerImage === "object") {
    const rel = block.dividerImage as { name?: unknown; image?: unknown };
    const resolved = defaultResolveImage(rel.image);
    return {
      image: resolved.url,
      alt:
        resolved.alt || (typeof rel.name === "string" ? rel.name : ""),
      align,
    };
  }
  return { image: "", alt: "", align };
}

/**
 * Single mapper turning Payload collection block rows (from server queries OR
 * client-side live previews) into canonical `ContentBlock[]`.
 */
export function mapPayloadBlocks(
  rawBlocks: readonly unknown[] | null | undefined,
  options: MapPayloadBlocksOptions = {},
): ContentBlock[] {
  if (!Array.isArray(rawBlocks) || rawBlocks.length === 0) return [];
  const defaultBlockAlign = options.defaultBlockAlign ?? "left";
  const defaultPhotoBorder = options.defaultPhotoBorder ?? true;
  const resolveImage = options.resolveImage ?? defaultResolveImage;

  return rawBlocks.flatMap((entry): ContentBlock[] => {
    if (!entry || typeof entry !== "object") return [];
    const block = entry as RawPayloadBlock;
    const rawType = typeof block.type === "string" ? block.type : "Paragraph";

    if (rawType === "Divider" || rawType === "divider") {
      const divider = resolveDivider(block);
      if (!divider.image) return [];
      return [{ type: "divider", ...divider }];
    }

    if (rawType === "Video" || rawType === "video") {
      const videoUrl = typeof block.videoUrl === "string" ? block.videoUrl : "";
      if (!videoUrl.trim()) return [];
      const caption =
        typeof block.caption === "string" && block.caption.trim()
          ? block.caption
          : undefined;
      return [
        {
          type: "video",
          videoUrl,
          caption,
          blockAlign: parseBlockAlign(block.blockAlign, defaultBlockAlign),
          mediaSize: parseMediaSize(block.mediaSize),
        },
      ];
    }

    if (rawType === "Photo" || rawType === "photo") {
      const { url, alt } = resolveImage(block.image);
      if (!url) return [];
      const caption =
        typeof block.caption === "string" && block.caption.trim()
          ? block.caption
          : undefined;
      return [
        {
          type: "photo",
          image: url,
          alt: alt || caption || "",
          caption,
          blockAlign: parseBlockAlign(block.blockAlign, defaultBlockAlign),
          mediaSize: parseMediaSize(block.mediaSize),
          showBorder:
            typeof block.showBorder === "boolean"
              ? block.showBorder
              : defaultPhotoBorder,
          imagePositionX:
            typeof block.imagePositionX === "number" &&
            Number.isFinite(block.imagePositionX)
              ? block.imagePositionX
              : 50,
          imagePositionY:
            typeof block.imagePositionY === "number" &&
            Number.isFinite(block.imagePositionY)
              ? block.imagePositionY
              : 50,
          imageZoom:
            typeof block.imageZoom === "number" &&
            Number.isFinite(block.imageZoom)
              ? block.imageZoom
              : 100,
        },
      ];
    }

    const linkLabel =
      typeof block.linkLabel === "string" && block.linkLabel.trim()
        ? block.linkLabel
        : undefined;
    const linkHref =
      typeof block.linkHref === "string" && block.linkHref.trim()
        ? block.linkHref
        : undefined;
    const text = typeof block.text === "string" ? block.text : "";

    if (rawType === "Heading" || rawType === "heading" || rawType === "h2") {
      if (!text.trim()) return [];
      return [
        {
          type: "heading",
          text,
          blockAlign: parseBlockAlign(block.blockAlign, defaultBlockAlign),
          headingSize: parseHeadingSize(block.headingSize),
          ...(linkLabel && linkHref ? { linkLabel, linkHref } : {}),
        },
      ];
    }

    const hasContent =
      block.content != null &&
      lexicalToText(
        block.content as Parameters<typeof lexicalToText>[0],
      ).trim().length > 0;

    if (!hasContent && !text.trim()) return [];

    return [
      {
        type: "paragraph",
        text,
        content: hasContent ? block.content : undefined,
        dropCap: block.dropCap === true,
        textAlign: parseTextAlign(block.textAlign),
        blockAlign: parseBlockAlign(block.blockAlign, defaultBlockAlign),
        textWidth: parseTextWidth(block.textWidth),
        ...(linkLabel && linkHref ? { linkLabel, linkHref } : {}),
      },
    ];
  });
}
