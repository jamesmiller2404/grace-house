import Image from "next/image";
import Link from "next/link";
import type { BlockAlign, ContentBlock } from "@/lib/contentBlocks";
import { splitBlockParagraphs } from "@/lib/splitBlockParagraphs";
import { RichText } from "@payloadcms/richtext-lexical/react";
import YouTubeEmbed from "@/components/YouTubeEmbed";
import DividerImage from "@/components/DividerImage";

export type ContentBlocksProps = {
  blocks: ContentBlock[];
  /** Multi-column grid mode (used by Custom Pages when 2 or 3 columns are picked). */
  columns?: "1" | "2" | "3";
  /** Heading HTML level ("h2" for pages, "h3" for sections under an H2 title). */
  headingLevel?: "h2" | "h3";
  /** Heading color token ("ink" default, "anchor" on Stories/Events/Donate). */
  headingTone?: "ink" | "anchor";
  /** Fallback block alignment if a block omits `blockAlign`. */
  defaultBlockAlign?: BlockAlign;
  /** Fallback photo border if a photo block omits `showBorder`. */
  defaultPhotoBorder?: boolean;
};

const HEADING_SIZE_CLASSES = {
  large: "text-4xl sm:text-5xl",
  medium: "text-3xl sm:text-4xl",
  small: "text-2xl sm:text-3xl",
} as const;

const PARAGRAPH_WIDTH_CLASSES = {
  narrow: "max-w-[50ch]",
  standard: "max-w-[70ch]",
  wide: "max-w-none",
} as const;

const MEDIA_SIZE_CLASSES = {
  small: "max-w-sm",
  medium: "max-w-xl",
  large: "max-w-2xl",
  full: "w-full max-w-none",
} as const;

const SPACER_HEIGHT_CLASSES = {
  small: "h-6",
  medium: "h-12",
  large: "h-20",
} as const;

const BUTTON_STYLE_CLASSES = {
  primary:
    "bg-terra text-white border-2 border-transparent hover:bg-terra/90 focus-visible:outline-terra",
  secondary:
    "bg-lift text-anchor border-2 border-transparent hover:bg-gold focus-visible:outline-gold",
  outline:
    "bg-transparent text-anchor border-2 border-anchor hover:bg-anchor hover:text-cream focus-visible:outline-anchor",
} as const;

function textAlignClass(
  align: "left" | "justify" | "right" | undefined,
): string {
  if (align === "justify") return "text-justify";
  if (align === "right") return "text-right";
  return "text-left";
}

function blockMarginAlignClass(align: BlockAlign): string {
  if (align === "center") return "mx-auto";
  if (align === "right") return "ml-auto";
  return "";
}

function figureFlexAlignClass(align: BlockAlign): string {
  if (align === "center") return "items-center text-center";
  if (align === "right") return "items-end text-right";
  return "items-start text-left";
}

function flexJustifyClass(align: BlockAlign): string {
  if (align === "center") return "justify-center";
  if (align === "right") return "justify-end";
  return "justify-start";
}

function headingAlignClass(align: BlockAlign): string {
  if (align === "center") return "text-center";
  if (align === "right") return "text-right";
  return "text-left";
}

/**
 * Single unified frontend renderer for standardized content blocks across the
 * entire site: Mission, Custom Pages, Custom Page Home Section, Intro/Welcome,
 * Donate, Events, Feeding the Streets, and Stories (Lives Changed).
 */
