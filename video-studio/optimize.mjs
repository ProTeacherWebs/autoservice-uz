import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import ffmpegPath from "ffmpeg-static";

if (!ffmpegPath) {
  throw new Error("ffmpeg-static binary path not found");
}

const rootDir = path.resolve(process.cwd(), "..");
const outDir = path.join(rootDir, "public", "videos");
fs.mkdirSync(outDir, { recursive: true });

const rawVideo = path.join(process.cwd(), "out", "hero-raw.mp4");
const targetVideo = path.join(outDir, "hero-tashkent.mp4");
const targetPoster = path.join(outDir, "hero-poster.jpg");

execFileSync(
  ffmpegPath,
  [
    "-y",
    "-i",
    rawVideo,
    "-c:v",
    "libx264",
    "-crf",
    "24",
    "-preset",
    "medium",
    "-pix_fmt",
    "yuv420p",
    "-movflags",
    "+faststart",
    "-an",
    targetVideo,
  ],
  { stdio: "inherit" },
);

execFileSync(
  ffmpegPath,
  [
    "-y",
    "-ss",
    "00:00:01.0",
    "-i",
    targetVideo,
    "-vframes",
    "1",
    "-q:v",
    "3",
    targetPoster,
  ],
  { stdio: "inherit" },
);

console.log("Generated:", targetVideo, targetPoster);
