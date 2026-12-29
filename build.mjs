// Builds dist/ from public/ with the scripts and stylesheet placed inside the page.
// One file means a visitor always gets one complete version, even mid-deploy.
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

rmSync("dist", { recursive: true, force: true });
mkdirSync("dist");
for (const f of readdirSync("public")) if (!/\.(js|css|html)$/.test(f)) cpSync(`public/${f}`, `dist/${f}`, { recursive: true });
const read = f => readFileSync(`public/${f}`, "utf8");

// Search engines and visitors without JavaScript get the same words, taken from content.js.
const URL = "https://shahtanfees.studio/", { SITE, TYPES } = new Function(`${read("content.js")}; return { SITE, TYPES };`)();
const esc = s => String(s).replace(/[&<>"]/g, m => `&#${m.charCodeAt(0)};`), k = SITE.contact;
const work = `<noscript>${TYPES.map(x => `<article><h2>${esc(x.name)}</h2><p>${esc(x.text)}</p></article>`).join("")}</noscript>`;
const ways = `<noscript>${[k.email && `<li><a href="mailto:${esc(k.email)}">Email ${esc(k.email)}</a></li>`, k.whatsapp && `<li><a href="https://wa.me/${k.whatsapp.replace(/\D/g, "")}">WhatsApp ${esc(k.whatsapp)}</a></li>`, k.linkedin && `<li><a href="${esc(k.linkedin)}">LinkedIn</a></li>`].filter(Boolean).join("")}</noscript>`;
const person = { "@id": URL + "#shah" };
const facts = { "@context": "https://schema.org", "@graph": [
  { "@type": "Person", ...person, name: "Shah Noorul Tanfees", alternateName: "Shah Tanfees", url: URL, jobTitle: ["Video editor", "Graphic designer"], homeLocation: { "@type": "Country", name: "India" }, email: k.email || undefined, sameAs: k.linkedin ? [k.linkedin] : undefined,
    knowsAbout: ["Video editing", "Motion graphics", "Graphic design", "Adobe After Effects", "DaVinci Resolve", "CapCut"],
    makesOffer: TYPES.map(x => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: x.name, description: x.text } })) },
  { "@type": "WebSite", "@id": URL + "#site", url: URL, name: "Shah Noorul Tanfees", inLanguage: "en", publisher: person },
  { "@type": "ProfilePage", url: URL, name: "Shah Noorul Tanfees, video editor and graphic designer", isPartOf: { "@id": URL + "#site" }, mainEntity: person },
] };
writeFileSync("dist/robots.txt", `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${URL}sitemap.xml\n`);
writeFileSync("dist/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${URL}</loc></url></urlset>\n`);

const page = read("index.html")
  .replace("<!--work-->", () => work).replace("<!--ways-->", () => ways)
  .replace("<!--facts-->", () => `<script type="application/ld+json">${JSON.stringify(facts).replace(/</g, "\\u003c")}</script>`)
  .replace(/<link rel="stylesheet" href="([\w-]+\.css)">/g, (_, f) => `<style>\n${read(f)}</style>`)
  .replace(/<script src="([\w-]+\.js)"><\/script>/g, (_, f) => {
    execFileSync(process.execPath, ["--check", `public/${f}`]);
    const code = read(f);
    if (/<\/script/i.test(code)) throw new Error(`${f} contains a closing script tag`);
    return `<script>\n${code}</script>`;
  });
if (/(src|href)="[\w-]+\.(js|css)"/.test(page)) throw new Error("A local file was not placed in the page");
writeFileSync("dist/index.html", page);
