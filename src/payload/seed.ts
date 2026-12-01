import { readFile } from "fs/promises";
import path from "path";
import type { Payload } from "payload";

import { eventDetails } from "@/content/events";
import { heroDefaults } from "@/content/hero";
import { defaultHomeLayout } from "@/content/homeLayout";
import { helpStripDefaults } from "@/content/helpStrip";
import { introDefaults } from "@/content/intro";
import { missionPage } from "@/content/mission";
import { donateDefaults } from "@/content/donate";
import { pillars } from "@/content/pillars";
import { stories } from "@/content/stories";
import { storyProfiles } from "@/content/storyProfiles";
import type { Intro, Story } from "../../payload-types";
import type { Faq } from "../../payload-types";
import { faqDefaults, type FaqBlock } from "@/content/faq";

/** Mime types for the image extensions used in public/images. */
const MIME_TYPES: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
};

/**
 * Seed the `events` and `media` collections with the events that already
 * exist in the app (`eventDetails` in src/content/events.ts), uploading the
 * referenced images from public/images as media documents so every seeded
 * event has its accompanying image. Runs once, when the events collection
 * is empty. Every seeded event's contact pickers point at the phone number
 * and email address registered in the Contact Info panel (see
 * seedContactInfo, which runs before this on a first boot).
 */
export async function seedEvents(payload: Payload): Promise<void> {
  // The contact pickers every seeded event starts with: the entries
  // registered in the Contact Info panel as live references — or custom
  // entries when the panel is still empty, so the pages always show the
  // organization's real contact details.
  const contactPhone = await registeredOrCustom(
    payload,
    "phoneNumbers",
    CONTACT_INFO_PHONE,
  );
  const contactEmail = await registeredOrCustom(
    payload,
    "emails",
    CONTACT_INFO_EMAIL,
  );

  for (const detail of eventDetails) {
    // 1. Upload the event image (e.g. /images/halloween1.png from public/).
    let imageId: number | undefined;
    try {
      const filePath = path.resolve(
        "public",
        detail.image.replace(/^[/\\]/, ""),
      );
      const data = await readFile(filePath);
      const extension = path.extname(filePath).toLowerCase();
      const media = await payload.create({
        collection: "media",
        data: {
          alt: `${detail.title} event image`,
        },
        file: {
          data,
          mimetype: MIME_TYPES[extension] ?? "application/octet-stream",
          name: path.basename(filePath),
          size: data.byteLength,
        },
      });
      imageId = media.id;
    } catch (error) {
      payload.logger.error(
        `Seed: could not upload image "${detail.image}" for "${detail.title}" — skipping event.`,
      );
      payload.logger.debug({ error });
      continue;
    }

    // 2. Create the event with all of its information.
    await payload.create({
      collection: "events",
      data: {
        title: detail.title,
        description: detail.description,
        status:
          detail.status === "Past" || detail.status === "Cancelled"
            ? detail.status
            : "Upcoming",
        date: detail.date,
        startTime: detail.startTime,
        endTime: detail.endTime,
        location: detail.location,
        city: detail.city,
        cost: detail.cost,
        image: imageId,
        blocks: await Promise.all(
          detail.blocks.map(async (block) => {
            if (block.type === "photo") {
              return {
                type: "Photo" as const,
                image: await uploadSeedImage(
                  payload,
                  block.image,
                  `${detail.title} — event content photo`,
                ),
                caption: block.caption,
              };
            }
            if (block.type === "divider") {
              return { type: "Divider" as const, dividerAlign: block.align ?? "center" };
            }
            if (block.type === "video") {
              return {
                type: "Video" as const,
                videoUrl: block.videoUrl,
                caption: block.caption,
              };
            }
            if (block.type === "heading") {
              return { type: "Heading" as const, text: block.text };
            }
            return {
              type: "Paragraph" as const,
              text: block.type === "paragraph" ? block.text : "",
            };
          }),
        ),
        contact: {
          phoneChoice: contactPhone.choice,
          ...(contactPhone.custom ? { phoneCustom: contactPhone.custom } : {}),
          emailChoice: contactEmail.choice,
          ...(contactEmail.custom ? { emailCustom: contactEmail.custom } : {}),
        },
      },
    });
  }

  payload.logger.info(
    `Seed: created ${eventDetails.length} events from src/content/events.ts.`,
  );
}

/**
 * Seed the `mission-page` collection with the Mission page copy that
 * already exists in the app (`missionPage` in src/content/mission.ts), so
 * the admin panel starts with the real page content. Runs once, when the
 * mission-page collection is empty.
 */
