import ContentBlocks from "@/components/ContentBlocks";
import type { ContentBlock } from "@/lib/contentBlocks";

export type WelcomeProps = {
  title: string;
  blocks: ContentBlock[];
};

/** Render the homepage "What is Grace House" section from its ordered blocks. */
export default function Welcome({ title, blocks }: WelcomeProps) {
  return (
    <section id="welcome" className="bg-cream px-6 py-14">
      <div className="mx-auto max-w-6xl">
        <div className="bg-gold mb-4 h-[4px] w-28 rounded-full" />
        <h2 className="font-heading text-5xl text-anchor">{title}</h2>
        <ContentBlocks blocks={blocks} headingLevel="h3" />
      </div>
    </section>
  );
}
