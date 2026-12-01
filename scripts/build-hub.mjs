import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { Marked, Renderer } from "marked";

const root = new URL("../", import.meta.url);
const indexFile = new URL("docs/index.html", root);
const propertyFolder = new URL("docs/property/", root);
const propertyFiles = new Map([
  ["401 Memorial Fwy Ste. 351 Marketing Package.pdf", "suite-351-marketing.pdf"],
  ["(spacing) 401 Memorial Fwy Marketing Package.pdf", "center-layout.pdf"],
]);
const quoteTracker = "Diamond_Sports_Vendor_Quote_Tracker.md";

function escapeHtml(text) {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

function renderQuoteRows(renderer, markdown) {
  const tokens = renderer.lexer(markdown);
  const html = [];
  let pending = [];
  let item;

  function flush() {
    const content = renderer.parser(pending);
    html.push(item
      ? `<details class="quote-row"><summary>${escapeHtml(item)}</summary><div class="quote-body">${content}</div></details>\n`
      : content);
    pending = [];
  }

  for (const token of tokens) {
    if (token.type === "heading" && token.depth <= 3) {
      flush();
      item = token.depth === 3 ? token.text : undefined;
      if (!item) pending.push(token);
    } else {
      pending.push(token);
    }
  }
  flush();
  return html.join("");
}

function renderDocument(markdown, section) {
  const headings = [];
  const usedIds = new Set();
  const renderer = new Marked({
    gfm: true,
    renderer: {
      heading(token) {
        const slug = token.text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        const baseId = `${section}-${slug}`;
        let id = baseId;
        for (let suffix = 2; usedIds.has(id); suffix++) id = `${baseId}-${suffix}`;
        usedIds.add(id);
        if (token.depth === 2) headings.push({ id, label: token.text });
        return `<h${token.depth} id="${id}" tabindex="-1">${this.parser.parseInline(token.tokens)}</h${token.depth}>\n`;
      },
      link(token) {
        const [path, hash] = token.href.split("#", 2);
        if (path.startsWith("../property/")) {
          const name = propertyFiles.get(decodeURIComponent(path.slice("../property/".length)));
          if (!name) throw new Error(`Unpublished property file: ${path}`);
          token.href = `./property/${name}${hash ? "#" + hash : ""}`;
        } else if (path === `../vendor-quotes/${quoteTracker}`) {
          token.href = "#quotes";
        }
        return Renderer.prototype.link.call(this, token);
      },
      table(token) {
        const table = Renderer.prototype.table.call(this, token);
        return `<div class="table-scroll" tabindex="0" role="region" aria-label="Scrollable table">${table}</div>\n`;
      },
    },
  });

  // The surrounding view supplies the page title.
  const body = markdown.replace(/^# .+\r?\n+/, "");
  const content = section === "quotes" ? renderQuoteRows(renderer, body) : renderer.parse(body);
  const contents = section === "plan"
    ? `<details class="contents"><summary>Table of contents</summary><nav aria-label="Business plan contents"><ul>${headings.map(({ id, label }) => `<li><a href="#${id}">${escapeHtml(label)}</a></li>`).join("")}</ul></nav></details>`
    : "";
  return `${contents}<div class="document-content">\n${content}</div>`;
}

let html = await readFile(indexFile, "utf8");
for (const [section, path] of [
  ["plan", "business-plan/Diamond_Sports_Training_Center_Business_Plan_Working_Draft.md"],
  ["quotes", `vendor-quotes/${quoteTracker}`],
]) {
  const start = `<!-- BEGIN GENERATED ${section.toUpperCase()} -->`;
  const end = `<!-- END GENERATED ${section.toUpperCase()} -->`;
  const region = new RegExp(`${start}[\\s\\S]*?${end}`);
  if (!region.test(html)) throw new Error(`Missing generated region: ${section}`);
  const markdown = await readFile(new URL(path, root), "utf8");
  const content = renderDocument(markdown, section);
  html = html.replace(region, () => `${start}\n${content}\n        ${end}`);
}

await mkdir(propertyFolder, { recursive: true });
for (const [source, name] of propertyFiles) {
  await copyFile(new URL(`property/${encodeURIComponent(source)}`, root), new URL(name, propertyFolder));
}
await writeFile(indexFile, html);
