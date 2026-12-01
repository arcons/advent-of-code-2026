import { decodeEntities } from './aoc.ts';

/** Each unlocked part of a puzzle page is one <article class="day-desc">. */
export function articles(html: string): string[] {
  return [...html.matchAll(/<article[^>]*class="day-desc"[^>]*>([\s\S]*?)<\/article>/gi)].map((m) => m[1]);
}

/** The <pre><code> blocks inside an article, in order — these are the worked examples. */
export function codeBlocks(articleHtml: string): string[] {
  return [...articleHtml.matchAll(/<pre>\s*<code>([\s\S]*?)<\/code>\s*<\/pre>/gi)]
    .map((m) => decodeEntities(m[1].replace(/<[^>]+>/g, '')))
    .map((s) => s.replace(/^\n/, '').replace(/\s+$/, '') + '\n');
}

/** Bold text in a puzzle is often the answer to a worked example. */
export function emphasised(articleHtml: string): string[] {
  return [...articleHtml.matchAll(/<em>([\s\S]*?)<\/em>/gi)]
    .map((m) => decodeEntities(m[1].replace(/<[^>]+>/g, '')).trim())
    .filter(Boolean);
}

/** Good-enough HTML to Markdown for reading the puzzle in your editor. */
export function toMarkdown(articleHtml: string): string {
  let s = articleHtml;
  const fences: string[] = [];
  s = s.replace(/<pre>\s*<code>([\s\S]*?)<\/code>\s*<\/pre>/gi, (_, code) => {
    fences.push(decodeEntities(String(code).replace(/<[^>]+>/g, '')).replace(/^\n/, '').replace(/\s+$/, ''));
    return `\u0000FENCE${fences.length - 1}\u0000`;
  });
  s = s
    .replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, (_, t) => `\n## ${clean(t)}\n`)
    .replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, (_, t) => `\n### ${clean(t)}\n`)
    .replace(/<li>([\s\S]*?)<\/li>/gi, (_, t) => `- ${clean(t)}\n`)
    .replace(/<\/?(ul|ol)>/gi, '\n')
    .replace(/<p>([\s\S]*?)<\/p>/gi, (_, t) => `\n${clean(t)}\n`)
    .replace(/<br\s*\/?>/gi, '\n');
  s = clean(s);
  s = s.replace(/\u0000FENCE(\d+)\u0000/g, (_, i) => `\n\`\`\`\n${fences[Number(i)]}\n\`\`\`\n`);
  return s.replace(/\n{3,}/g, '\n\n').trim() + '\n';
}

function clean(t: string): string {
  return decodeEntities(
    String(t)
      .replace(/<em[^>]*class="star"[^>]*>([\s\S]*?)<\/em>/gi, '**$1**')
      .replace(/<em[^>]*>([\s\S]*?)<\/em>/gi, '**$1**')
      .replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, '`$1`')
      .replace(/<a[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, '[$2]($1)')
      .replace(/<span[^>]*title="([^"]*)"[^>]*>([\s\S]*?)<\/span>/gi, '$2')
      .replace(/<[^>]+>/g, ''),
  ).replace(/[ \t]+\n/g, '\n');
}

/** The title line, e.g. "--- Day 1: Trebuchet?! ---". */
export function title(html: string): string | undefined {
  const m = /<h2[^>]*>-+\s*(.*?)\s*-+<\/h2>/i.exec(html);
  return m ? decodeEntities(m[1].replace(/<[^>]+>/g, '')) : undefined;
}
