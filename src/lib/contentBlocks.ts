import { lexicalToText } from "@/lib/lexicalToText";

export type BlockAlign = "left" | "center" | "right";
export type ParagraphTextAlign = "left" | "justify" | "right";
export type ParagraphWidth = "narrow" | "standard" | "wide";
export type HeadingSize = "large" | "medium" | "small";
export type MediaSize = "small" | "medium" | "large" | "full";
export type ButtonStyle = "primary" | "secondary" | "outline";
export type CalloutStyle = "quote" | "card";
export type ImageSide = "left" | "right";
export type SpacerSize = "small" | "medium" | "large";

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
    }
  | {
      type: "button";
      label: string;
      url: string;
      style?: ButtonStyle;
      openInNewTab?: boolean;
      blockAlign?: BlockAlign;
    }
  | {
      type: "callout";
      content?: unknown;
      text?: string;
      attribution?: string;
      style?: CalloutStyle;
      blockAlign?: BlockAlign;
      textWidth?: ParagraphWidth;
    }
  | {
      type: "imageText";
      image: string;
      alt: string;
      caption?: string;
      imageSide?: ImageSide;
      showBorder?: boolean;
      imagePositionX?: number;
      imagePositionY?: number;
      imageZoom?: number;
      content?: unknown;
      text?: string;
      dropCap?: boolean;
      textAlign?: ParagraphTextAlign;
    }
  | {
      type: "spacer";
      size?: SpacerSize;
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
  buttonLabel?: unknown;
  buttonUrl?: unknown;
  buttonStyle?: unknown;
  buttonNewTab?: unknown;
  calloutAttribution?: unknown;
  calloutStyle?: unknown;
  imageSide?: unknown;
  spacerSize?: unknown;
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

function parseBlockAlign(value: unknown, fallback: BlockAlign): BlockAlign {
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

function parseButtonStyle(value: unknown): ButtonStyle {
  return value === "secondary" || value === "outline" ? value : "primary";
}

function parseCalloutStyle(value: unknown): CalloutStyle {
  return value === "card" ? "card" : "quote";
}

function parseImageSide(value: unknown): ImageSide {
  return value === "right" ? "right" : "left";
}

function parseSpacerSize(value: unknown): SpacerSize {
  return value === "small" || value === "large" ? value : "medium";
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
      alt: resolved.alt || (typeof rel.name === "string" ? rel.name : ""),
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

    if (rawType === "Spacer" || rawType === "spacer") {
      return [
        {
          type: "spacer",
          size: parseSpacerSize(block.spacerSize),
        },
      ];
    }

    if (rawType === "Button" || rawType === "button") {
      const label =
        typeof block.buttonLabel === "string" ? block.buttonLabel.trim() : "";
      const url =
        typeof block.buttonUrl === "string" ? block.buttonUrl.trim() : "";
      if (!label || !url) return [];
      return [
        {
          type: "button",
          label,
          url,
          style: parseButtonStyle(block.buttonStyle),
          openInNewTab: block.buttonNewTab === true,
          blockAlign: parseBlockAlign(block.blockAlign, defaultBlockAlign),
        },
      ];
    }

    if (rawType === "Callout" || rawType === "callout") {
      const hasContent =
        block.content != null &&
        lexicalToText(
          block.content as Parameters<typeof lexicalToText>[0],
        ).trim().length > 0;
      const text = typeof block.text === "string" ? block.text : "";
      if (!hasContent && !text.trim()) return [];
      const attribution =
        typeof block.calloutAttribution === "string" &&
        block.calloutAttribution.trim()
          ? block.calloutAttribution.trim()
          : undefined;
      return [
        {
          type: "callout",
          content: hasContent ? block.content : undefined,
          text: text.trim() ? text : undefined,
          attribution,
          style: parseCalloutStyle(block.calloutStyle),
          blockAlign: parseBlockAlign(block.blockAlign, defaultBlockAlign),
          textWidth: parseTextWidth(block.textWidth),
        },
      ];
    }

    if (rawType === "ImageText" || rawType === "imageText") {
      const { url, alt } = resolveImage(block.image);
      const hasContent =
        block.content != null &&
        lexicalToText(
          block.content as Parameters<typeof lexicalToText>[0],
        ).trim().length > 0;
      const text = typeof block.text === "string" ? block.text : "";
      if (!url && !hasContent && !text.trim()) return [];
      const caption =
        typeof block.caption === "string" && block.caption.trim()
          ? block.caption
          : undefined;
      return [
        {
          type: "imageText",
          image: url,
          alt: alt || caption || "",
          caption,
          imageSide: parseImageSide(block.imageSide),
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
          content: hasContent ? block.content : undefined,
          text: text.trim() ? text : undefined,
          dropCap: block.dropCap === true,
          textAlign: parseTextAlign(block.textAlign),
        },
      ];
    }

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