export default function ContentBlocks({
  blocks,
  columns = "1",
  headingLevel = "h2",
  headingTone = "ink",
  defaultBlockAlign = "left",
  defaultPhotoBorder = true,
}: ContentBlocksProps) {
  const isMultiColumn = columns === "2" || columns === "3";
  const gridClass =
    columns === "3"
      ? "mt-8 grid items-start gap-8 sm:grid-cols-2 lg:grid-cols-3"
      : columns === "2"
        ? "mt-8 grid items-start gap-8 md:grid-cols-2"
        : "";
  const HeadingTag = headingLevel === "h3" ? "h3" : "h2";
  const headingColorClass =
    headingTone === "anchor" ? "text-anchor" : "text-ink";

  const content = blocks.map((block, i) => {
    if (block.type === "spacer") {
      return (
        <div
          key={i}
          aria-hidden="true"
          className={`${SPACER_HEIGHT_CLASSES[block.size ?? "medium"]} ${isMultiColumn ? "col-span-full" : ""}`}
        />
      );
    }

    if (block.type === "divider") {
      return (
        <DividerImage
          key={i}
          image={block.image}
          alt={block.alt}
          align={block.align}
          className={isMultiColumn ? "col-span-full" : ""}
        />
      );
    }

    if (block.type === "button") {
      const align = block.blockAlign ?? defaultBlockAlign;
      const btnClasses = `inline-flex items-center justify-center rounded-lg px-6 py-3 font-sans text-base font-bold tracking-wide transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${BUTTON_STYLE_CLASSES[block.style ?? "primary"]}`;
      const isInternal = block.url.startsWith("/") && !block.openInNewTab;
      const isExternal =
        block.openInNewTab || /^https?:\/\//i.test(block.url);

      return (
        <div
          key={i}
          className={`flex ${isMultiColumn ? "" : "mt-8"} ${flexJustifyClass(align)}`}
        >
          {isInternal ? (
            <Link href={block.url} className={btnClasses}>
              {block.label}
            </Link>
          ) : (
            <a
              href={block.url}
              {...(isExternal
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {})}
              className={btnClasses}
            >
              {block.label}
            </a>
          )}
        </div>
      );
    }

    if (block.type === "callout") {
      const align = block.blockAlign ?? defaultBlockAlign;
      const widthClass = isMultiColumn
        ? ""
        : `${PARAGRAPH_WIDTH_CLASSES[block.textWidth ?? "standard"]} ${blockMarginAlignClass(align)}`;

      if (block.style === "card") {
        return (
          <figure key={i} className={`${isMultiColumn ? "" : "mt-8"} ${widthClass}`}>
            <div className="border-gold/80 rounded-lg border border-l-4 bg-white/85 p-6 shadow-sm sm:p-8">
              <div className="text-ink/90 text-lg leading-relaxed [&_a]:font-semibold [&_a]:underline [&_a]:underline-offset-4 [&_p]:mt-4 [&_p:first-child]:mt-0">
                {block.content ? (
                  <RichText data={block.content as never} />
                ) : (
                  <p className="whitespace-pre-line">{block.text}</p>
                )}
              </div>
              {block.attribution && (
                <figcaption className="text-terra mt-4 text-sm font-bold tracking-[0.12em] uppercase">
                  {block.attribution}
                </figcaption>
              )}
            </div>
          </figure>
        );
      }

      return (
        <figure key={i} className={`${isMultiColumn ? "" : "mt-8"} ${widthClass}`}>
          <blockquote className="flex gap-4">
            <span
              className="bg-gold w-1.5 shrink-0 self-stretch rounded-full"
              aria-hidden="true"
            />
            <div className="font-heading text-anchor text-2xl leading-snug sm:text-3xl [&_a]:underline [&_a]:underline-offset-4 [&_p]:m-0 [&_p+p]:mt-4">
              {block.content ? (
                <RichText data={block.content as never} />
              ) : (
                <p className="whitespace-pre-line">{block.text}</p>
              )}
            </div>
          </blockquote>
          {block.attribution && (
            <figcaption className="text-terra mt-3 pl-5 text-sm font-bold tracking-[0.12em] uppercase">
              {block.attribution}
            </figcaption>
          )}
        </figure>
      );
    }

    if (block.type === "imageText") {
      const showBorder = block.showBorder ?? defaultPhotoBorder;
      const borderClass = showBorder ? "border-ink border-2" : "";
      const imageRight = block.imageSide === "right";
      const justificationClass = textAlignClass(block.textAlign);

      return (
        <div
          key={i}
          className={`grid items-center gap-8 md:grid-cols-2 lg:gap-12 ${
            isMultiColumn ? "col-span-full mt-4" : "mt-10"
          }`}
        >
          {block.image && (
            <figure className={imageRight ? "md:order-2" : "md:order-1"}>
              <div className={`w-full overflow-hidden rounded-lg ${borderClass}`}>
                <Image
                  src={block.image}
                  alt={block.alt}
                  width={1200}
                  height={800}
                  sizes="(min-width:768px) 50vw, 100vw"
                  className="block h-auto w-full object-cover"
                  style={
                    block.imageZoom && block.imageZoom > 100
                      ? {
                          transform: `scale(${block.imageZoom / 100})`,
                          transformOrigin: `${block.imagePositionX ?? 50}% ${block.imagePositionY ?? 50}%`,
                        }
                      : undefined
                  }
                />
              </div>
              {block.caption && (
                <figcaption className="text-ink/80 mt-2 text-base">
                  {block.caption}
                </figcaption>
              )}
            </figure>
          )}
          <div
            className={`${imageRight ? "md:order-1" : "md:order-2"} ${
              !block.image ? "md:col-span-2" : ""
            }`}
          >
            {block.content ? (
              <div
                className={`text-ink/90 leading-relaxed [&_a]:font-semibold [&_a]:underline [&_a]:underline-offset-4 [&_p]:mt-6 [&_p:first-child]:mt-0 ${
                  block.dropCap ? "drop-cap-block" : ""
                } ${justificationClass}`}
              >
                <RichText
                  data={block.content as never}
                  disableTextAlign={Boolean(block.textAlign)}
                />
              </div>
            ) : block.text ? (
              <div className={justificationClass}>
                {splitBlockParagraphs(block.text).map(
                  (paragraph, paragraphIndex) => (
                    <p
                      key={`${i}-${paragraphIndex}`}
                      className={`text-ink/90 whitespace-pre-line leading-relaxed ${
                        paragraphIndex === 0 ? "mt-0" : "mt-6"
                      } ${block.dropCap && paragraphIndex === 0 ? "drop-cap flow-root" : ""}`}
                    >
                      {paragraph}
                    </p>
                  ),
                )}
              </div>
            ) : null}
          </div>
        </div>
      );
    }

    if (block.type === "video") {
      const align = block.blockAlign ?? defaultBlockAlign;
      const sizeKey = block.mediaSize ?? "large";
      const sizeClass = isMultiColumn
        ? sizeKey === "full"
          ? "w-full"
          : `w-full ${MEDIA_SIZE_CLASSES[sizeKey]}`
        : `mt-10 w-full ${MEDIA_SIZE_CLASSES[sizeKey]}`;
      return (
        <div
          key={i}
          className={`${sizeClass} ${blockMarginAlignClass(align)}`}
        >
          <YouTubeEmbed videoUrl={block.videoUrl} caption={block.caption} />
        </div>
      );
    }

    if (block.type === "photo") {
      const align = block.blockAlign ?? defaultBlockAlign;
      const sizeKey = block.mediaSize ?? "large";
      const showBorder = block.showBorder ?? defaultPhotoBorder;
      const isFull = sizeKey === "full";
      const borderClass = showBorder ? "border-ink border-2" : "";
      const frameWidthClass = isMultiColumn
        ? isFull
          ? "w-full"
          : `w-full ${MEDIA_SIZE_CLASSES[sizeKey]}`
        : isFull
          ? "w-full"
          : `inline-block ${MEDIA_SIZE_CLASSES[sizeKey]}`;

      return (
        <figure
          key={i}
          className={`flex flex-col ${isMultiColumn ? "w-full" : "mt-10"} ${figureFlexAlignClass(align)}`}
        >
          <div
            className={`overflow-hidden rounded-lg ${borderClass} ${frameWidthClass}`}
          >
            <Image
              src={block.image}
              alt={block.alt}
              width={1200}
              height={800}
              sizes={
                columns === "3"
                  ? "(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
                  : columns === "2"
                    ? "(min-width:768px) 50vw, 100vw"
                    : isFull
                      ? "(min-width:1024px) 1152px, 100vw"
                      : "(min-width:1024px) 50vw, 100vw"
              }
              className={
                isMultiColumn || isFull
                  ? "block h-auto w-full object-cover"
                  : "block h-auto max-h-[80vh] w-auto max-w-full"
              }
              style={
                block.imageZoom && block.imageZoom > 100
                  ? {
                      transform: `scale(${block.imageZoom / 100})`,
                      transformOrigin: `${block.imagePositionX ?? 50}% ${block.imagePositionY ?? 50}%`,
                    }
                  : undefined
              }
            />
          </div>
          {block.caption && (
            <figcaption className="text-ink/80 mt-2 text-base">
              {block.caption}
            </figcaption>
          )}
        </figure>
      );
    }

    const link =
      block.linkLabel && block.linkHref
        ? { href: block.linkHref, label: block.linkLabel }
        : null;

    if (block.type === "heading") {
      const align = block.blockAlign ?? defaultBlockAlign;
      const sizeClass = HEADING_SIZE_CLASSES[block.headingSize ?? "medium"];
      return (
        <HeadingTag
          key={i}
          className={`font-heading ${headingColorClass} ${sizeClass} ${headingAlignClass(align)} ${
            isMultiColumn ? "col-span-full mt-4" : "mt-10"
          }`}
        >
          {block.text}
          {link && (
            <>
              {" "}
              <BlockLink href={link.href} label={link.label} />
            </>
          )}
        </HeadingTag>
      );
    }

    // Paragraph block
    const align = block.blockAlign ?? defaultBlockAlign;
    const widthClass = isMultiColumn
      ? ""
      : `${PARAGRAPH_WIDTH_CLASSES[block.textWidth ?? "standard"]} ${blockMarginAlignClass(align)}`;
    const justificationClass = textAlignClass(block.textAlign);

    if (block.content) {
      return (
        <div
          key={i}
          className={`text-ink/90 leading-relaxed [&_p]:mt-6 [&_p:first-child]:mt-4 [&_a]:font-semibold [&_a]:underline [&_a]:underline-offset-4 ${
            isMultiColumn ? "[&_p:first-child]:mt-0" : ""
          } ${block.dropCap ? "drop-cap-block" : ""} ${widthClass} ${justificationClass}`}
        >
          <RichText
            data={block.content as never}
            disableTextAlign={Boolean(block.textAlign)}
          />
        </div>
      );
    }

    const paragraphs = splitBlockParagraphs(block.text);
    const renderedParagraphs = paragraphs.map((paragraph, paragraphIndex) => (
      <p
        key={`${i}-${paragraphIndex}`}
        className={`text-ink/90 whitespace-pre-line leading-relaxed ${
          isMultiColumn && paragraphIndex === 0
            ? "mt-0"
            : i === 0 && paragraphIndex === 0
              ? "mt-4"
              : "mt-6"
        } ${block.dropCap && paragraphIndex === 0 ? "drop-cap flow-root" : ""}`}
      >
        {paragraph}
        {paragraphIndex === paragraphs.length - 1 && link && (
          <>
            {" "}
            <BlockLink href={link.href} label={link.label} />
          </>
        )}
      </p>
    ));

    return (
      <div
        key={i}
        className={`${widthClass} ${justificationClass}`.trim() || undefined}
      >
        {renderedParagraphs}
      </div>
    );
  });

  if (isMultiColumn) {
    return <div className={gridClass}>{content}</div>;
  }
  return <>{content}</>;
}

/**
 * Legacy optional link attached to older plain-text paragraph/heading blocks.
 */
function BlockLink({ href, label }: { href: string; label: string }) {
  const classes =
    label.length > 30
      ? "break-all underline underline-offset-4 hover:underline"
      : "underline underline-offset-4 hover:underline";
  if (href.startsWith("/")) {
    return (
      <Link href={href} className={`font-semibold ${classes}`}>
        {label}
      </Link>
    );
  }
  const external = /^https?:\/\//i.test(href);
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={`font-semibold ${classes}`}
    >
      {label}
    </a>
  );
}