export async function seedMissionPage(payload: Payload): Promise<void> {
  await payload.create({
    collection: "mission-page",
    data: {
      title: missionPage.missionHeading,
      titleAlignment: "center",
      blocks: [],
    },
  });

  payload.logger.info(
    "Seed: created the Mission page from src/content/mission.ts.",
  );
}

/**
 * Seed the `hero` collection with the front page hero copy that already
 * exists in the app (the hero section in src/content/homePage.ts), uploading
 * its background image from public/images as a media document. Runs once,
 * when the hero collection is empty.
 */
export async function seedHero(payload: Payload): Promise<void> {
  // Upload the default hero image (e.g. /images/hero1a.jpg from public/).
  let imageId: number | undefined;
  try {
    const filePath = path.resolve(
      "public",
      heroDefaults.image.replace(/^[/\\]/, ""),
    );
    const data = await readFile(filePath);
    const extension = path.extname(filePath).toLowerCase();
    const media = await payload.create({
      collection: "media",
      data: {
        alt: "Grace House front page hero image",
      },
      file: {
        data,
        mimetype: MIME_TYPES[extension] ?? "application/octet-stream",
        name: path.basename(filePath),
        size: data.byteLength,
      },
    });
    imageId = media.id;
  } catch (error) {
    payload.logger.error(
      `Seed: could not upload the hero image "${heroDefaults.image}" — seeding the Hero without it.`,
    );
    payload.logger.debug({ error });
  }

  await payload.create({
    collection: "hero",
    data: {
      heading: heroDefaults.heading,
      eyebrow: heroDefaults.eyebrow,
      image: imageId,
    },
  });

  payload.logger.info(
    "Seed: created the front page Hero from src/content/homePage.ts.",
  );
}

/**
 * Seed the `intro` collection with the "What is Grace House" copy that already
 * exists in the app (`introDefaults` in src/content/intro.ts), so the admin
 * panel starts with the real section content. Runs once, when the intro
 * collection is empty.
 */
export async function seedIntro(payload: Payload): Promise<void> {
  const blocks = introDefaults.blocks.map((block) => {
    if (block.type === "heading") {
      return { type: "Heading" as const, text: block.text };
    }
    if (block.type === "photo") {
      return {
        type: "Photo" as const,
        caption: block.caption,
      };
    }
    if (block.type === "divider") {
      return { type: "Divider" as const, dividerAlign: block.align ?? "center" };
    }
    if (block.type === "video") {
      return {
        type: "Video" as const,
        videoUrl: block.videoUrl,
        caption: block.caption,
      };
    }
    if (block.type === "paragraph" && block.content) {
      return { type: "Paragraph" as const, content: block.content };
    }
    const text = block.type === "paragraph" ? (block.text ?? "") : "";
    return {
      type: "Paragraph" as const,
      content: ({
        root: {
          type: "root",
          format: "",
          indent: 0,
          direction: "ltr",
          version: 1,
          children: text.split(/\n\s*\n/).filter(Boolean).map((paragraph) => ({
            type: "paragraph",
            format: "",
            indent: 0,
            direction: "ltr",
            textFormat: 0,
            textStyle: "",
            version: 1,
            children: [{
              type: "text",
              text: paragraph,
              format: 0,
              detail: 0,
              mode: "normal",
              style: "",
              version: 1,
            }],
          })),
        },
      } as never),
    };
  }) as NonNullable<Intro["blocks"]>;

  await payload.create({
    collection: "intro",
    data: {
      title: introDefaults.title,
      blocks,
    },
  });

  payload.logger.info(
    "Seed: created the front page Intro section from src/content/intro.ts.",
  );
}

/**
 * Seed the `get-help-now` collection with the "Get Help Now" strip copy that
 * already exists in the app (`helpStripDefaults` in src/content/helpStrip.ts),
 * so the admin panel starts with the real strip content — including the
 * assessment call-to-action switched on. Runs once, when the collection is
 * empty.
 */
