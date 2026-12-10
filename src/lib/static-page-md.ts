import { Fragment, isValidElement, type ReactElement, type ReactNode } from "react";
import type { LegalDoc } from "@/components/legal";
import type { Lang } from "@/dictionaries";
import { SITE_URL } from "@/lib/agent-facts";
import * as about from "@/content/static-pages/about";
import * as accessibility from "@/content/static-pages/accessibility";
import * as editorialPolicy from "@/content/static-pages/editorial-policy";
import * as privacy from "@/content/static-pages/privacy";
import * as terms from "@/content/static-pages/terms";
import * as support from "@/content/static-pages/support";

// Markdown twins of the six static pages (/{he,en}/<page>.md), generated from the same DOCS the
// HTML pages render. A small explicit JSX walker, covering only the elements those pages use
// (text, links, mailto, p, ul/ol/li, h3, code, bdi/span, div, table).

type Doc = { doc: LegalDoc; description: string };

const PAGES: Record<string, (lang: Lang) => Doc> = {
  about: (lang) => ({
    doc: { ...about.DOCS[lang](`/${lang}`), inShort: about.ABOUT_IN_SHORT[lang] },
    description: about.DESCRIPTION[lang],
  }),
  accessibility: (lang) => ({ doc: accessibility.DOCS[lang], description: accessibility.DESCRIPTION[lang] }),
  "editorial-policy": (lang) => ({
    doc: editorialPolicy.DOCS[lang](`/${lang}`),
    description: editorialPolicy.DESCRIPTION[lang],
  }),
  privacy: (lang) => ({ doc: privacy.DOCS[lang], description: privacy.DESCRIPTION[lang] }),
  terms: (lang) => ({ doc: terms.DOCS[lang], description: terms.DESCRIPTION[lang] }),
  support: (lang) => ({ doc: support.DOCS[lang], description: support.DESCRIPTION[lang] }),
};

export const STATIC_MD_PAGES = Object.keys(PAGES);

const UPDATED_LABEL: Record<Lang, string> = { en: "Last updated:", he: "עודכן לאחרונה:" };
const BLOCK_TAGS = new Set(["p", "ul", "ol", "h3", "table", "div"]);

type El = ReactElement<{ children?: ReactNode; href?: string }>;

const tagOf = (el: El) => (typeof el.type === "string" ? el.type : null);
const squash = (s: string) => s.replace(/\s+/g, " ");
// Plain YAML scalar unless it would be misparsed (": ", " #", or a leading indicator); then a JSON string, which YAML accepts.
const yaml = (v: string) => (/: | #|^[-?:,[\]{}#&*!|>'"%@`]/.test(v) ? JSON.stringify(v) : v);

function absolute(href: string, canonical: string): string {
  if (href.startsWith("/")) return `${SITE_URL}${href}`;
  if (href.startsWith("#")) return `${canonical}${href}`;
  return href;
}

function inline(node: ReactNode, canonical: string): string {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return squash(String(node));
  if (Array.isArray(node)) return node.map((n) => inline(n, canonical)).join("");
  if (!isValidElement(node)) return "";
  const el = node as El;
  const text = inline(el.props.children, canonical);
  if (el.props.href) return `[${text.trim()}](${absolute(el.props.href, canonical)})`;
  if (tagOf(el) === "code") return `\`${text}\``;
  return text; // bdi, span, Fragment and other wrappers
}

function isBlock(node: ReactNode): boolean {
  if (!isValidElement(node)) return false;
  const el = node as El;
  if (el.type === Fragment) return flat(el.props.children).some(isBlock);
  return BLOCK_TAGS.has(tagOf(el) ?? "");
}

function flat(node: ReactNode): ReactNode[] {
  if (Array.isArray(node)) return node.flatMap(flat);
  return [node];
}

function cell(node: ReactNode, canonical: string): string {
  return inline(node, canonical).trim().replace(/\|/g, "\\|");
}

function table(el: El, canonical: string): string {
  const rows: string[][] = [];
  const walk = (n: ReactNode) => {
    for (const child of flat(n)) {
      if (!isValidElement(child)) continue;
      const c = child as El;
      if (tagOf(c) === "tr") {
        rows.push(flat(c.props.children).filter(isValidElement).map((td) => cell((td as El).props.children, canonical)));
      } else walk(c.props.children);
    }
  };
  walk(el.props.children);
  const [head, ...body] = rows;
  const line = (r: string[]) => `| ${r.join(" | ")} |`;
  return [line(head), line(head.map(() => "---")), ...body.map(line)].join("\n");
}

/** Renders a section body (string or JSX) as markdown blocks. */
function blocks(node: ReactNode, canonical: string): string[] {
  const out: string[] = [];
  let para = "";
  const flush = () => {
    if (para.trim()) out.push(para.trim());
    para = "";
  };
  for (const child of flat(node)) {
    if (!isBlock(child)) {
      para += inline(child, canonical);
      continue;
    }
    flush();
    const el = child as El;
    const tag = tagOf(el);
    if (tag === "p") out.push(inline(el.props.children, canonical).trim());
    else if (tag === "h3") out.push(`### ${inline(el.props.children, canonical).trim()}`);
    else if (tag === "ul" || tag === "ol") {
      const items = flat(el.props.children).filter(isValidElement) as El[];
      out.push(
        items
          .map((li, i) => `${tag === "ol" ? `${i + 1}.` : "-"} ${blocks(li.props.children, canonical).join(" ")}`)
          .join("\n"),
      );
    } else if (tag === "table") out.push(table(el, canonical));
    else out.push(...blocks(el.props.children, canonical)); // div, Fragment
  }
  flush();
  return out;
}

export function staticPageMd(lang: Lang, page: string): string | null {
  const make = Object.hasOwn(PAGES, page) ? PAGES[page] : null;
  if (!make || (lang !== "he" && lang !== "en")) return null;
  const { doc, description } = make(lang);
  const canonical = `${SITE_URL}/${lang}/${page}`;
  const parts = [
    `---\ntitle: ${yaml(doc.title)}\ndescription: ${yaml(description)}\ncanonical: ${canonical}\nlast-updated: ${yaml(doc.updated)}\n---`,
    `# ${doc.title}`,
    `${UPDATED_LABEL[lang]} ${doc.updated}`,
  ];
  if (doc.inShort) parts.push(`## ${doc.inShort.heading}`, doc.inShort.body);
  parts.push(...blocks(doc.intro, canonical));
  for (const s of doc.sections) parts.push(`## ${s.h}`, ...blocks(s.p, canonical));
  return parts.join("\n\n") + "\n";
}
