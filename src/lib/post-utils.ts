import type { JSONContent } from "@tiptap/react"

export const EMPTY_DOC: JSONContent = {
  type: "doc",
  content: [{ type: "paragraph" }],
}

/** Parse the stored JSON string; never throws. */
export function parseContent(raw: string | undefined | null): JSONContent {
  if (!raw) return EMPTY_DOC
  try {
    const parsed = JSON.parse(raw)
    return parsed && parsed.type === "doc" ? parsed : EMPTY_DOC
  } catch {
    return EMPTY_DOC
  }
}

/** Flatten a Tiptap document into plain text. */
export function contentToText(node: JSONContent | undefined): string {
  if (!node) return ""
  if (node.type === "text") return node.text ?? ""
  const children = (node.content ?? []).map(contentToText)
  const isBlock = node.type !== "doc" && node.type !== "text"
  return children.join(isBlock ? " " : "\n") + (isBlock ? " " : "")
}

export function isContentEmpty(raw: string): boolean {
  return contentToText(parseContent(raw)).trim().length === 0
}

export function readingTime(raw: string): number {
  const words = contentToText(parseContent(raw))
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  return Math.max(1, Math.round(words.length / 220))
}

export function slugify(text: string): string {
  const base = text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
  return base || "post"
}

export function uniqueSlug(title: string): string {
  return `${slugify(title)}-${Math.random().toString(36).slice(2, 7)}`
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}