export async function seedGetHelpNow(payload: Payload): Promise<void> {
  // The phone picked for the strip: the registered number matching the
  // strip's default phone (a live reference — edit it in the Contact Info
  // panel and the strip follows; see registeredOrCustom), or a custom entry
  // when Contact Info has no such number yet, so the strip shows the right
  // number either way.
  const phoneChoice = await registeredOrCustom(
    payload,
    "phoneNumbers",
    helpStripDefaults.phone,
  );

  await payload.create({
    collection: "get-help-now",
    data: {
      heading: helpStripDefaults.heading,
      body: helpStripDefaults.body,
      showAssessment: true,
      assessmentNote: helpStripDefaults.assessmentNote,
      ctaLabel: helpStripDefaults.cta?.label,
      ctaHref: helpStripDefaults.cta?.href,
      ctaNote: helpStripDefaults.ctaNote,
      phoneChoice: phoneChoice.choice,
      ...(phoneChoice.custom ? { phoneCustom: phoneChoice.custom } : {}),
      hours: helpStripDefaults.hours,
      facts: helpStripDefaults.facts.map((text) => ({ text })),
      crisisTitle: helpStripDefaults.crisisTitle,
      crisisLines: helpStripDefaults.crisisLines,
    },
  });

  payload.logger.info(
    "Seed: created the Get Help Now strip from src/content/helpStrip.ts.",
  );
}

/**
 * Seed the `home-layout` global with the home page section order that already
 * exists in the app (`defaultHomeLayout` in src/content/homeLayout.ts), so the
 * admin panel (/admin/globals/home-layout) starts with every section listed,
 * shown and in the current order. Only writes when the layout is still empty,
 * so it never overwrites an editor's saved order.
 */
export async function seedHomeLayout(payload: Payload): Promise<void> {
  const current = await payload.findGlobal({ slug: "home-layout" });
  if (current.sections && current.sections.length > 0) return;

  await payload.updateGlobal({
    slug: "home-layout",
    data: {
      sections: defaultHomeLayout,
    },
  });

  payload.logger.info(
    "Seed: created the home page layout from src/content/homeLayout.ts.",
  );
}

/**
 * The organization's main contact points — the values seeded into the
 * Contact Info global (seedContactInfo) and picked from there for the footer
 * (seedFooter) and the Get Help Now strip (seedGetHelpNow).
 */
const CONTACT_INFO_PHONE = "(916) 470-0408";
const CONTACT_INFO_EMAIL = "gracehouse6121@gmail.com";
/** The label + street address of the main location. */
const CONTACT_INFO_ADDRESS_LABEL = "Grace House";
const CONTACT_INFO_ADDRESS = "6121 Marwick Way, Carmichael, CA 95608";

/**
 * The picker choice a seed uses for a contact point: when the Contact Info
 * global already registers a row with this value (e.g. "(916) 470-0408"),
 * the choice is a live reference to that row (`registered:<id>` — edit the
 * number in the Contact Info panel and every picker follows); otherwise it's
 * a custom choice carrying the value itself, so the seeded page shows the
 * right contact point either way. Used by seedFooter and seedGetHelpNow,
 * which both run after seedContactInfo has filled the global.
 */
async function registeredOrCustom(
  payload: Payload,
  globalKey: "phoneNumbers" | "emails" | "addresses",
  value: string,
): Promise<{ choice: string; custom?: string }> {
  const contact = await payload.findGlobal({ slug: "contact-info" });
  const rows = (contact[globalKey] ?? []) as { id: string; value: string }[];
  const match = rows.find((row) => row.value === value);
  return match
    ? { choice: `registered:${match.id}` }
    : { choice: "custom", custom: value };
}

/**
 * Seed the `contact-info` global with the organization's current contact
 * points — one phone number, one email address (both labelled "Office") and
 * the main street address (labelled "Grace House") — so the admin panel
 * (/admin/globals/contact-info) starts with real data. Each list that is
 * still empty is seeded (updateGlobal merges, so lists that already have
 * rows are left untouched — the panel may already have been filled in part,
 * e.g. numbers seeded before addresses existed). Runs before the footer and
 * Get Help Now seeds, which pick their phone/email from the rows registered
 * here.
 */
export async function seedContactInfo(payload: Payload): Promise<void> {
  const current = await payload.findGlobal({ slug: "contact-info" });
  const data: {
    phoneNumbers?: { label: string; value: string }[];
    emails?: { label: string; value: string }[];
    addresses?: { label: string; value: string }[];
  } = {};
  if (!(current.phoneNumbers && current.phoneNumbers.length > 0)) {
    data.phoneNumbers = [{ label: "Office", value: CONTACT_INFO_PHONE }];
  }
  if (!(current.emails && current.emails.length > 0)) {
    data.emails = [{ label: "Office", value: CONTACT_INFO_EMAIL }];
  }
  if (!(current.addresses && current.addresses.length > 0)) {
    data.addresses = [
      {
        label: CONTACT_INFO_ADDRESS_LABEL,
        value: CONTACT_INFO_ADDRESS,
      },
    ];
  }
  if (!data.phoneNumbers && !data.emails && !data.addresses) {
    return;
  }

  await payload.updateGlobal({ slug: "contact-info", data });

  payload.logger.info(
    "Seed: filled the empty contact-info lists (phone, email, addresses).",
  );
}

