import type { ReactNode } from "react";

const ENTITY_MAP: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&apos;": "'",
  "&#39;": "'",
  "&nbsp;": "\u00a0",
  "&ldquo;": "\u201c",
  "&rdquo;": "\u201d",
  "&lsquo;": "\u2018",
  "&rsquo;": "\u2019",
  "&hellip;": "\u2026",
  "&mdash;": "\u2014",
  "&ndash;": "\u2013",
};

const ENTITY_PATTERN = /&(?:amp|lt|gt|quot|apos|#39|nbsp|ldquo|rdquo|lsquo|rsquo|hellip|mdash|ndash);/g;
const INLINE_TAG_SOURCE = "<(strong|em)>([\\s\\S]*?)<\\/\\1>";

function decodeEntities(value: string): string {
  return value.replace(ENTITY_PATTERN, (entity) => ENTITY_MAP[entity] ?? entity);
}

function renderInline(value: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let index = 0;
  // A fresh matcher per call keeps recursive matches from sharing lastIndex.
  const tagPattern = new RegExp(INLINE_TAG_SOURCE, "g");

  while ((match = tagPattern.exec(value)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(decodeEntities(value.slice(lastIndex, match.index)));
    }
    const tag = match[1];
    const inner = renderInline(match[2], `${keyPrefix}-${index}`);
    nodes.push(
      tag === "strong" ? (
        <strong key={`${keyPrefix}-b-${index}`}>{inner}</strong>
      ) : (
        <em key={`${keyPrefix}-i-${index}`}>{inner}</em>
      ),
    );
    lastIndex = tagPattern.lastIndex;
    index += 1;
  }

  if (lastIndex < value.length) {
    nodes.push(decodeEntities(value.slice(lastIndex)));
  }

  return nodes;
}

type RichTextProps = {
  text: string | null | undefined;
  className?: string;
};

/**
 * Renders NORTH-authored lesson strings safely. Only <strong> and <em> are
 * interpreted; every other tag is displayed as plain text. No raw HTML is
 * injected into the DOM with dangerouslySetInnerHTML.
 */
export function RichText({ text, className }: RichTextProps) {
  if (!text) return null;
  return <span className={className}>{renderInline(text, "rt")}</span>;
}
