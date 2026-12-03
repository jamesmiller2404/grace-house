/**
 * Zero-cost client-side voice command parser for the Grace House Payload admin panel.
 *
 * Converts raw Web Speech API transcripts (or typed quick commands) into strongly
 * typed actions with synonym handling and light normalization for common speech
 * recognition variations.
 */

export type ContentBlockVoiceType =
  | "Heading"
  | "Paragraph"
  | "Photo"
  | "Video"
  | "ImageText"
  | "Callout"
  | "Button"
  | "Divider"
  | "Spacer";

export type SearchableCollectionSlug =
  | "stories"
  | "events"
  | "custom-pages"
  | "news-and-support"
  | "faq";

export type VoiceCommand =
  | {
      type: "navigate";
      path: string;
      label: string;
      external?: boolean;
    }
  | {
      type: "open-entity";
      query: string;
      collectionHint?: SearchableCollectionSlug;
    }
  | {
      type: "go-back";
    }
  | {
      type: "save";
      mode: "save" | "draft" | "publish";
    }
  | {
      type: "doc-control";
      control: "cancel" | "done";
    }
  | {
      type: "add-block";
      blockType?: ContentBlockVoiceType;
    }
  | {
      type: "delete-block";
      /** 1-based block number, "active" for the focused/last-used block, "last", or "all". */
      target: "active" | "last" | "all" | number;
    }
  | {
      type: "add-photo";
      mode: "upload" | "browse" | "memory";
    }
  | {
      type: "create-current";
    }
  | {
      type: "notifications";
      target: "open" | "close" | "toggle";
    }
  | {
      type: "mic-lock";
      action: "lock" | "unlock";
    }
  | {
      type: "preview";
    }
  | {
      type: "theme";
      target: "dark" | "light" | "toggle";
    }
  | {
      type: "nav";
      target: "open" | "close" | "toggle";
    }
  | {
      type: "dictate";
      text: string;
    }
  | {
      type: "help";
    };

export type CommandSuggestionGroup = {
  heading: string;
  examples: string[];
};

export const VOICE_COMMAND_SUGGESTIONS: CommandSuggestionGroup[] = [
  {
    heading: "Pages & Search",
    examples: [
      "Open Lives Changed",
      "Profiles",
      "What is Grace House",
      "Support letters",
      "Notifications",
      "View site",
      "Go back",
    ],
  },
  {
    heading: "Create & Editing",
    examples: [
      "New",
      "New story",
      "Add a block",
      "New heading",
      "New paragraph",
      "New photo",
      "Delete block",
      "Delete all blocks",
    ],
  },
  {
    heading: "Save & Hands-Free",
    examples: [
      "Save",
      "Save draft",
      "Done",
      "Cancel",
      "Lock mic",
      "Stop listening",
    ],
  },
];

type NavigationEntry = {
  path: string;
  label: string;
  aliases: string[];
  createPath?: string;
  createLabel?: string;
  createAliases?: string[];
};