/**
 * Seed the `footer` global with the footer's contact choices — the phone
 * number, email address and street address registered in the Contact Info
 * panel (see seedContactInfo), picked as live references so the footer
 * follows them. Each choice that is still unset is seeded (updateGlobal
 * merges, so choices already made are left untouched — the panel may already
 * have been filled in part, e.g. phone/email picked before the address
 * picker existed).
 */
export async function seedFooter(payload: Payload): Promise<void> {
  const current = await payload.findGlobal({ slug: "footer" });
  const data: {
    phoneChoice?: string;
    phoneCustom?: string;
    emailChoice?: string;
    emailCustom?: string;
    addressChoice?: string;
    addressCustom?: string;
  } = {};
  if (!current.phoneChoice) {
    const phone = await registeredOrCustom(
      payload,
      "phoneNumbers",
      CONTACT_INFO_PHONE,
    );
    data.phoneChoice = phone.choice;
    if (phone.custom) data.phoneCustom = phone.custom;
  }
  if (!current.emailChoice) {
    const email = await registeredOrCustom(
      payload,
      "emails",
      CONTACT_INFO_EMAIL,
    );
    data.emailChoice = email.choice;
    if (email.custom) data.emailCustom = email.custom;
  }
  if (!current.addressChoice) {
    const address = await registeredOrCustom(
      payload,
      "addresses",
      CONTACT_INFO_ADDRESS,
    );
    data.addressChoice = address.choice;
    if (address.custom) data.addressCustom = address.custom;
  }
  if (
    !data.phoneChoice &&
    !data.emailChoice &&
    !data.addressChoice
  ) {
    return;
  }

  await payload.updateGlobal({ slug: "footer", data });

  payload.logger.info(
    "Seed: filled the unset footer contact choices (phone, email, address).",
  );
}

/**
 * Upload one image from public/ as a `media` document and return its id.
 * Shared by seedStories (the events / hero seeds keep their own inline copies
 * so this addition never touches their behaviour).
 */
async function uploadSeedImage(
  payload: Payload,
  imagePath: string,
  alt: string,
): Promise<number> {
  const filePath = path.resolve("public", imagePath.replace(/^[/\\]/, ""));
  const data = await readFile(filePath);
  const extension = path.extname(filePath).toLowerCase();
  const media = await payload.create({
    collection: "media",
    data: { alt },
    file: {
      data,
      mimetype: MIME_TYPES[extension] ?? "application/octet-stream",
      name: path.basename(filePath),
      size: data.byteLength,
    },
  });
  return media.id;
}

/**
 * Seed the `stories` collection with the profiles that already exist in the
 * app (`storyProfiles` in src/content/storyProfiles.ts, plus the card fields
 * from `stories` in src/content/stories.ts), uploading each portrait and
 * memory photo from public/images as a media document so every seeded story
 * has its photos. Runs once, when the stories collection is empty.
 */
