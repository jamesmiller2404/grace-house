"use client";

import { useRowLabel } from "@payloadcms/ui";
import { lexicalToText } from "@/lib/lexicalToText";
import React from "react";

type RowData = {
  type?: string;
  text?: string;
  content?: Parameters<typeof lexicalToText>[0];
  caption?: string;
  buttonLabel?: string;
  spacerSize?: string;
};

const TYPE_DISPLAY: Record<string, string> = {
  Heading: "Heading",
  Paragraph: "Paragraph",
  Photo: "Photo",
  Video: "Video",
  Divider: "Divider",
  Button: "Button / CTA",
  Callout: "Callout / Quote",
  ImageText: "Image + Text",
  Spacer: "Spacer",
};

/**
 * Shared row label for every collection's standardized content-blocks array.
 * Shows the block number, block type, and a short snippet of its heading,
 * paragraph, button, callout, or caption text so collapsed rows read clearly.
 */
const ContentBlockRowLabel: React.FC = () => {
  const { data, rowNumber } = useRowLabel<RowData>();
  const type = data?.type || "Paragraph";
  const displayType = TYPE_DISPLAY[type] ?? type;

  let raw = "";
  if (type === "Heading") {
    raw = (data?.text || "").trim();
  } else if (type === "Paragraph" || type === "Callout" || type === "ImageText") {
    raw = lexicalToText(data?.content).trim() || (data?.text || "").trim();
  } else if (type === "Photo" || type === "Video") {
    raw = (data?.caption || "").trim();
  } else if (type === "Button") {
    raw = (data?.buttonLabel || "").trim();
  } else if (type === "Spacer") {
    raw = data?.spacerSize
      ? `${data.spacerSize.charAt(0).toUpperCase()}${data.spacerSize.slice(1)}`
      : "Medium";
  }

  const singleLine = raw.replace(/\s+/g, " ");
  const snippet =
    singleLine.length > 42
      ? `${singleLine.slice(0, 42).trimEnd()}…`
      : singleLine;
  const label = snippet ? `${displayType}: ${snippet}` : displayType;
  return <span>{`${(rowNumber ?? 0) + 1}. ${label}`}</span>;
};

export default ContentBlockRowLabel;
