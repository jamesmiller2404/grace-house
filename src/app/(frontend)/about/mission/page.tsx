import Link from "next/link";
import ContentBlocks from "@/components/ContentBlocks";
import ContentSurface from "@/components/ContentSurface";
import { getMissionPage } from "@/payload/queries";

export const metadata = {
  title: "Mission — Grace House",
};

/**
 * The Mission page, reading its Title, heading alignment, optional background
 * card surface, and blocks from the `mission-page` collection in the database.
 * No default body text is displayed when no paragraph block is present.
 */
export default async function MissionPage() {
  const { title, titleAlignment, contentSurface, blocks } =
    await getMissionPage();

  const heading = (
    <div
      className={
        titleAlignment === "center"
          ? "text-center"
          : titleAlignment === "right"
            ? "text-right"
            : "text-left"
      }
    >
      <div
        className={`bg-gold mb-4 h-[4px] w-28 rounded-full ${
          titleAlignment === "center"
            ? "mx-auto"
            : titleAlignment === "right"
              ? "ml-auto"
              : ""
        }`}
      />
      <h1 className="font-heading text-ink text-5xl">{title}</h1>
    </div>
  );

  const body = blocks.length > 0 ? <ContentBlocks blocks={blocks} /> : null;

  return (
    <main className="flex-1 bg-cream px-6 py-14">
      <div className="mx-auto max-w-6xl">
        <nav
          aria-label="Breadcrumb"
          className="text-terra pb-1 text-base font-bold"
        >
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/" className="underline-offset-4 hover:underline">
                Home
              </Link>
            </li>
            <li aria-hidden className="text-ink/60 font-normal">
              ›
            </li>
            <li aria-current="page">{title}</li>
          </ol>
        </nav>

        {contentSurface.enabled && contentSurface.includeHeading ? (
          <ContentSurface surface={contentSurface} className="mt-6">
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
    </main>
  );
}
