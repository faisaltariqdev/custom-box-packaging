// Writes docs/VIDEO_BRIEF.md and the draft caption files from lib/videos.ts. Run: npm run video-docs   (runs by itself after every build)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import Module, { createRequire } from "node:module";
import path from "node:path";
const root = path.join(import.meta.dirname, ".."), require = createRequire(import.meta.url), ts = require("typescript");
const find = Module._resolveFilename;
Module._resolveFilename = function (id, ...rest) { return find.call(this, id.startsWith("@/") ? path.join(root, id.slice(2)) : id, ...rest); };
Module._extensions[".ts"] = (m, file) => m._compile(ts.transpileModule(readFileSync(file, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, file);
const { videos, paths, BRIEF_HOURS } = require("../lib/videos.ts");
const TODO = "[TODO: client to confirm]", cell = (s = "") => s.replaceAll("|", "\\|") || "–";
// In the brief the open questions stay visible. On the site and in the captions, plain wording is used until the client answers.
const brief = (v, vo = "") => v.id === "meeting" ? vo.replace(/We confirm (the time in writing|within .*? working hours)\./, BRIEF_HOURS.meeting) : v.id === "problems" ? vo.replace(/We reply (in writing|within .*? working hours)\./, BRIEF_HOURS.reply) : vo;
const clock = (s) => `00:${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}.000`;

const md = `# Video brief

Four videos for the website. Hand this file to the videographer. It is generated from \`lib/videos.ts\` by \`npm run video-docs\`, so change the scripts there.

## Rules for all four videos

- Real footage only, filmed in our own factory and office. No stock video, no AI-generated or simulated footage.
- No text baked into the picture. Titles, captions and buttons are added by the website.
- 1920 × 1080, 30 fps. Deliver each video as MP4 (H.264) and WebM (VP9), named exactly as listed below.
- Deliver one poster image per video: a frame from the footage, JPEG, 1280 × 720, under 150 KB.
- Do not show customer names, artwork or order details without the customer's written permission.
- Scripts are drafts. Lines marked ${TODO} need an answer from the client before the voiceover is recorded.
- On the website the explainers play with sound only when the visitor presses play; the hero loop is silent. They do not play on phones or for visitors who have asked their device to reduce motion; those visitors see the poster and the transcript.

## Files to deliver

| Video | Files | Poster |
| --- | --- | --- |
${videos.map((v) => { const p = paths(v.id); return `| ${v.title} | \`public${p.mp4}\`, \`public${p.webm}\` | \`public${p.poster}\` |`; }).join("\n")}
${videos.map((v, n) => { const p = paths(v.id); return `
## Video ${n + 1}: ${v.title}

- **Duration:** ${v.length}
- **Placement:** ${v.placement}
- **Purpose:** ${v.purpose}
- **Sound:** ${v.sound}
${v.overlay ? `- **Text shown by the website (HTML, not in the video):** ${v.overlay}\n` : ""}
### Shot by shot

| Time | Shot | Voiceover | On-screen text or graphics | B-roll |
| --- | --- | --- | --- | --- |
${v.beats.map((b) => `| ${b.at[0]}–${b.at[1]}s | ${cell(b.title)} | ${cell(brief(v, b.vo))} | ${cell(b.screen)} | ${cell(b.broll)} |`).join("\n")}

### Technical requirements

- 1920 × 1080, 30 fps. ${v.maxSize}.
- ${v.id === "hero" ? "Loop-friendly: the last frame matches the first frame." : "Leave two seconds of clean picture at the start and end for the player controls."}
- Files: \`public${p.mp4}\` and \`public${p.webm}\`.

### Poster image

- \`public${p.poster}\`, 1280 × 720, under 150 KB. Use a sharp frame from the footage with no motion blur${v.id === "hero" ? "; this picture is what phone visitors see" : ""}.

### Captions and transcript

${p.vtt ? `- Draft captions: \`public${p.vtt}\`. Re-time them to the final edit and correct any line the voiceover changed.\n- The transcript on the page comes from the voiceover column above. Update \`lib/videos.ts\` after filming so the page, the captions and this brief stay the same.\n- After the files are live, enter the upload date in \`lib/videos.ts\`. The page then adds VideoObject schema.` : "- Silent video: no captions and no transcript."}
`; }).join("")}`;
mkdirSync(path.join(root, "docs"), { recursive: true }); writeFileSync(path.join(root, "docs/VIDEO_BRIEF.md"), md);
const dir = path.join(root, "public/videos/captions"); mkdirSync(dir, { recursive: true });
for (const v of videos.filter((x) => paths(x.id).vtt)) {
  const file = path.join(root, "public", paths(v.id).vtt);
  // Once the real video is in place the captions belong to the editor, so they are never overwritten.
  if (existsSync(path.join(root, "public", paths(v.id).mp4)) && existsSync(file)) continue;
  writeFileSync(file, `WEBVTT\n\nNOTE DRAFT - update after filming. Timings follow the storyboard, not a finished edit.\n\n${v.beats.map((b, i) => `${i + 1}\n${clock(b.at[0])} --> ${clock(b.at[1])}\n${b.vo}\n`).join("\n")}`);
}
console.log(`video docs: brief and ${videos.filter((x) => paths(x.id).vtt).length} caption drafts written`);
