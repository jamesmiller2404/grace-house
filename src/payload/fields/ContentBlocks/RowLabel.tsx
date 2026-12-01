"use client";

import { useRowLabel } from "@payloadcms/ui";
import { lexicalToText } from "@/lib/lexicalToText";
import React from "react";

type RowData = {
  type?: string;
  text?: string;
  content?: Parameters<typeof lexicalToText>[0];
  caption?: string;
};

/**
 * Shared row label for every collection's standardized content-blocks array.
 * Shows the block number, block type, and a short snippet of its heading,
 * paragraph, or caption text so collapsed rows read clearly at a glance.
 */
const ContentBlockRowLabel: React.FC = () => {
  const { data, rowNumber } = useRowLabel<RowData>();
  const type = data?.type || "Paragraph";
  let raw = "";
  if (type === "Heading") {
    raw = (data?.text || "").trim();
  } else if (type === "Paragraph") {
    raw = lexicalToText(data?.content).trim() || (data?.text || "").trim();
  } else if (type === "Photo" || type === "Video") {
    raw = (data?.caption || "").trim();
  }
  const singleLine = raw.replace(/\s+/g, " ");
  const snippet =
    singleLine.length > 42
      ? `${singleLine.slice(0, 42).trimEnd()}…`
      : singleLine;
  const label = snippet ? `${type}: ${snippet}` : type;
  return <span>{`${(rowNumber ?? 0) + 1}. ${label}`}</span>;
};

export default ContentBlockRowLabel;