export async function seedStories(payload: Payload): Promise<void> {
  for (const profile of storyProfiles) {
    // The card date lives in src/content/stories.ts.
    const card = stories.find((item) => item.name === profile.name);

    // 1. Upload the portrait photo (skipped if the file cannot be read).
    let imageId: number | undefined;
    if (profile.image) {
      try {
        imageId = await uploadSeedImage(
          payload,
          profile.image,
          `${profile.name} — story portrait`,
        );
      } catch (error) {
        payload.logger.error(
          `Seed: could not upload the portrait "${profile.image}" for "${profile.name}" — seeding the story without it.`,
        );
        payload.logger.debug({ error });
      }
    }

    // 2. Upload the memories gallery photos.
    const memories: Array<{ image: number; alt: string; caption: string }> = [];
    for (const memory of profile.memories) {
      try {
        const id = await uploadSeedImage(payload, memory.image, memory.alt);
        memories.push({ image: id, alt: memory.alt, caption: memory.caption });
      } catch (error) {
        payload.logger.error(
          `Seed: could not upload a memory photo "${memory.image}" for "${profile.name}" — skipping it.`,
        );
        payload.logger.debug({ error });
      }
    }

    // 3. Create the story with all of its information.
    await payload.create({
      collection: "stories",
      data: {
        name: profile.name,
        // Narrow the free-form tag to the role select's choices.
        role:
          profile.tag === "Volunteer" || profile.tag === "Staff"
            ? profile.tag
            : "Graduate",
        image: imageId,
        imagePositionX: 50,
        imagePositionY: 50,
        pullQuote: profile.heroQuote,
        body: await Promise.all(
          profile.body.map(async (block) => {
            if (block.type === "photo") {
              return {
                type: "Photo" as const,
                image: await uploadSeedImage(
                  payload,
                  block.image,
                  `${profile.name} — story body photo`,
                ),
                caption: block.caption,
              };
            }
            if (block.type === "divider") {
      return { type: "Divider" as const, dividerAlign: block.align ?? "center" };
    }
    if (block.type === "video") {
              return {
                type: "Video" as const,
                videoUrl: block.videoUrl,
                caption: block.caption,
              };
            }
            if (block.type === "heading") {
              return { type: "Heading" as const, text: block.text };
            }
            return {
              type: "Paragraph" as const,
              text: block.type === "paragraph" ? block.text : "",
            };
          }),
        ),
        bannerQuote: {
          quote: profile.quoteBand.quote,
          attribution: profile.quoteBand.attribution,
        },
        // Seeded profiles explicitly include their known most-important pillar.
        showPillar: true,
        pillar: (pillars[profile.pillarIndex ?? 0]?.title ??
          pillars[0].title) as Story["pillar"],
        date: card?.date,
        readLabel: card?.readLabel,
        closing: {
          heading: profile.closing.heading,
          paragraphs: profile.closing.paragraphs.map((text) => ({ text })),
        },
        pronouns: {
          subject: profile.pronouns.subject,
          possessive: profile.pronouns.possessive,
        },
        memories,
      },
    });
  }

  payload.logger.info(
    `Seed: created ${storyProfiles.length} stories from src/content/storyProfiles.ts.`,
  );
}

/**
 * Seed the `donate` collection with the Donate page copy that already exists
 * in the app (`donateDefaults` in src/content/donate.ts), so the admin panel
 * starts with the real page content. Runs once, when the donate collection is
 * empty.
 */
export async function seedDonate(payload: Payload): Promise<void> {
  const d = donateDefaults;
  await payload.create({
    collection: "donate",
    data: {
      title: d.title,
      intro: d.intro,
      paypal: d.paypal,
      venmo: d.venmo,
      note: {
        text: d.note.text,
        phone: d.note.phone,
        phoneHref: d.note.phoneHref,
      },
      blocks: await Promise.all(
        d.blocks.map(async (block) => {
          if (block.type === "photo") {
            return {
              type: "Photo" as const,
              image: await uploadSeedImage(
                payload,
                block.image || "",
                "Donate page content photo",
              ),
              caption: block.caption,
            };
          }
          if (block.type === "divider") {
            return { type: "Divider" as const, dividerAlign: block.align ?? "center" };
          }
          if (block.type === "video") {
            return {
              type: "Video" as const,
              videoUrl: block.videoUrl,
              caption: block.caption,
            };
          }
          if (block.type === "heading") {
            return {
              type: "Heading" as const,
              text: block.text || "",
              linkLabel: block.linkLabel,
              linkHref: block.linkHref,
            };
          }
          return {
            type: "Paragraph" as const,
            text: block.type === "paragraph" ? block.text || "" : "",
            linkLabel: block.type === "paragraph" ? block.linkLabel : undefined,
            linkHref: block.type === "paragraph" ? block.linkHref : undefined,
          };
        }),
      ),
    },
  });

  payload.logger.info(
    "Seed: created the Donate page from src/content/donate.ts.",
  );
}

/**
 * Seed the `custom-pages` collection with three initial spare pages —
 * "Spare Page 1/2/3", each disabled (hidden from the header's "More"
 * dropdown, URL 404s) and empty, ready for an editor to put to work. These
 * are starter pages only; editors can create as many additional pages as
 * they need from the collection list.
 */
export async function seedCustomPages(payload: Payload): Promise<void> {
  for (let i = 1; i <= 3; i++) {
    await payload.create({
      collection: "custom-pages",
      data: {
        title: `Spare Page ${i}`,
        enabled: false,
        blocks: [],
      },
    });
  }

  payload.logger.info(
    "Seed: created three initial spare custom pages (hidden until used).",
  );
}

