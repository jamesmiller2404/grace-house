import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ContentBlocks from "@/components/ContentBlocks";
import ContentSurface from "@/components/ContentSurface";
import { getCustomPageBySlug } from "@/payload/queries";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const page = await getCustomPageBySlug(slug);
  if (!page) return {};
  return {
    title: `${page.title} — Grace House`,
  };
}

/**
 * A custom (spare) page, rendered from the `custom-pages` collection in the
 * database (managed in /admin/collections/custom-pages).
 */
export default async function CustomPage({ params }: Params) {
  const { slug } = await params;
  const page = await getCustomPageBySlug(slug);
  if (!page) notFound();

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
      <h1 className="font-heading text-ink text-5xl">{page.title}</h1>
    </div>
  );

  const body =
    page.blocks.length > 0 ? (
      <ContentBlocks blocks={page.blocks} columns={page.columns} />
    ) : null;

  return (
    <main className="bg-cream flex-1 px-6 py-14">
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
            <li aria-current="page">{page.title}</li>
          </ol>
        </nav>

        {page.contentSurface?.enabled && page.contentSurface.includeHeading ? (
          <ContentSurface surface={page.contentSurface} className="mt-6">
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
    </main>
  );
}