const NAVIGATION_ENTRIES: NavigationEntry[] = [
  {
    path: "/",
    label: "Dashboard",
    aliases: ["dashboard", "admin dashboard", "admin home", "home screen", "main menu", "home"],
  },
  {
    path: "/collections/stories",
    label: "Lives Changed",
    aliases: [
      "lives changed",
      "life changed",
      "lives change",
      "live changed",
      "stories",
      "story",
      "story list",
      "profiles",
      "profile",
      "story profiles",
      "testimonials",
    ],
    createPath: "/collections/stories/create",
    createLabel: "New Story",
    createAliases: [
      "story",
      "stories",
      "profile",
      "profiles",
      "story profile",
      "lives changed",
      "life changed",
      "testimonial",
    ],
  },
  {
    path: "/collections/events",
    label: "Events",
    aliases: ["events", "event", "upcoming events", "calendar"],
    createPath: "/collections/events/create",
    createLabel: "New Event",
    createAliases: ["event", "events"],
  },
  {
    path: "/collections/media",
    label: "Media Library",
    aliases: [
      "media",
      "media library",
      "images",
      "image library",
      "photos",
      "photo library",
      "pictures",
    ],
    createPath: "/collections/media/create",
    createLabel: "Upload Media",
    createAliases: ["media", "media item"],
  },
  {
    path: "/collections/media?openR2Videos=1",
    label: "Videos",
    aliases: ["videos", "video library", "r2 videos"],
  },
  {
    path: "/collections/media-tags",
    label: "Media Tags",
    aliases: ["media tags", "tags", "photo tags", "image tags"],
    createPath: "/collections/media-tags/create",
    createLabel: "New Media Tag",
    createAliases: ["media tag", "tag"],
  },
  {
    path: "/collections/faq",
    label: "Common Questions",
    aliases: ["faq", "faqs", "common questions", "questions", "frequently asked questions"],
    createPath: "/collections/faq/create",
    createLabel: "New Common Question",
    createAliases: ["faq", "question", "common question"],
  },
  {
    path: "/collections/feeding-the-streets",
    label: "Feeding the Streets",
    aliases: ["feeding the streets", "feeding streets", "feeding"],
  },
  {
    path: "/collections/news-and-support",
    label: "News & Support",
    aliases: [
      "news and support",
      "news and support letters",
      "news support",
      "news support letters",
      "news",
      "support letters",
      "support letter",
      "letters of support",
    ],
    createPath: "/collections/news-and-support/create",
    createLabel: "New News & Support Item",
    createAliases: [
      "news item",
      "news article",
      "news and support",
      "support letter",
      "support letters",
      "letter of support",
    ],
  },
  {
    path: "/collections/hero",
    label: "Hero",
    aliases: ["hero", "hero section", "hero banner"],
  },
  {
    path: "/collections/intro",
    label: "What is Grace House (Intro)",
    aliases: [
      "intro",
      "intro section",
      "introduction",
      "what is grace house",
      "what is gracehouse",
      "whats grace house",
      "about grace house",
    ],
  },
  {
    path: "/collections/get-help-now",
    label: "Get Help Now",
    aliases: ["get help now", "get help", "help page"],
  },
  {
    path: "/collections/mission-page",
    label: "Mission Page",
    aliases: ["mission", "mission page", "our mission"],
  },
  {
    path: "/collections/donate",
    label: "Donate",
    aliases: ["donate", "donate page", "donations", "giving"],
  },
  {
    path: "/collections/board",
    label: "Board Members",
    aliases: ["board", "board members", "board of directors"],
  },
  {
    path: "/collections/custom-pages",
    label: "Custom Pages",
    aliases: ["custom pages", "custom page", "spare pages", "pages"],
    createPath: "/collections/custom-pages/create",
    createLabel: "New Custom Page",
    createAliases: ["custom page", "page", "spare page"],
  },
  {
    path: "/collections/users",
    label: "Users",
    aliases: ["users", "accounts", "team", "staff accounts"],
    createPath: "/collections/users/create",
    createLabel: "New User",
    createAliases: ["user", "account"],
  },
  {
    path: "/globals/home-layout",
    label: "Home Layout",
    aliases: ["home layout", "homepage layout", "home page layout", "layout"],
  },
  {
    path: "/globals/header",
    label: "Header",
    aliases: ["header", "top bar", "site header"],
  },
  {
    path: "/globals/footer",
    label: "Footer",
    aliases: ["footer", "site footer"],
  },
  {
    path: "/globals/contact-info",
    label: "Contact Info",
    aliases: ["contact info", "contact information", "contacts", "phone numbers"],
  },
  {
    path: "/account",
    label: "My Account",
    aliases: ["my account", "account settings", "profile settings"],
  },
];

