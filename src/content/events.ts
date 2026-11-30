/**
 * Event types shared by the section components, plus the initial content
 * used once to seed the Payload `events` collection (src/payload/seed.ts).
 *
 * The site no longer renders from this file: everything shown comes from
 * the `events` collection in the database via src/payload/queries.ts and is
 * managed in the admin panel (/admin/collections/events). The data below
 * only runs on first boot, when the collection is empty.
 */
export type EventItem = {
  title: string;
  /** ISO date string, e.g. "2026-10-18". */
  date: string;
  /** Start time shown on the card, e.g. "4:00 PM". */
  time: string;
  /** End time shown on the card, e.g. "6:00 PM". */
  endTime: string;
  /** Venue the event happens at, e.g. "Grace House". */
  location: string;
  /** City, e.g. "Sacramento, CA". */
  city: string;
  /** One-line description shown on the card under the title. */
  description: string;
  /** Cost shown on the card, e.g. "Free". */
  cost: string;
  /** Where "View event" links to. */
  href: string;
  /** Optional visibility ("Public" or "Private"); omitted when unset. */
  visibility?: string;
  /** Event image URL for the card thumbnail (absent when there is none). */
  image?: string;
  /** Composition of the thumbnail, same as the event page's image frame. */
  imagePositionX?: number;
  imagePositionY?: number;
  imageZoom?: number;
};

/**
 * Full content used to seed one event page per entry (mockup in
 * photoshop_assets/eventPage-genericMockup.png). These entries only seed
 * the `events` collection on first boot (see src/payload/seed.ts); after
 * that, every `/events/<slug>` page renders from the database via
 * src/payload/queries.ts.
 */
export type EventDetail = {
  slug: string;
  title: string;
  /** One-line description shown under the title. */
  description: string;
  /** Status pill, e.g. "Upcoming". */
  status: string;
  /** Optional visibility pill ("Public" or "Private"); omitted when unset. */
  visibility?: string;
  /** ISO date string, e.g. "2026-10-18". */
  date: string;
  /** e.g. "4:00pm". */
  startTime: string;
  /** e.g. "6:00pm". */
  endTime: string;
  /** Venue, e.g. "Grace House". */
  location: string;
  /** City, e.g. "Sacramento, CA". */
  city: string;
  /** e.g. "Free". */
  cost: string;
  /** Wide photo below the event facts. */
  image: string;
  /** Where the image sits in the frame — CSS object-position percentages. */
  imagePositionX?: number;
  imagePositionY?: number;
  imageZoom?: number;
  /**
   * Flexible content sections - each block is either a Heading or a
   * Paragraph, stacked in the order they appear (matching the Stories/Lives
   * Changed block pattern).
   */
  blocks: (
    | { type: "Heading"; text: string }
    | { type: "Paragraph"; text: string; content?: unknown }
    | {
        type: "Photo";
        image: string;
        caption?: string;
        imagePositionX?: number;
        imagePositionY?: number;
        imageZoom?: number;
      }
    | { type: "Video"; videoUrl: string; caption?: string }
    | { type: "Divider"; image: string; alt?: string; align?: "left" | "center" | "right" }
  )[];
  contact: { questions: string; phone: string; email: string };
};

export const eventDetails: EventDetail[] = [
  {
    slug: "halloween-haunted-house",
    title: "Halloween Haunted House",
    description:
      "A spooky (but family-friendly) haunted walkthrough with cider and treats.",
    status: "Upcoming",
    date: "2026-10-31",
    startTime: "4:00pm",
    endTime: "6:00pm",
    location: "St. Augustine Community Church",
    city: "Sacramento, CA",
    cost: "Free",
    image: "/images/halloween1.png",
    blocks: [
      {
        type: "Heading",
        text: "About the Haunted House",
      },
      {
        type: "Paragraph",
        text:
          "Join us for a spooky (but family-friendly) Halloween Haunted House, hosted at St. Augustine Community Church. Costumes encouraged — come enjoy the fun with the Grace House community.",
      },
      {
        type: "Heading",
        text: "What to Expect",
      },
      {
        type: "Paragraph",
        text:
          "Tour the haunted hallways room by room, then warm up with hot cider and treats in the fellowship area. A kids-friendly hour runs first, with slightly scarier walkthroughs after 5:00pm.",
      },
    ],
    contact: {
      questions: "Questions?",
      phone: "Call (916) 555-5555 or",
      email: "Email ghemail@gmail.com",
    },
  },
  {
    slug: "friends-giving",
    title: "Friends Giving Dinner",
    description:
      "A family-style dinner with residents, graduates, families and friends.",
    status: "Upcoming",
    date: "2026-11-24",
    startTime: "4:00pm",
    endTime: "6:00pm",
    location: "Grace House",
    city: "Sacramento, CA",
    cost: "Free",
    image: "/images/dinner1.png",
    blocks: [
      {
        type: "Heading",
        text: "About the Dinner",
      },
      {
        type: "Paragraph",
        text:
          "An evening meal with residents, graduates, families and friends. Come hungry and meet the people behind Grace House.",
      },
      {
        type: "Heading",
        text: "What to Expect",
      },
      {
        type: "Paragraph",
        text:
          "Dinner is served family style at long tables. You do not need to bring anything. A few residents will share a little of their story, and then it is just a good meal.",
      },
    ],
    contact: {
      questions: "Questions?",
      phone: "Call (916) 555-5555 or",
      email: "Email ghemail@gmail.com",
    },
  },
  {
    slug: "christmas-dinner",
    title: "Christmas Dinner",
    description:
      "A warm holiday meal so no one spends Christmas evening alone.",
    status: "Upcoming",
    date: "2026-12-25",
    startTime: "4:00pm",
    endTime: "6:00pm",
    location: "Grace House",
    city: "Sacramento, CA",
    cost: "Free",
    image: "/images/christmas1.png",
    blocks: [
      {
        type: "Heading",
        text: "About the Dinner",
      },
      {
        type: "Paragraph",
        text:
          "Spend Christmas evening with the Grace House community. A warm holiday meal for residents, graduates, families and friends — no one should be alone on Christmas.",
      },
      {
        type: "Heading",
        text: "What to Expect",
      },
      {
        type: "Paragraph",
        text:
          "A festive family-style dinner with holiday decorations, carols between courses, and a small gift for every guest. Just come as you are; the house provides everything.",
      },
    ],
    contact: {
      questions: "Questions?",
      phone: "Call (916) 555-5555 or",
      email: "Email ghemail@gmail.com",
    },
  },
  {
    slug: "spring-open-house",
    title: "Spring Open House",
    description:
      "Tour the house and meet the people behind a season of recovery.",
    status: "Upcoming",
    date: "2027-03-20",
    startTime: "4:00pm",
    endTime: "6:00pm",
    location: "Grace House",
    city: "Sacramento, CA",
    cost: "Free",
    image: "/images/spring1.png",
    blocks: [
      {
        type: "Heading",
        text: "About the Open House",
      },
      {
        type: "Paragraph",
        text:
          "Tour the house, meet current residents and graduates, and see what a season of recovery at Grace House looks like. Refreshments served throughout.",
      },
      {
        type: "Heading",
        text: "What to Expect",
      },
      {
        type: "Paragraph",
        text:
          "Guided tours of the rooms and common spaces run every half hour, followed by coffee and refreshments with staff, residents and alumni. Ask anything — this is your chance to see the house for yourself.",
      },
    ],
    contact: {
      questions: "Questions?",
      phone: "Call (916) 555-5555 or",
      email: "Email ghemail@gmail.com",
    },
  },
];