/** Turns "plain **bold** text" into Lexical text nodes. */
function toTextNodes(value: string) {
  return value
    .split(/\*\*(.+?)\*\*/g)
    .map((part, i) => ({ part, bold: i % 2 === 1 }))
    .filter(({ part }) => part.length > 0)
    .map(({ part, bold }) => ({
      type: "text",
      text: part,
      format: bold ? 1 : 0,
      detail: 0,
      mode: "normal",
      style: "",
      version: 1,
    }));
}

/** Builds Lexical editor state from simple paragraph/list blocks. */
function toLexical(blocks: FaqBlock[]): Faq["answer"] {
  const children = blocks.map((block) => {
    if ("list" in block) {
      return {
        type: "list",
        listType: "bullet",
        tag: "ul",
        start: 1,
        format: "",
        indent: 0,
        direction: "ltr",
        version: 1,
        children: block.list.map((item, i) => ({
          type: "listitem",
          value: i + 1,
          format: "",
          indent: 0,
          direction: "ltr",
          version: 1,
          children: toTextNodes(item),
        })),
      };
    }
    return {
      type: "paragraph",
      format: "",
      indent: 0,
      direction: "ltr",
      textFormat: 0,
      textStyle: "",
      version: 1,
      children: toTextNodes(block.p),
    };
  });

  return {
    root: {
      type: "root",
      format: "",
      indent: 0,
      direction: "ltr",
      version: 1,
      children,
    },
  } as unknown as Faq["answer"];
}

export async function seedFAQ(payload: Payload): Promise<void> {
  for (const [index, item] of faqDefaults.entries()) {
    await payload.create({
      collection: "faq",
      data: {
        question: item.question,
        answer: toLexical(item.answer),
        order: (index + 1) * 10,
        published: true,
      },
    });
  }

  payload.logger.info(
    `Seed: created ${faqDefaults.length} FAQ entries from src/content/faq.ts.`,
  );
}

/**
 * Seed the `feeding-the-streets` collection with the page's current
 * hardcoded content (from src/app/(frontend)/feeding-the-streets/page.tsx),
 * so editors can manage it from the admin panel instead. Runs once, when
 * the collection is empty.
 */
export async function seedFeedingTheStreets(payload: Payload): Promise<void> {
  await payload.create({
    collection: "feeding-the-streets",
    data: {
      title: "Feeding the Streets",
      blocks: [
        {
          type: "Paragraph",
          text:
            "Grace House prides itself on giving back to our community. We are proud to take part in homeless feedings, winter sanctuary transportation, food for hungry families, veteran stand-downs, the adopt-a-grandparent project and giving back to our community whether that looks like doing yard work, helping them move, bringing them meals when needed.",
        },
        {
          type: "Paragraph",
          text:
            "You can find us feeding our unhoused friends at the Gathering Inn (Roseville location) every Tuesday at 11am (rain or shine).",
        },
        {
          type: "Paragraph",
          text:
            "We are also feeding at Royer Park in Roseville (190 Park Dr Roseville, CA 95678) on Sundays at 3PM. We would love to see you out there.",
        },
        {
          type: "Paragraph",
          text:
            "We are back with our new Tuesday feed from 3:00PM – 4:00PM at the Sylvan Oaks Library located at 6700 Auburn Blvd, Citrus Heights, CA 95621.",
        },
      ],
    },
  });

  payload.logger.info(
    "Seed: created the Feeding the Streets page from the hardcoded page content.",
  );
}

/**
 * Seed the `divider-images` collection with the built-in Sunrise horizontal
 * rule (`public/images/sunriseHR.png`) if no divider images exist yet.
 */
export async function seedDividerImages(payload: Payload): Promise<void> {
  const existing = await payload.count({
    collection: "divider-images" as never,
  });
  if (existing.totalDocs > 0) return;

  try {
    const filePath = path.resolve("public", "images", "sunriseHR.png");
    const data = await readFile(filePath);
    const media = await payload.create({
      collection: "media",
      data: {
        alt: "Sunrise horizontal rule",
      },
      file: {
        data,
        mimetype: "image/png",
        name: "sunriseHR.png",
        size: data.length,
      },
    });
    await payload.create({
      collection: "divider-images" as never,
      data: {
        name: "Sunrise",
        image: media.id,
      } as never,
    });
  } catch (error) {
    payload.logger.warn("Seed: could not seed Sunrise divider image.");
    payload.logger.debug({ error });
  }
}
