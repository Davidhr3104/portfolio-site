// Generates the designed 1200x900 cover of each n8n system (public/n8n/<slug>-cover.jpg), in the layout of the Support Reply Agent cover:
// title band, large real workflow screenshot with purple callouts, and a footer with "Built and tested", the evidence line and one green pill.
// Names, problem lines and screenshots come from src/data/n8n-catalog.json; the callouts and footer lines below are cover copy, and every
// one of them restates something the system does or a number that was actually run. Usage: node scripts/n8n-covers.mjs
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const root = process.cwd();
const catalog = JSON.parse(fs.readFileSync(path.join(root, "src/data/n8n-catalog.json"), "utf8"));
const pub = path.join(root, "public", "n8n");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// callouts: three short guarantees; line1: the evidence; stack: what it is built with; pill: the headline fact
const COPY = {
  "crm-sync": { callouts: ["Never deletes a record", "Conflicts go to a person", "Applied atomically, or not at all"], line1: "40/40 end-to-end checks, 19 unit tests", stack: "n8n + Postgres · mock CRM and Sheets adapters", pill: "40/40 checks passing" },
  "lead-revival": { callouts: ["Nothing sends before you approve", "Opt-outs checked before the AI", "Rules re-checked at send time"], line1: "7 workflows: prepare, review, send, reply", stack: "n8n + Claude + GoHighLevel · mock mode", pill: "Every send approved first" },
  "lead-intake": { callouts: ["Rules score, AI judges the edge cases", "A rep approves the first message", "Every step logged to Postgres"], line1: "Intake plus a weekly report built from SQL", stack: "n8n + Claude + GoHighLevel · mock mode", pill: "Rep approves first message" },
  "sms-qualifier": { callouts: ["Opt-outs caught by code, no AI", "Low confidence goes to a person", "Books a real calendar slot"], line1: "34/34 end-to-end checks, 4 workflows", stack: "n8n + Claude + GoHighLevel · mock mode", pill: "34/34 checks passing" },
  "ai-support-ops": { callouts: ["AI alone never creates a P1", "Every number and link verified", "Each SLA alert sent once"], line1: "31/31 + 66/66 end-to-end checks, 30-ticket synthetic evaluation", stack: "n8n + Claude + pgvector + Postgres · mock mode", pill: "0 incorrect auto-replies" },
  "appointment-reminders": { callouts: ["Numbers are read by code, not AI", "No double bookings, even in a race", "Repeat no-shows go to a person"], line1: "61/61 end-to-end checks, 4 workflows", stack: "n8n + Claude + Postgres · mock SMS", pill: "0 double bookings in the test" },
  "client-onboarding": { callouts: ["A template writes the contract, never the AI", "Signing is one-time, and a GET never signs", "A failed setup step resumes on re-sign"], line1: "63/63 end-to-end checks, 3 workflows", stack: "n8n + Claude + Postgres · mock tools", pill: "1 winner when two sign at once" },
  "sop-generator": { callouts: ["Secrets redacted before the AI", "Every step quoted from the source", "Published only after the owner approves"], line1: "55/55 end-to-end checks, 3 workflows", stack: "n8n + Claude + Postgres · mock wiki", pill: "0 secrets reach the AI" },
  "payment-reminders": { callouts: ["A payment stops the reminders", "“I already paid” goes to a person", "No threats, no late fees"], line1: "54/54 end-to-end checks, 3 workflows", stack: "n8n + Claude + Postgres · mock accounting", pill: "0 invoices paid on a customer’s word" },
  "invoice-processor": { callouts: ["Changed bank account? A person decides", "Duplicates blocked by a unique index", "Evidence checked in the document"], line1: "34/34 end-to-end checks, 19 unit tests", stack: "n8n + Claude + Postgres · mock mode", pill: "34/34 checks passing" },
};
// where the three callouts sit over the screenshot (px in the 1200x900 frame), like the reference
const SPOTS = [[140, 228], [560, 440], [28, 498]];

const html = (s) => {
  const c = COPY[s.slug];
  if (!c) throw new Error(`no cover copy for ${s.slug}`);
  // data URI: setContent pages are about:blank and cannot load file:// images
  const shot = `data:image/jpeg;base64,${fs.readFileSync(path.join(pub, s.images[0].file)).toString("base64")}`;
  return `<!doctype html><meta charset="utf-8"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap">
<style>
*{box-sizing:border-box;margin:0}
body{position:relative;width:1200px;height:900px;overflow:hidden;font-family:Inter,system-ui,sans-serif;color:#fff;background:#0d0e16}
.head{position:absolute;left:0;top:0;right:0;height:170px;padding:30px 44px 0;background:#0d0e16}
h1{font-size:56px;line-height:1.1;font-weight:800;letter-spacing:-.02em;white-space:nowrap}
.sub{margin-top:8px;font-size:24px;line-height:1.3;color:#b8b6d4}
.shot{position:absolute;left:0;right:0;top:170px;height:560px;background:#171717;overflow:hidden}
.shot img{width:100%;height:100%;object-fit:cover;object-position:left 40%}
.tag{position:absolute;padding:12px 24px;border-radius:14px;background:#6b55ff;border:2px solid #fff;font-size:26px;font-weight:700;letter-spacing:-.01em;box-shadow:0 10px 26px rgba(0,0,0,.45);white-space:nowrap}
.foot{position:absolute;left:0;right:0;top:730px;height:170px;padding:42px 44px 0;background:#12131c;border-top:2px solid #2a2150}
.ok{display:flex;align-items:center;gap:14px;font-size:30px;font-weight:700;color:#4ade80}
.ok i{width:20px;height:20px;border-radius:50%;background:#4ade80}
.l{margin-top:8px;font-size:21px;line-height:1.35;color:#aeb2c4;max-width:700px}
.pill{position:absolute;right:44px;top:42px;padding:14px 26px;border-radius:14px;background:#1f9d55;border:2px solid #fff;font-size:25px;font-weight:700;box-shadow:0 8px 22px rgba(0,0,0,.4)}
</style>
<body><div class="head"><h1>${esc(s.name)}</h1><p class="sub">${esc(s.problem.en)}</p></div>
<div class="shot"><img src="${shot}" alt="">${c.callouts.map((t, i) => `<span class="tag" style="left:${SPOTS[i][0]}px;top:${SPOTS[i][1] - 170}px">${esc(t)}</span>`).join("")}</div>
<div class="foot"><div class="ok"><i></i>Built and tested</div><p class="l">${esc(c.line1)}<br>${esc(c.stack)}</p><span class="pill">${esc(c.pill)}</span></div></body>`;
};

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 1 });
for (const s of catalog.systems) {
  await page.setContent(html(s), { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const out = path.join(pub, s.cover);
  await page.screenshot({ path: out, type: "jpeg", quality: 86 });
  console.log(`${s.cover} ${(fs.statSync(out).size / 1024).toFixed(0)} KB`);
}
await browser.close();
