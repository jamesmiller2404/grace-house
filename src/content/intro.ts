import type { ContentBlock } from "@/lib/contentBlocks";
import type { ContentSurfaceConfig } from "@/lib/contentSurface";

/**
 * "What is Grace House" — homepage section content and fallback values.
 * The admin collection supplies a title and standardized ContentBlocks;
 * these defaults keep the homepage populated before the first save.
 */
export type IntroBlock = ContentBlock;

export type IntroContent = {
  title: string;
  contentSurface?: ContentSurfaceConfig;
  blocks: ContentBlock[];
};

export const introDefaults: IntroContent = {
  title: "What is Grace House",
  blocks: [
    {
      type: "paragraph",
      text: "Grace House NorCal is a faith-based discipleship program in Sacramento, California, dedicated to helping men and women overcome life’s challenges, rebuild their lives, and discover lasting hope through spiritual growth, personal accountability, and strong moral values. Through compassionate support and lasting relationships, we strive to see families restored and give hope to the hopeless.",
    },
  ],
};
