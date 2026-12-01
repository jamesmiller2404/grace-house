import ContentBlocks from "@/components/ContentBlocks";
import ContentSurface from "@/components/ContentSurface";
import type { ContentBlock } from "@/lib/contentBlocks";
import type { ContentSurfaceConfig } from "@/lib/contentSurface";

export type WelcomeProps = {
  title: string;
  contentSurface?: ContentSurfaceConfig;
  blocks: ContentBlock[];
};

/** Render the homepage "What is Grace House" section from its ordered blocks. */
export default function Welcome({
  title,
  contentSurface,
  blocks,
}: WelcomeProps) {
  const heading = (
    <>
      <div className="bg-gold mb-4 h-[4px] w-28 rounded-full" />
      <h2 className="font-heading text-5xl text-anchor">{title}</h2>
    </>
  );

  const body =
    blocks.length > 0 ? (
      <ContentBlocks blocks={blocks} headingLevel="h3" />
    ) : null;

  return (
    <section id="welcome" className="bg-cream px-6 py-14">
      <div className="mx-auto max-w-6xl">
        {contentSurface?.enabled && contentSurface.includeHeading ? (
          <ContentSurface surface={contentSurface}>
            {heading}
            {body}
          </ContentSurface>
        ) : (
          <>
            {heading}
            {body && (
              <ContentSurface surface={contentSurface} className="mt-8">
                {body}
              </ContentSurface>
            )}
          </>
        )}
      </div>
    </section>
  );
}
