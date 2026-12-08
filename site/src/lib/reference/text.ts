import { Marked } from "marked";

/** A run of text, shown as code when `code` is set and as a link when `href` is. */
export interface TextPiece {
  text: string;
  code?: boolean;
  href?: string;
}

/** Splits prose into sentences; a full stop inside backticks does not end one. */
export function sentences(text: string): string[] {
  const found: string[] = [];
  for (const paragraph of text.split(/\n\s*\n/)) {
    const line = paragraph.replace(/\s*\n\s*/g, " ").trim();
    let start = 0;
    let code = false;
    for (let index = 0; index < line.length; index++) {
      const char = line.charAt(index);
      if (char === "`") code = !code;
      else if (!code && ".!?".includes(char) && line.charAt(index + 1) === " ") {
        found.push(line.slice(start, index + 1));
        start = index + 2;
      }
    }
    if (line.slice(start)) found.push(line.slice(start));
  }
  return found;
}

export function firstSentence(text: string | null): string | null {
  return text === null ? null : (sentences(text)[0] ?? null);
}

export function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** Renders Markdown to HTML, linking inline code that `resolve` knows; raw HTML in it shows as text. */
export function renderMarkdown(text: string, resolve: (name: string) => string | undefined): string {
  const marked = new Marked({
    renderer: {
      html({ text: html }) {
        return escapeHtml(html);
      },
      codespan({ text: code }) {
        const html = `<code>${escapeHtml(code)}</code>`;
        const href = resolve(code);
        return href === undefined ? html : `<a href="${escapeHtml(href)}">${html}</a>`;
      },
    },
  });
  return marked.parse(text, { async: false });
}

/** Splits code such as a type annotation into pieces, linking the names `resolve` knows. */
export function linkNames(code: string, resolve: (name: string) => string | undefined): TextPiece[] {
  const pieces: TextPiece[] = [];
  let rest = 0;
  for (const match of code.matchAll(/[A-Za-z_][\w.]*/g)) {
    const href = resolve(match[0]);
    if (href === undefined) continue;
    if (match.index > rest) pieces.push({ text: code.slice(rest, match.index) });
    pieces.push({ text: match[0], href });
    rest = match.index + match[0].length;
  }
  if (rest < code.length) pieces.push({ text: code.slice(rest) });
  return pieces;
}
