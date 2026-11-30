import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { getDonate } from "@/payload/queries";
import { splitBlockParagraphs } from "@/lib/splitBlockParagraphs";
import { RichText } from "@payloadcms/richtext-lexical/react";
import YouTubeEmbed from "@/components/YouTubeEmbed";
import DividerImage from "@/components/DividerImage";

export const metadata: Metadata = {
  title: "Donate — Grace House",
};

/**
 * The Donate page, reading its content from the `donate` collection in the
 * database (managed in /admin/collections/donate). Renders at request time,
 * so admin-panel edits show up immediately.
 */
export default async function SupportPage() {
  const d = await getDonate();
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
            <li aria-hidden className="text-ink/60 font-normal">›</li>
            <li aria-current="page">Donate</li>
          </ol>
        </nav>

        <div className="bg-gold mb-4 h-[4px] w-28 rounded-full" />
        <h1 className="font-heading text-ink text-5xl">{d.title}</h1>
        {d.introContent ? (
          <div className="mt-4 max-w-[60ch] text-lg leading-relaxed [&_a]:font-semibold [&_a]:underline [&_a]:underline-offset-4">
            <RichText data={d.introContent as never} />
          </div>
        ) : (
          <p className="mt-4 max-w-[60ch] text-lg leading-relaxed">{d.intro}</p>
        )}

        <div className="mt-10 grid gap-8 md:grid-cols-2">
          {/* PayPal */}
          <section
            aria-labelledby="paypal-title"
            className="border-anchor/15 rounded-lg border bg-white p-6 shadow-sm sm:p-8"
          >
            <h2 id="paypal-title" className="font-heading text-ink text-3xl">
              {d.paypal.heading}
            </h2>
            <p className="mt-3 leading-relaxed">
              {d.paypal.bodyStart}{" "}
              <a
                href={`mailto:${d.paypal.email}`}
                className="font-semibold break-all underline underline-offset-4 hover:underline"
              >
                {d.paypal.email}
              </a>{" "}
              {d.paypal.bodyEnd}
            </p>
            <a
              href={d.paypal.buttonHref}
              target="_blank"
              rel="noopener noreferrer"
              style={{ borderRadius: "8px" }}
              className="bg-terra hover:bg-terra/90 mt-6 inline-block rounded-md px-6 py-3 text-lg font-bold text-white transition-colors"
            >
              {d.paypal.buttonLabel}
            </a>
          </section>

          {/* Venmo */}
          <section
            aria-labelledby="venmo-title"
            className="border-anchor/15 rounded-lg border bg-white p-6 shadow-sm sm:p-8"
          >
            <h2 id="venmo-title" className="font-heading text-ink text-3xl">
              {d.venmo.heading}
            </h2>
            <p className="mt-3 leading-relaxed">
              {d.venmo.bodyStart}{" "}
              <a
                href={d.venmo.profileHref}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold underline underline-offset-4 hover:underline"
              >
                {d.venmo.username}
              </a>
              {d.venmo.bodyEnd}
            </p>
            <a
              href={d.venmo.buttonHref}
              target="_blank"
              rel="noopener noreferrer"
              style={{ borderRadius: "8px" }}
              className="bg-anchor hover:bg-anchor/90 mt-6 inline-block rounded-md px-6 py-3 text-lg font-bold text-white transition-colors"
            >
              {d.venmo.buttonLabel}
            </a>
          </section>
        </div>

        <div className="text-ink/70 mt-10 max-w-[70ch] text-base leading-relaxed [&_a]:font-semibold [&_a]:underline [&_a]:underline-offset-4">
          {d.note.content ? (
            <RichText data={d.note.content as never} />
          ) : (
            <p>{d.note.text}</p>
          )}
          {" "}
          <a href={d.note.phoneHref}>{d.note.phone}</a>.
        </div>
        <hr className="border-anchor/20 my-12" />

        {/* Additional text blocks (e.g. Underground Clothing Connection) */}
        <div className="max-w-[70ch]">
          {d.blocks.map((block, i) => {
            if (block.type === "Divider" && block.image) {
              return (
                <DividerImage
                  key={i}
                  image={block.image}
                  align={block.align}
                />
              );
            }
            if (block.type === "Video" && block.videoUrl) {
              return (
                <YouTubeEmbed
                  key={i}
                  videoUrl={block.videoUrl}
                  caption={block.caption}
                />
              );
            }
            if (block.type === "Photo") {
              if (!block.image) return null;
              return (
                <figure key={i} className="my-8">
                  <div className="inline-block max-w-full overflow-hidden rounded-lg">
                    <Image
                      src={block.image}
                      alt={block.caption || ""}
                      width={1200}
                      height={800}
                      className="block h-auto max-h-[80vh] w-auto max-w-full"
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
                    <figcaption className="text-ink/70 mt-2 text-sm italic">
                      {block.caption}
                    </figcaption>
                  )}
                </figure>
              );
            }
            if (block.type === "Paragraph" && block.content) {
              return (
                <div
                  key={i}
                  className="mt-6 leading-relaxed [&_a]:font-semibold [&_a]:underline [&_a]:underline-offset-4 [&_p]:mt-3"
                >
                  <RichText data={block.content as never} />
                </div>
              );
            }
            return block.type === "Heading" ? (
              <h2
                key={i}
                className="font-heading text-ink mt-10 text-3xl sm:text-4xl"
              >
                {block.text}
              </h2>
            ) : (
              splitBlockParagraphs(block.text ?? "").map((paragraph, paragraphIndex, paragraphs) => (
                <p
                  key={`${i}-${paragraphIndex}`}
                  className={`whitespace-pre-line leading-relaxed ${
                    i === 0 && paragraphIndex === 0 ? "mt-4" : "mt-6"
                  }`}
                >
                  {paragraph}
                  {paragraphIndex === paragraphs.length - 1 && block.linkLabel && block.linkHref && (
                    <>
                      {" "}
                      <a
                        href={block.linkHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={
                          block.linkLabel.length > 30
                            ? "break-all underline underline-offset-4 hover:underline"
                            : "underline underline-offset-4 hover:underline"
                        }
                      >
                        {block.linkLabel}
                      </a>
                    </>
                  )}
                </p>
              ))
            );
          })}
        </div>
      </div>
    </main>
  );
}