const SPOKEN_NUMBERS: Record<string, number> = {
  one: 1,
  first: 1,
  "1st": 1,
  two: 2,
  to: 2,
  too: 2,
  second: 2,
  "2nd": 2,
  three: 3,
  third: 3,
  "3rd": 3,
  four: 4,
  for: 4,
  fourth: 4,
  "4th": 4,
  five: 5,
  fifth: 5,
  "5th": 5,
  six: 6,
  sixth: 6,
  "6th": 6,
  seven: 7,
  seventh: 7,
  "7th": 7,
  eight: 8,
  eighth: 8,
  "8th": 8,
  nine: 9,
  ninth: 9,
  "9th": 9,
  ten: 10,
  tenth: 10,
  "10th": 10,
  eleven: 11,
  eleventh: 11,
  twelve: 12,
  twelfth: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
  twenty: 20,
};

function parseBlockNumber(token: string): number | null {
  const cleaned = token.replace(/^#/, "").replace(/^number\s+/, "").trim();
  if (/^\d+$/.test(cleaned)) {
    const parsed = Number.parseInt(cleaned, 10);
    return parsed >= 1 && parsed <= 99 ? parsed : null;
  }
  return SPOKEN_NUMBERS[cleaned] ?? null;
}

/**
 * Strips punctuation, normalizes whitespace, and removes common conversational
 * lead-ins ("please", "can you", "hey", etc.) so natural speech matches reliably.
 */
export function normalizeTranscript(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/-/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(
      /^(?:(?:hey|ok|okay|hi|please|could you|can you|would you|go ahead and|i want to|i would like to|lets|let us)\s+)+/,
      "",
    )
    .replace(/\s+please$/, "")
    .trim();
}

/**
 * Interprets a short confirmation answer ("yes" / "confirm" / "no" / "cancel")
 * when a destructive action is awaiting verbal confirmation.
 */
export function parseConfirmationResponse(
  rawTranscript: string,
): "confirm" | "cancel" | null {
  const normalized = normalizeTranscript(rawTranscript);
  if (!normalized) return null;

  if (
    /^(?:yes|yeah|yep|yup|sure|ok|okay|confirm|confirmed|continue|proceed|do it|go ahead|leave|leave anyway|leave page|leave without saving|discard|discard changes|delete|delete it|remove|remove it)$/.test(
      normalized,
    )
  ) {
    return "confirm";
  }

  if (
    /^(?:no|nope|nah|stay|stay here|stay on page|stay on this page|keep editing|cancel|stop|never mind|nevermind|dont|do not|keep|keep it|abort)$/.test(
      normalized,
    )
  ) {
    return "cancel";
  }

  return null;
}

function matchBlockType(phrase: string): ContentBlockVoiceType | undefined {
  if (/\b(?:image\s+(?:and|plus)\s+text|image\s+text|side\s+by\s+side)\b/.test(phrase)) {
    return "ImageText";
  }
  if (/\b(?:heading|header|headline|title)\b/.test(phrase)) return "Heading";
  if (/\b(?:paragraph|text|writing|body)\b/.test(phrase)) return "Paragraph";
  if (/\b(?:photo|picture|image|pic)\b/.test(phrase)) return "Photo";
  if (/\b(?:video|youtube|vimeo)\b/.test(phrase)) return "Video";
  if (/\b(?:callout|quote|pull\s*quote)\b/.test(phrase)) return "Callout";
  if (/\b(?:button|cta|link\s+button)\b/.test(phrase)) return "Button";
  if (/\b(?:divider|separator|line)\b/.test(phrase)) return "Divider";
  if (/\b(?:spacer|space|gap)\b/.test(phrase)) return "Spacer";
  return undefined;
}

function findExactAlias(
  target: string,
  selector: (entry: NavigationEntry) => string[] | undefined,
): NavigationEntry | undefined {
  const cleaned = target
    .replace(/^(?:the|a|an|my|our)\s+/, "")
    .replace(/\s+(?:section|page|collection|list|view|tab)$/, "")
    .trim();

  if (!cleaned) return undefined;

  for (const entry of NAVIGATION_ENTRIES) {
    const aliases = selector(entry);
    if (!aliases) continue;
    if (aliases.includes(cleaned) || aliases.includes(target)) {
      return entry;
    }
  }
  return undefined;
}

function parseEntityTarget(rawTarget: string): {
  query: string;
  collectionHint?: SearchableCollectionSlug;
} {
  let query = rawTarget.replace(/^(?:the|a|an)\s+/, "").trim();
  let collectionHint: SearchableCollectionSlug | undefined;

  // Detect helpful trailing or leading collection hints like "Maria's story",
  // "Easter event", "profile Maria", "support letter John".
  const trailingStory = query.match(/^(.+?)(?:s)?\s+(?:story|profile)$/);
  if (trailingStory && trailingStory[1]?.trim()) {
    query = trailingStory[1].trim();
    collectionHint = "stories";
  } else if (/^(?:story|profile)\s+(.+)$/.test(query)) {
    query = query.replace(/^(?:story|profile)\s+/, "").trim();
    collectionHint = "stories";
  } else if (/^(.+?)\s+event$/.test(query)) {
    query = query.replace(/\s+event$/, "").trim();
    collectionHint = "events";
  } else if (/^event\s+(.+)$/.test(query)) {
    query = query.replace(/^event\s+/, "").trim();
    collectionHint = "events";
  } else if (/^(.+?)\s+(?:support\s+letter|letter|article|news)$/.test(query)) {
    query = query.replace(/\s+(?:support\s+letter|letter|article|news)$/, "").trim();
    collectionHint = "news-and-support";
  } else if (/^(.+?)\s+(?:question|faq)$/.test(query)) {
    query = query.replace(/\s+(?:question|faq)$/, "").trim();
    collectionHint = "faq";
  } else if (/^(.+?)\s+(?:custom\s+)?page$/.test(query)) {
    query = query.replace(/\s+(?:custom\s+)?page$/, "").trim();
    collectionHint = "custom-pages";
  }

  // Strip a trailing possessive "s" only if the raw text had "'s" (already stripped above);
  // keep query clean for case-insensitive contains search.
  return { query: query.trim(), collectionHint };
}

export function parseVoiceCommand(rawTranscript: string): VoiceCommand | null {
  const rawTrimmed = rawTranscript.trim();
  if (!rawTrimmed) return null;

  // Preserve original casing for explicit dictation ("dictate ...", "type ...").
  const dictateMatch = rawTrimmed.match(
    /^(?:please\s+)?(?:dictate|type|write|insert text|enter text)\s+(.+)$/i,
  );
  if (dictateMatch && dictateMatch[1]?.trim()) {
    return { type: "dictate", text: dictateMatch[1].trim() };
  }

  const normalized = normalizeTranscript(rawTrimmed);
  if (!normalized) return null;

  // --- Mic Lock-on / Stop Listening ---
  if (
    /^(?:stop\s+listening|(?:mic|mike|microphone)\s+off|turn\s+off\s+(?:the\s+)?(?:mic|mike|microphone)|unlock\s+(?:the\s+)?(?:mic|mike|microphone)|unlock|stop\s+voice|mute\s+(?:mic|mike|microphone)|hands\s+free\s+off)$/.test(
      normalized,
    )
  ) {
    return { type: "mic-lock", action: "unlock" };
  }
  if (
    /^(?:lock\s+(?:the\s+)?(?:mic|mike|microphone)(?:\s+on)?|lock\s+on|(?:mic|mike|microphone)\s+lock|keep\s+listening|stay\s+listening|hands\s+free(?:\s+mode)?(?:\s+on)?|continuous\s+mode)$/.test(
      normalized,
    )
  ) {
    return { type: "mic-lock", action: "lock" };
  }

  // --- Help ---
  if (
    /^(?:help|voice help|commands|voice commands|what can i say|what do i do(?:\s+now)?|what do i say(?:\s+now)?|what now|how does this work|how do i use this|hello|hi|show commands|list commands)$/.test(
      normalized,
    )
  ) {
    return { type: "help" };
  }

  // --- Notifications ---
  if (
    /^(?:(?:open|show|view|check)\s+)?(?:the\s+)?(?:notifications?|notification\s+bell|alerts?)$/.test(
      normalized,
    )
  ) {
    return { type: "notifications", target: "open" };
  }
  if (/^(?:close|hide|dismiss)\s+(?:the\s+)?(?:notifications?|alerts?)$/.test(normalized)) {
    return { type: "notifications", target: "close" };
  }

  // --- View Live Site ---
  if (
    /^(?:(?:view|open|show|go\s+to)\s+)?(?:the\s+)?(?:live\s+(?:site|website)|public\s+(?:site|website))$/.test(
      normalized,
    ) ||
    /^(?:view|open|show|visit)\s+(?:the\s+)?(?:site|website)$/.test(normalized)
  ) {
    return { type: "navigate", path: "/", label: "Live Site", external: true };
  }

  // --- Go Home / Return to Dashboard ---
  if (
    /^(?:(?:go|return|back|head|take\s+me)\s+(?:to\s+)?(?:the\s+)?(?:home|dashboard|admin\s+home|admin\s+dashboard|main\s+menu))$/.test(
      normalized,
    )
  ) {
    return { type: "navigate", path: "/", label: "Dashboard" };
  }

  // --- Go Back (previous browser page) ---
  if (/^(?:go\s+back|previous\s+page|back\s+a\s+page|navigate\s+back|last\s+page)$/.test(normalized)) {
    return { type: "go-back" };
  }

  // --- Save / Save Draft / Publish ---
  if (
    /^(?:save\s+(?:as\s+)?(?:a\s+)?(?:draft|draught)|save\s+draft\s+now|draft\s+save)$/.test(
      normalized,
    )
  ) {
    return { type: "save", mode: "draft" };
  }
  if (
    /^(?:publish|publish\s+changes|publish\s+(?:this|story|now|page|post))$/.test(
      normalized,
    )
  ) {
    return { type: "save", mode: "publish" };
  }
  if (/^(?:save|save\s+changes|save\s+(?:this|now|story|event|page|document|it))$/.test(normalized)) {
    return { type: "save", mode: "save" };
  }

  // --- Cancel / Done ---
  if (
    /^(?:cancel|cancel\s+(?:this|editing|changes)|close|close\s+(?:this|modal|window|dialog))$/.test(
      normalized,
    )
  ) {
    return { type: "doc-control", control: "cancel" };
  }
  if (/^(?:done|im\s+done|i\s+am\s+done|finish|finished|finished\s+editing|done\s+editing)$/.test(normalized)) {
    return { type: "doc-control", control: "done" };
  }

  // --- Preview ---
  if (/^(?:preview|open\s+preview|show\s+preview|preview\s+(?:story|event|page))$/.test(normalized)) {
    return { type: "preview" };
  }

  // --- Theme & Sidebar ---
  if (/^(?:dark\s+mode|switch\s+to\s+dark(?:\s+(?:mode|theme))?|dark\s+theme)$/.test(normalized)) {
    return { type: "theme", target: "dark" };
  }
  if (/^(?:light\s+mode|switch\s+to\s+light(?:\s+(?:mode|theme))?|light\s+theme)$/.test(normalized)) {
    return { type: "theme", target: "light" };
  }
  if (/^(?:switch\s+theme|toggle\s+theme|change\s+theme|toggle\s+dark\s+mode)$/.test(normalized)) {
    return { type: "theme", target: "toggle" };
  }
  if (/^(?:open\s+(?:the\s+)?(?:sidebar|menu|navigation|nav)|show\s+(?:the\s+)?(?:sidebar|menu))$/.test(normalized)) {
    return { type: "nav", target: "open" };
  }
  if (/^(?:close\s+(?:the\s+)?(?:sidebar|menu|navigation|nav)|hide\s+(?:the\s+)?(?:sidebar|menu))$/.test(normalized)) {
    return { type: "nav", target: "close" };
  }

  // --- Delete / Remove Block(s) ---
  // All blocks: "delete all blocks", "remove all blocks", "clear all blocks", "delete every block"
  if (
    /^(?:delete|remove|clear)\s+(?:all|every)\s+(?:the\s+)?(?:content\s+|story\s+)?blocks?$/.test(
      normalized,
    )
  ) {
    return { type: "delete-block", target: "all" };
  }
  // Active block: "delete block", "remove block", "delete this block", "remove active block"
  if (
    /^(?:delete|remove)\s+(?:the\s+|this\s+|current\s+|active\s+)?(?:content\s+|story\s+)?block$/.test(
      normalized,
    )
  ) {
    return { type: "delete-block", target: "active" };
  }
  // Last block: "delete last block", "remove the last block", "remove block last"
  if (
    /^(?:delete|remove)\s+(?:the\s+)?last\s+(?:content\s+|story\s+)?block$/.test(normalized) ||
    /^(?:delete|remove)\s+(?:content\s+|story\s+)?block\s+last$/.test(normalized)
  ) {
    return { type: "delete-block", target: "last" };
  }
  // Numbered block: "remove block 2", "delete block number two", "remove the second block"
  const blockAfterMatch = normalized.match(
    /^(?:delete|remove)\s+(?:the\s+)?(?:content\s+|story\s+)?block\s+(?:number\s+)?([a-z0-9]+)$/,
  );
  if (blockAfterMatch?.[1]) {
    const num = parseBlockNumber(blockAfterMatch[1]);
    if (num !== null) {
      return { type: "delete-block", target: num };
    }
  }
  const blockOrdinalMatch = normalized.match(
    /^(?:delete|remove)\s+(?:the\s+)?([a-z0-9]+)\s+(?:content\s+|story\s+)?block$/,
  );
  if (blockOrdinalMatch?.[1]) {
    const num = parseBlockNumber(blockOrdinalMatch[1]);
    if (num !== null) {
      return { type: "delete-block", target: num };
    }
  }

  // --- Bulk Media Upload ---
  if (
    /^(?:bulk\s+upload(?:\s+(?:images|photos|media))?|(?:upload|add)\s+(?:multiple|several|many|bulk)\s+(?:images|photos|pictures))$/.test(
      normalized,
    )
  ) {
    return {
      type: "navigate",
      path: "/collections/media?bulkUpload=1",
      label: "Bulk Media Upload",
    };
  }

  // --- Memory photo (Stories Memories Gallery) ---
  if (
    /^(?:add|ad|new)\s+(?:a\s+)?(?:memory\s+photo|photo\s+to\s+memories|memories\s+photo|memory)$/.test(
      normalized,
    )
  ) {
    return { type: "add-photo", mode: "memory" };
  }

  // --- Add a new content block (generic or typed, including "ad block" / "adblock" / "new image block") ---
  if (normalized === "adblock") {
    return { type: "add-block" };
  }

  const explicitBlockMatch = normalized.match(
    /^(?:add|ad|create|insert|new)\s+(?:a\s+|an\s+|another\s+)?(?:new\s+)?(?:(.+?)\s+)?(?:content\s+|story\s+)?block$/,
  );
  if (explicitBlockMatch) {
    const qualifier = explicitBlockMatch[1]?.trim() || "";
    const blockType = qualifier ? matchBlockType(qualifier) : undefined;
    return { type: "add-block", blockType };
  }

  // "new heading / header / paragraph / photo / video / button / divider / spacer" (and callout / quote / image and text)
  const newTypedBlockMatch = normalized.match(
    /^new\s+(?:a\s+|an\s+)?(heading|header|paragraph|photo|video|button|cta|divider|spacer|callout|quote|image\s+(?:and|plus)\s+text)$/,
  );
  if (newTypedBlockMatch?.[1]) {
    const blockType = matchBlockType(newTypedBlockMatch[1]);
    if (blockType) {
      return { type: "add-block", blockType };
    }
  }

  const typedBlockMatch = normalized.match(
    /^(?:add|ad|create|insert|new)\s+(?:a\s+|an\s+|another\s+)?(?:new\s+)?(heading|header|paragraph|divider|spacer|callout|quote|image\s+(?:and|plus)\s+text|button|cta|video)$/,
  );
  if (typedBlockMatch?.[1]) {
    const blockType = matchBlockType(typedBlockMatch[1]);
    if (blockType) {
      return { type: "add-block", blockType };
    }
  }

  // --- Add / Upload / Browse Photo ---
  if (
    /^(?:browse|choose|pick|select)\s+(?:a\s+|an\s+|from\s+)?(?:photo|picture|image|media|media\s+library)$/.test(
      normalized,
    )
  ) {
    return { type: "add-photo", mode: "browse" };
  }

  if (
    /^(?:add|ad|upload|new|insert|attach|take|change|replace)\s+(?:a\s+|an\s+|new\s+)?(?:photo|picture|image|pic|portrait|profile\s+photo)$/.test(
      normalized,
    )
  ) {
    return { type: "add-photo", mode: "upload" };
  }

  // --- Context-aware "new" / "create new" in the current collection ---
  if (/^(?:new|create\s+new|(?:add|ad)\s+new|new\s+item|new\s+one|create)$/.test(normalized)) {
    return { type: "create-current" };
  }

  // --- Create New <Entity> ---
  const createMatch = normalized.match(
    /^(?:create|new|add|ad|start|make)\s+(?:a\s+|an\s+)?(?:new\s+)?(.+)$/,
  );
  if (createMatch?.[1]) {
    const target = createMatch[1].trim();
    const entry = findExactAlias(target, (item) => item.createAliases);
    if (entry?.createPath) {
      return {
        type: "navigate",
        path: entry.createPath,
        label: entry.createLabel ?? `New ${entry.label}`,
      };
    }
  }

  // --- Navigate / Open <Page or Entity by name/title> ---
  const openMatch = normalized.match(
    /^(?:open|go\s+to|show|view|navigate\s+to|take\s+me\s+to|switch\s+to)\s+(.+)$/,
  );
  if (openMatch?.[1]) {
    const target = openMatch[1].trim();
    const staticEntry = findExactAlias(target, (item) => item.aliases);
    if (staticEntry) {
      return {
        type: "navigate",
        path: staticEntry.path,
        label: staticEntry.label,
      };
    }

    // Not a static section — search documents by name/title across collections.
    const { query, collectionHint } = parseEntityTarget(target);
    if (query.length >= 2) {
      return {
        type: "open-entity",
        query,
        collectionHint,
      };
    }
  }

  // --- Edit / Find <Entity by name/title> ---
  const editMatch = normalized.match(/^(?:edit|find|search\s+for|search)\s+(.+)$/);
  if (editMatch?.[1]) {
    const { query, collectionHint } = parseEntityTarget(editMatch[1].trim());
    if (query.length >= 2) {
      return {
        type: "open-entity",
        query,
        collectionHint,
      };
    }
  }

  // --- Bare collection/page name fallback (e.g. "Lives Changed", "Profiles", "What is Grace House") ---
  const bareEntry = findExactAlias(normalized, (item) => item.aliases);
  if (bareEntry) {
    return {
      type: "navigate",
      path: bareEntry.path,
      label: bareEntry.label,
    };
  }

  return null;
}
