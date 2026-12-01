import ContentBlocks from "@/components/ContentBlocks";
import ContentSurface from "@/components/ContentSurface";
import type { CustomPageContent } from "@/content/customPages";

export type CustomPageSectionProps = {
  /** The custom (spare) page to show as a home page section. */
  page: CustomPageContent;
};

/**
 * A custom page rendered as a home page section — shares its standardized
 * blocks and optional ContentSurface card with `/pages/<slug>`.
 */
export default function CustomPageSection({ page }: CustomPageSectionProps) {
  const heading = (
    <div
      className={
        page.titleAlignment === "center"
          ? "text-center"
          : page.titleAlignment === "right"
            ? "text-right"
            : "text-left"
      }
    >
      <div
        className={`bg-gold mb-4 h-[4px] w-28 rounded-full ${
          page.titleAlignment === "center"
            ? "mx-auto"
            : page.titleAlignment === "right"
              ? "ml-auto"
              : ""
        }`}
      />
      <h2 className="font-heading text-ink text-4xl sm:text-5xl">
        {page.title}
      </h2>
    </div>
  );

  const body =
    page.blocks.length > 0 ? (
      <ContentBlocks blocks={page.blocks} columns={page.columns} />
    ) : null;

  return (
    <section className="bg-cream text-ink px-6 py-14">
      <div className="mx-auto max-w-6xl">
        {page.contentSurface?.enabled && page.contentSurface.includeHeading ? (
          <ContentSurface surface={page.contentSurface}>
            {heading}
            {body}
          </ContentSurface>
        ) : (
          <>
            {heading}
            {body && (
              <ContentSurface surface={page.contentSurface} className="mt-8">
                {body}
              </ContentSurface>
            )}
          </>
        )}
      </div>
    </section>
  );
}
