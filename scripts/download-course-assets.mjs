#!/usr/bin/env node

import { createHash } from "node:crypto";
import { mkdir, readFile, rename, stat, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

const repoRoot = path.resolve(import.meta.dirname, "..");
const courseRoot = path.join(repoRoot, "courses", "ai-irb-governance-certification");
const manifestPath = path.join(courseRoot, "download-manifest.json");
const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
const coursePrefix = `${courseRoot}${path.sep}`;

function destinationFor(entry) {
  const destination = path.resolve(courseRoot, entry.localPath);
  if (!destination.startsWith(coursePrefix)) {
    throw new Error(`Refusing asset path outside course directory: ${entry.localPath}`);
  }
  return destination;
}

async function hashFile(filename) {
  const bytes = await readFile(filename);
  return createHash("sha256").update(bytes).digest("hex");
}

async function download(entry) {
  const destination = destinationFor(entry);
  await mkdir(path.dirname(destination), { recursive: true });
  if (entry.sha256) {
    try {
      const existing = await stat(destination);
      const existingHash = await hashFile(destination);
      if (existing.size === entry.bytes && existingHash === entry.sha256) return entry;
    } catch {
      // Missing or stale assets are downloaded below.
    }
  }

  const tempPath = `${destination}.part`;
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await fetch(entry.sourceUrl, { redirect: "follow" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const bytes = Buffer.from(await response.arrayBuffer());
      if (!bytes.length) throw new Error("empty response");
      await writeFile(tempPath, bytes);
      await rename(tempPath, destination);
      entry.bytes = bytes.length;
      entry.contentType = response.headers.get("content-type");
      entry.sha256 = createHash("sha256").update(bytes).digest("hex");
      return entry;
    } catch (error) {
      lastError = error;
      await unlink(tempPath).catch(() => {});
      if (attempt < 3) await new Promise((resolve) => setTimeout(resolve, attempt * 250));
    }
  }
  throw new Error(`Failed to download ${entry.sourceUrl}: ${lastError}`);
}

const concurrency = 6;
let cursor = 0;
async function worker() {
  while (cursor < manifest.files.length) {
    const index = cursor;
    cursor += 1;
    await download(manifest.files[index]);
  }
}

await Promise.all(Array.from({ length: concurrency }, () => worker()));

const imageExtensions = new Map([
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
]);
const pathReplacements = new Map();
for (const entry of manifest.files) {
  const expectedExtension = imageExtensions.get(entry.contentType);
  if (!expectedExtension || path.extname(entry.localPath).toLowerCase() === expectedExtension) continue;
  const oldPath = destinationFor(entry);
  const newLocalPath = `${entry.localPath.slice(0, -path.extname(entry.localPath).length)}${expectedExtension}`;
  entry.localPath = newLocalPath;
  const newPath = destinationFor(entry);
  await rename(oldPath, newPath);
  pathReplacements.set(path.relative(courseRoot, oldPath).split(path.sep).join("/"), newLocalPath);
}

if (pathReplacements.size) {
  const coursePath = path.join(courseRoot, "course.json");
  const course = JSON.parse(await readFile(coursePath, "utf8"));
  function replacePaths(value) {
    if (Array.isArray(value)) return value.map(replacePaths);
    if (value && typeof value === "object") {
      return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, replacePaths(child)]));
    }
    return typeof value === "string" && pathReplacements.has(value)
      ? pathReplacements.get(value)
      : value;
  }
  await writeFile(coursePath, `${JSON.stringify(replacePaths(course), null, 2)}\n`, "utf8");
}

manifest.completedAt = new Date().toISOString();
await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");

const bytes = manifest.files.reduce((sum, entry) => sum + entry.bytes, 0);
console.log(JSON.stringify({ files: manifest.files.length, bytes }, null, 2));
