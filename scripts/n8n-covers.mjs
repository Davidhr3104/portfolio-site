// Generates the designed 1200x900 cover of each n8n system (public/n8n/<slug>-cover.jpg), in the same pattern as the
// other n8n case covers: pill, big title, numbered step cards with arrows, a strip with the real workflow screenshot, one footer line.
// It reads src/data/n8n-catalog.json, so the covers never drift from the pages. Usage: node scripts/n8n-covers.mjs
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const root = process.cwd();
const catalog = JSON.parse(fs.readFileSync(path.join(root, "src/data/n8n-catalog.json"), "utf8"));
const pub = path.join(root, "public", "n8n");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const KIND = { code: "Code", ai: "AI", person: "Person" };

const html = (s, i) => {
  // data URI: setContent pages are about:blank and cannot load file:// images
  const shot = `data:image/jpeg;base64,${fs.readFileSync(path.join(pub, s.images[0].file)).toString("base64")}`;
  const take = s.results[0].label.en.includes("synthetic") ? 1 : 2; // a claim measured in an evaluation always carries its label, so it gets the whole line
  const results = s.results.slice(0, take).map((r) => `<b>${esc(r.value)}</b> ${esc(r.label.en)}`).join(" &nbsp;·&nbsp; ");
  return `<!doctype html><meta charset="utf-8"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap">
<style>
*{box-sizing:border-box;margin:0}
body{width:1200px;height:900px;overflow:hidden;font-family:Inter,system-ui,sans-serif;color:#eef0f6;background:#05060b;
 background-image:radial-gradient(62% 46% at 12% 0%,rgba(99,102,241,.46),transparent 70%),radial-gradient(42% 30% at 96% 96%,rgba(59,91,219,.34),transparent 70%),radial-gradient(30% 22% at 88% 8%,rgba(255,150,90,.12),transparent 70%);padding:52px 60px 104px;display:flex;flex-direction:column}
.pill{align-self:flex-start;display:inline-block;padding:9px 18px;border:1px solid rgba(255,255,255,.13);background:rgba(255,255,255,.05);border-radius:999px;font-size:17px;letter-spacing:.13em;text-transform:uppercase;color:#a9acff}
h1{margin-top:22px;font-size:92px;line-height:1.04;font-weight:700;letter-spacing:-.03em;background:linear-gradient(90deg,#fff 20%,#c4b5fd);-webkit-background-clip:text;background-clip:text;color:transparent}
.sub{margin-top:14px;font-size:32px;line-height:1.3;color:#b6bbcf;max-width:1040px}
.cards{margin-top:30px;display:grid;grid-template-columns:repeat(${s.flow.length},1fr);gap:16px}
.card{position:relative;padding:16px 15px 15px;border:1px solid #232844;border-radius:18px;background:rgba(17,20,36,.78);min-height:170px}
.card:not(:last-child)::after{content:"→";position:absolute;right:-17px;top:42px;font-size:17px;color:#7f83ff}
.n{width:34px;height:34px;border-radius:10px;background:linear-gradient(#7478ff,#5256ea);display:grid;place-items:center;font-weight:700;font-size:18px}
.card h3{margin-top:13px;font-size:20px;line-height:1.2;font-weight:650;letter-spacing:-.01em}
.k{margin-top:11px;display:flex;gap:6px;flex-wrap:wrap}
.k span{font-size:12.5px;letter-spacing:.09em;text-transform:uppercase;padding:5px 9px;border-radius:999px;border:1px solid transparent;font-weight:500}
.k .code{background:#1a1f2d;color:#cbd2e1;border-color:#262c3d}.k .ai{background:#152246;color:#9db9ff;border-color:#22346a}.k .person{background:#3a2314;color:#ffb98a;border-color:#5a3820}
.shot{position:relative;margin-top:26px;flex:1;min-height:0;border:1px solid #232844;border-radius:20px;overflow:hidden;background:#111}
.shot img{width:100%;height:100%;object-fit:cover;object-position:left 38%}
.shot em{position:absolute;right:14px;bottom:12px;font-style:normal;font-size:15px;padding:6px 12px;border-radius:999px;background:rgba(10,12,22,.82);border:1px solid rgba(255,255,255,.14);color:#c3c8dc}
.foot{position:absolute;left:60px;right:60px;bottom:30px;display:flex;justify-content:space-between;font-size:20px;color:#b6bbcf;border-top:1px solid #1d2232;padding-top:18px}
.foot b{color:#fff;font-weight:600}
</style>
<body><span class="pill">n8n system · ${String(i + 1).padStart(2, "0")}</span>
<h1>${esc(s.name)}</h1><p class="sub">${esc(s.problem.en)}</p>
<div class="cards">${s.flow.map((f, n) => `<div class="card"><div class="n">${n + 1}</div><h3>${esc(f.title.en)}</h3><div class="k">${f.kinds.map((k) => `<span class="${k}">${KIND[k]}</span>`).join("")}</div></div>`).join("")}</div>
<div class="shot"><img src="${shot}" alt=""><em>Real workflow screenshot</em></div>
<div class="foot"><span>${results}</span><span>Built and tested with synthetic data</span></div></body>`;
};

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 1 });
for (const [i, s] of catalog.systems.entries()) {
  await page.setContent(html(s, i), { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const out = path.join(pub, s.cover);
  await page.screenshot({ path: out, type: "jpeg", quality: 84 });
  console.log(`${s.cover} ${(fs.statSync(out).size / 1024).toFixed(0)} KB`);
}
await browser.close();
