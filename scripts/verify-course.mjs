#!/usr/bin/env node

import { createHash } from "node:crypto";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";

const repoRoot = path.resolve(import.meta.dirname, "..");
const courseRoot = path.join(repoRoot, "courses", "ai-irb-governance-certification");
const course = JSON.parse(await readFile(path.join(courseRoot, "course.json"), "utf8"));
const manifest = JSON.parse(await readFile(path.join(courseRoot, "download-manifest.json"), "utf8"));
const failures = [];

function assert(condition, message) {
  if (!condition) failures.push(message);
}

const items = course.modules.flatMap((module) => module.items);
const lessons = items.filter((item) => item.type === "lesson");
const quizzes = items.filter((item) => item.type === "quiz");
const assignments = items.filter((item) => item.type === "assignment");
const questions = quizzes.flatMap((item) => item.assessment?.questions || []);
const options = questions.flatMap((question) => question.options || []);

assert(course.modules.length === 7, `Expected 7 modules; found ${course.modules.length}`); // PR-2.2 re-architecture
assert(items.length === 60, `Expected 60 items; found ${items.length}`);
assert(new Set(items.map((item) => item.id)).size === items.length, "Item IDs are not unique");
assert(lessons.length === 30, `Expected 30 lessons; found ${lessons.length}`);
assert(quizzes.length === 20, `Expected 20 quizzes; found ${quizzes.length}`);
assert(assignments.length === 10, `Expected 10 assignments; found ${assignments.length}`);
assert(questions.length === 200, `Expected 200 questions; found ${questions.length}`);
assert(options.length === 799, `Expected 799 options; found ${options.length}`);

for (const item of items) {
  assert(Boolean(item.id && item.title && item.markdownPath), `Incomplete item metadata: ${item.id || "unknown"}`);
  try {
    await stat(path.join(courseRoot, item.markdownPath));
  } catch {
    failures.push(`Missing Markdown file: ${item.markdownPath}`);
  }
}

for (const question of questions) {
  assert(question.options.length >= 2, `Question ${question.id} has fewer than two options`);
  assert(question.options.some((option) => option.isCorrect), `Question ${question.id} has no correct option`);
  assert(Boolean(question.explanationHtml.trim()), `Question ${question.id} has no explanation`);
}

assert(
  manifest.files.filter((entry) => entry.kind === "audio").length === 20,
  "Expected 20 audio files in the manifest",
);
assert(
  manifest.files.filter((entry) => entry.kind === "material").length === 40,
  "Expected 40 materials in the manifest",
);

for (const entry of manifest.files) {
  const filename = path.join(courseRoot, entry.localPath);
  try {
    const file = await readFile(filename);
    const sha256 = createHash("sha256").update(file).digest("hex");
    assert(file.length > 0, `Empty asset: ${entry.localPath}`);
    assert(file.length === entry.bytes, `Byte count mismatch: ${entry.localPath}`);
    assert(sha256 === entry.sha256, `SHA-256 mismatch: ${entry.localPath}`);
    assert(file.length < 100_000_000, `Asset exceeds GitHub's 100 MB limit: ${entry.localPath}`);
    const expectedExtension = {
      "application/pdf": ".pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx",
      "audio/mpeg": ".mp3",
      "image/jpeg": ".jpg",
      "image/png": ".png",
      "image/webp": ".webp",
    }[entry.contentType];
    if (expectedExtension) {
      assert(
        path.extname(entry.localPath).toLowerCase() === expectedExtension,
        `Image extension does not match content type: ${entry.localPath}`,
      );
    }
  } catch (error) {
    failures.push(`Unreadable asset ${entry.localPath}: ${error.message}`);
  }
}

const markdownPaths = [
  "README.md",
  "TEST_PLAN.md",
  ...course.modules.map(
    (module) => `modules/${String(module.order).padStart(2, "0")}-${module.title
      .normalize("NFKD")
      .replace(/[™®©]/g, "")
      .replace(/[^a-zA-Z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .toLowerCase()
      .slice(0, 96)}/README.md`,
  ),
  ...items.map((item) => item.markdownPath),
];
for (const markdownPath of markdownPaths) {
  const absoluteMarkdownPath = path.join(courseRoot, markdownPath);
  let markdown;
  try {
    markdown = await readFile(absoluteMarkdownPath, "utf8");
  } catch (error) {
    failures.push(`Unreadable Markdown file ${markdownPath}: ${error.message}`);
    continue;
  }
  for (const match of markdown.matchAll(/\]\(([^)]+)\)|\bsrc="([^"]+)"/g)) {
    const link = (match[1] || match[2]).split("#", 1)[0];
    if (!link || /^(?:[a-z]+:|#)/i.test(link)) continue;
    try {
      await stat(path.resolve(path.dirname(absoluteMarkdownPath), decodeURIComponent(link)));
    } catch {
      failures.push(`Broken local link in ${markdownPath}: ${link}`);
    }
  }
}

const publicJson = JSON.stringify(course);
for (const key of [
  "cartAbandonment",
  "locationId",
  "membersCount",
  "notificationEmailAddress",
  "offers",
  "paymentId",
  "paymentPriceId",
  "paymentProductId",
  "subscriptionId",
  "userId",
]) {
  assert(!publicJson.includes(`"${key}"`), `Public course JSON contains excluded field: ${key}`);
}

if (failures.length) {
  console.error(`Course verification failed with ${failures.length} issue(s):`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log(
  JSON.stringify(
    {
      modules: course.modules.length,
      items: items.length,
      lessons: lessons.length,
      quizzes: quizzes.length,
      assignments: assignments.length,
      questions: questions.length,
      options: options.length,
      assets: manifest.files.length,
      assetBytes: manifest.files.reduce((sum, entry) => sum + entry.bytes, 0),
      status: "PASS",
    },
    null,
    2,
  ),
);
