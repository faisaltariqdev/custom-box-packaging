import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { paths, video, type VideoId } from "./videos";
/** Checked when the site is built, on the server only. A video is "there" when both formats exist. */
export const has = (file: string) => existsSync(join(process.cwd(), "public", file));
export function files(id: VideoId) {
  const p = paths(id), ready = has(p.mp4) && has(p.webm);
  return { ...p, ready, poster: has(p.poster) ? p.poster : null, vtt: p.vtt && has(p.vtt) ? p.vtt : null };
}
/** The chapters of a video with the words spoken in each, read from its captions so the two can never differ. */
export function chapters(id: VideoId) {
  const p = paths(id);
  if (!p.vtt || !has(p.vtt)) return [];
  const cues = readFileSync(join(process.cwd(), "public", p.vtt), "utf8").split(/\r?\n\r?\n/).filter((block) => block.includes("-->")).map((block) => block.split(/\r?\n/).slice(block.split(/\r?\n/).findIndex((line) => line.includes("-->")) + 1).join(" ").trim());
  const list = video(id).chapters ?? [];
  if (cues.length !== list.length) throw new Error(`${p.vtt} has ${cues.length} cues but lib/videos.ts lists ${list.length} chapters`);
  return list.map(([at, title], i) => ({ at, title, text: cues[i] }));
}
