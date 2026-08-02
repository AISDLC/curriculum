#!/usr/bin/env node

import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const rawPath = process.argv[2];
if (!rawPath) {
  throw new Error("Usage: node scripts/import-ghl-course.mjs <raw-export.json>");
}

const repoRoot = path.resolve(import.meta.dirname, "..");
const courseRoot = path.join(repoRoot, "courses", "ai-irb-governance-certification");
const raw = JSON.parse(await readFile(path.resolve(rawPath), "utf8"));

const CDN_BASE = "https://cdn.courses.apisystem.tech";
const OMIT_KEYS = new Set([
  "cartAbandonment",
  "deletedAt",
  "emailTemplateId",
  "locationId",
  "membersCount",
  "notificationEmailAddress",
  "offers",
  "originId",
  "paymentId",
  "paymentPriceId",
  "paymentProductId",
  "planId",
  "subscriptionId",
  "userId",
]);

function slugify(value) {
  return String(value)
    .normalize("NFKD")
    .replace(/[™®©]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase()
    .slice(0, 96) || "untitled";
}

function pad(value) {
  return String(value).padStart(2, "0");
}

function fullAssetUrl(value) {
  if (!value) return null;
  return /^https?:\/\//i.test(value) ? value : `${CDN_BASE}${value}`;
}

function sanitize(value) {
  if (Array.isArray(value)) return value.map(sanitize);
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(
    Object.entries(value)
      .filter(([key]) => !OMIT_KEYS.has(key))
      .map(([key, child]) => [key, sanitize(child)]),
  );
}

function htmlToPlainText(html) {
  if (!html) return "";
  const entities = {
    amp: "&",
    apos: "'",
    gt: ">",
    hellip: "…",
    ldquo: "“",
    lsquo: "‘",
    lt: "<",
    mdash: "—",
    nbsp: " ",
    ndash: "–",
    quot: '"',
    rdquo: "”",
    rsquo: "’",
  };
  return String(html)
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|h[1-6])>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (_, entity) => {
      if (entity[0] === "#") {
        const hex = entity[1]?.toLowerCase() === "x";
        const code = Number.parseInt(entity.slice(hex ? 2 : 1), hex ? 16 : 10);
        return Number.isFinite(code) ? String.fromCodePoint(code) : _;
      }
      return entities[entity.toLowerCase()] ?? _;
    })
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function yamlString(value) {
  return JSON.stringify(String(value ?? ""));
}

function extensionForMaterial(material) {
  const ext = path.extname(material.title || "").toLowerCase();
  if (/^\.[a-z0-9]{1,8}$/.test(ext)) return ext;
  if (material.type && /^[a-z0-9]{1,8}$/i.test(material.type)) {
    return `.${material.type.toLowerCase()}`;
  }
  return ".bin";
}

const recordsById = new Map(raw.records.map((record) => [record.inventory.itemId, record]));
const categoriesById = new Map(raw.categories.map((category) => [category.id, category]));
const allOutlineItems = raw.outline.flatMap((module) => module.items);
if (new Set(allOutlineItems.map((item) => item.itemId)).size !== allOutlineItems.length) {
  throw new Error("The course outline contains duplicate item IDs");
}
for (const item of allOutlineItems) {
  if (!recordsById.has(item.itemId)) {
    throw new Error(`Missing source record for ${item.itemId} (${item.title})`);
  }
}

await rm(courseRoot, { recursive: true, force: true });
await mkdir(courseRoot, { recursive: true });

const downloads = [];
const downloadByUrl = new Map();
function addDownload({ sourceUrl, localPath, kind, title, ownerId }) {
  const absoluteUrl = fullAssetUrl(sourceUrl);
  if (!absoluteUrl) return null;
  if (downloadByUrl.has(absoluteUrl)) return downloadByUrl.get(absoluteUrl).localPath;
  const normalizedPath = localPath.split(path.sep).join("/");
  const entry = {
    sourceUrl: absoluteUrl,
    localPath: normalizedPath,
    kind,
    title,
    ownerId,
    bytes: null,
    contentType: null,
    sha256: null,
  };
  downloads.push(entry);
  downloadByUrl.set(absoluteUrl, entry);
  return normalizedPath;
}

const product = raw.product;
const productCustomizations = sanitize(product.customizations || {});
const coursePosterPath = addDownload({
  sourceUrl: product.posterImage,
  localPath: "assets/images/course-poster.webp",
  kind: "course-poster",
  title: product.title,
  ownerId: product.id,
});

for (const [field, filename] of [
  ["favicon", "favicon.webp"],
  ["heroImage", "hero-image.webp"],
  ["instructorHeadshot", "instructor-headshot.webp"],
  ["logoImage", "logo.webp"],
]) {
  if (productCustomizations[field]) {
    productCustomizations[`${field}LocalPath`] = addDownload({
      sourceUrl: productCustomizations[field],
      localPath: `assets/images/${filename}`,
      kind: "course-customization",
      title: field,
      ownerId: product.id,
    });
    productCustomizations[`${field}SourceUrl`] = fullAssetUrl(productCustomizations[field]);
    delete productCustomizations[field];
  }
}

const normalizedModules = [];
const itemMarkdownFiles = [];
let globalItemNumber = 0;

for (const outlineModule of raw.outline) {
  const category = categoriesById.get(outlineModule.categoryId);
  if (!category) throw new Error(`Missing category ${outlineModule.categoryId}`);
  const moduleSlug = `${pad(outlineModule.order)}-${slugify(outlineModule.title)}`;
  const moduleDir = path.join(courseRoot, "modules", moduleSlug);
  await mkdir(moduleDir, { recursive: true });
  const modulePosterPath = addDownload({
    sourceUrl: category.posterImage,
    localPath: `assets/images/modules/${moduleSlug}.webp`,
    kind: "module-poster",
    title: category.title,
    ownerId: category.id,
  });
  const normalizedModule = {
    id: category.id,
    order: outlineModule.order,
    title: category.title,
    descriptionHtml: category.description || "",
    visibility: category.visibility,
    dripDays: category.dripDays,
    sequenceNo: category.sequenceNo,
    commentPermission: category.commentPermission,
    lockedBy: category.lockedBy,
    lockedByCategory: category.lockedByCategory,
    metadata: category.metadata,
    posterImage: modulePosterPath
      ? { localPath: modulePosterPath, sourceUrl: fullAssetUrl(category.posterImage) }
      : null,
    createdAt: category.createdAt,
    updatedAt: category.updatedAt,
    items: [],
  };
  const moduleLines = [
    `# ${category.title}`,
    "",
    category.description || "",
    "",
    "## Contents",
    "",
  ];

  for (const outlineItem of outlineModule.items) {
    globalItemNumber += 1;
    const record = recordsById.get(outlineItem.itemId);
    const post = record.post;
    const itemType = record.quiz ? "quiz" : post.contentType === "assignment" ? "assignment" : "lesson";
    const itemBase = `${pad(outlineItem.order)}-${slugify(post.title)}`;
    const markdownRelativePath = `modules/${moduleSlug}/${itemBase}.md`;
    const audio = post.audio
      ? {
          id: post.audio.id,
          title: post.audio.title,
          rawSize: Number(post.audio.rawSize) || null,
          length: post.audio.length,
          transcodingStatus: post.audio.transcodingStatus,
          sourceUrl: fullAssetUrl(post.audio.url),
          localPath: addDownload({
            sourceUrl: post.audio.url,
            localPath: `assets/audio/${pad(globalItemNumber)}-${slugify(post.title)}.mp3`,
            kind: "audio",
            title: post.audio.title || post.title,
            ownerId: post.id,
          }),
        }
      : null;
    const video = post.video
      ? {
          ...sanitize(post.video),
          sourceUrl: fullAssetUrl(post.video.url),
          localPath: addDownload({
            sourceUrl: post.video.url,
            localPath: `assets/video/${pad(globalItemNumber)}-${slugify(post.title)}.mp4`,
            kind: "video",
            title: post.video.title || post.title,
            ownerId: post.id,
          }),
        }
      : null;
    const materials = (post.post_materials || []).map((material) => {
      const ext = extensionForMaterial(material);
      const filename = `${pad(material.sequenceNo || 1)}-${slugify(path.basename(material.title || "material", path.extname(material.title || "")))}${ext}`;
      return {
        id: material.id,
        sequenceNo: material.sequenceNo,
        title: material.title,
        type: material.type,
        sourceUrl: fullAssetUrl(material.url),
        localPath: addDownload({
          sourceUrl: material.url,
          localPath: `assets/materials/${pad(globalItemNumber)}-${slugify(post.title)}/${filename}`,
          kind: "material",
          title: material.title,
          ownerId: post.id,
        }),
        createdAt: material.createdAt,
        updatedAt: material.updatedAt,
      };
    });
    const lessonPosterPath = addDownload({
      sourceUrl: post.posterImage,
      localPath: `assets/images/items/${pad(globalItemNumber)}-${slugify(post.title)}.webp`,
      kind: "item-poster",
      title: post.title,
      ownerId: post.id,
    });

    const normalizedItem = {
      id: post.id,
      type: itemType,
      order: outlineItem.order,
      globalOrder: globalItemNumber,
      title: post.title,
      descriptionHtml: post.description || "",
      visibility: post.visibility,
      commentPermission: post.commentPermission,
      commentStatus: post.commentStatus,
      sequenceNo: post.sequenceNo,
      contentType: post.contentType,
      lockedByPost: post.lockedByPost,
      lockedByCategory: post.lockedByCategory,
      certificateTemplateId: post.certificateTemplateId,
      metadata: post.metaData,
      posterImage: lessonPosterPath
        ? { localPath: lessonPosterPath, sourceUrl: fullAssetUrl(post.posterImage) }
        : null,
      audio,
      video,
      materials,
      assetUrls: sanitize(post.asset_urls || []),
      markdownPath: markdownRelativePath,
      createdAt: post.createdAt,
      updatedAt: post.updatedAt,
    };

    const markdown = [
      "---",
      `id: ${yamlString(post.id)}`,
      `type: ${itemType}`,
      `module_id: ${yamlString(category.id)}`,
      `module_order: ${outlineModule.order}`,
      `order: ${outlineItem.order}`,
      `global_order: ${globalItemNumber}`,
      `visibility: ${yamlString(post.visibility)}`,
      `source_updated_at: ${yamlString(post.updatedAt)}`,
      "---",
      "",
      `# ${post.title}`,
      "",
    ];

    if (post.description) markdown.push(post.description, "");

    if (record.quiz) {
      const quiz = record.quiz;
      const questions = [...record.questions]
        .sort((a, b) => a.sequenceNumber - b.sequenceNumber)
        .map((question) => ({
          id: question.id,
          order: question.sequenceNumber,
          type: question.questionType,
          titleHtml: question.title || "",
          explanationHtml: question.explanation || "",
          options: [...(question.options || [])]
            .sort((a, b) => a.sequence - b.sequence)
            .map((option) => ({
              sequence: option.sequence,
              statementHtml: option.statement || "",
              isCorrect: Boolean(option.isCorrect),
            })),
          createdAt: question.createdAt,
          updatedAt: question.updatedAt,
        }));
      normalizedItem.assessment = {
        id: quiz.id,
        title: quiz.title,
        requiredPassingGrade: quiz.requiredPassingGrade,
        passingGrade: quiz.passingGrade,
        passMessageHtml: quiz.passMessage || "",
        failMessageHtml: quiz.failMessage || "",
        createdAt: quiz.createdAt,
        updatedAt: quiz.updatedAt,
        questions,
      };
      markdown.push(
        "## Assessment settings",
        "",
        `- Passing grade required: ${quiz.requiredPassingGrade ? "Yes" : "No"}`,
        `- Passing grade: ${quiz.passingGrade ?? "Not set"}%`,
        "",
        "### Pass message",
        "",
        quiz.passMessage || "",
        "",
        "### Fail message",
        "",
        quiz.failMessage || "",
        "",
        "## Questions and answer key",
        "",
      );
      for (const question of questions) {
        markdown.push(
          `### ${question.order}. ${htmlToPlainText(question.titleHtml)}`,
          "",
          `Type: ${question.type}`,
          "",
        );
        for (const option of question.options) {
          markdown.push(`- [${option.isCorrect ? "x" : " "}] ${htmlToPlainText(option.statementHtml)}`);
        }
        markdown.push("", "**Explanation**", "", question.explanationHtml, "");
      }
    } else {
      if (audio) {
        const rel = path.posix.relative(path.posix.dirname(markdownRelativePath), audio.localPath);
        markdown.push("## Audio", "", `<audio controls src="${rel}"></audio>`, "", `[Download the MP3](${rel})`, "");
      }
      if (video) {
        const rel = path.posix.relative(path.posix.dirname(markdownRelativePath), video.localPath);
        markdown.push("## Video", "", `[Download the MP4](${rel})`, "");
      }
    }

    if (materials.length) {
      markdown.push("## Materials", "");
      for (const material of materials) {
        const rel = path.posix.relative(path.posix.dirname(markdownRelativePath), material.localPath);
        markdown.push(`- [${material.title}](${rel})`);
      }
      markdown.push("");
    }

    await writeFile(path.join(courseRoot, markdownRelativePath), `${markdown.join("\n").trim()}\n`, "utf8");
    normalizedModule.items.push(normalizedItem);
    itemMarkdownFiles.push(markdownRelativePath);
    const itemLabel = itemType[0].toUpperCase() + itemType.slice(1);
    moduleLines.push(`- [${post.title}](${itemBase}.md) — ${itemLabel}`);
  }

  await writeFile(path.join(moduleDir, "README.md"), `${moduleLines.join("\n").trim()}\n`, "utf8");
  normalizedModules.push(normalizedModule);
}

const normalizedCourse = {
  schemaVersion: 1,
  source: {
    platform: raw.source.platform,
    productId: raw.source.productId,
    extractedAt: raw.source.extractedAt,
    extractionMethod: "Authenticated source API export",
  },
  id: product.id,
  title: product.title,
  descriptionHtml: product.description || "",
  commentPrivacy: product.commentPrivacy,
  posterImage: coursePosterPath
    ? { localPath: coursePosterPath, sourceUrl: fullAssetUrl(product.posterImage) }
    : null,
  customizations: productCustomizations,
  customCss: product.customCss,
  customHeader: product.customHeader,
  customFooter: product.customFooter,
  customJs: product.customJs,
  createdAt: product.createdAt,
  updatedAt: product.updatedAt,
  modules: normalizedModules,
};

const counts = {
  modules: normalizedModules.length,
  items: normalizedModules.reduce((sum, module) => sum + module.items.length, 0),
  lessons: normalizedModules.reduce(
    (sum, module) => sum + module.items.filter((item) => item.type === "lesson").length,
    0,
  ),
  assignments: normalizedModules.reduce(
    (sum, module) => sum + module.items.filter((item) => item.type === "assignment").length,
    0,
  ),
  quizzes: normalizedModules.reduce(
    (sum, module) => sum + module.items.filter((item) => item.type === "quiz").length,
    0,
  ),
  questions: normalizedModules.reduce(
    (sum, module) =>
      sum + module.items.reduce((inner, item) => inner + (item.assessment?.questions.length || 0), 0),
    0,
  ),
  answerOptions: normalizedModules.reduce(
    (sum, module) =>
      sum +
      module.items.reduce(
        (inner, item) =>
          inner +
          (item.assessment?.questions.reduce(
            (questionSum, question) => questionSum + question.options.length,
            0,
          ) || 0),
        0,
      ),
    0,
  ),
  audio: downloads.filter((entry) => entry.kind === "audio").length,
  materials: downloads.filter((entry) => entry.kind === "material").length,
};

const readmeLines = [
  `# ${product.title}`,
  "",
  product.description || "",
  "",
  "This directory is a source-faithful, open version of the course originally authored in ConversionPro/HighLevel. It includes the curriculum, assessment settings, complete answer keys, explanations, and original downloadable assets.",
  "",
  "## Inventory",
  "",
  `- ${counts.modules} modules`,
  `- ${counts.items} course items (${counts.lessons} lessons, ${counts.quizzes} quizzes, and ${counts.assignments} assignments)`,
  `- ${counts.questions} quiz questions with ${counts.answerOptions} answer options`,
  `- ${counts.audio} original audio files`,
  `- ${counts.materials} original downloadable materials`,
  "",
  "## Course modules",
  "",
  ...normalizedModules.map(
    (module) => `- [${module.title}](modules/${pad(module.order)}-${slugify(module.title)}/README.md)`,
  ),
  "",
  "## Formats",
  "",
  "- `modules/` contains the human-readable course and explicit quiz answer keys.",
  "- `course.json` is the canonical machine-readable course model, preserving source HTML and assessment metadata.",
  "- `assets/` contains the original media and downloadable materials.",
  "- `download-manifest.json` records source URLs, byte counts, content types, and SHA-256 checksums.",
  "",
  "## Privacy and scope",
  "",
  "The export intentionally excludes learner records, member counts, account user IDs, payment identifiers, offers, notification addresses, and other commerce/account data. The public package contains curriculum and presentation settings only.",
  "",
  "## Validation",
  "",
  "Run from the repository root:",
  "",
  "```bash",
  "node scripts/verify-course.mjs",
  "```",
  "",
  "See [TEST_PLAN.md](TEST_PLAN.md) for the automated and manual fidelity checks.",
  "",
  "## License",
  "",
  "This course is licensed under [CC BY-SA 4.0](../../LICENSE), consistent with the repository license.",
];

const testPlan = `# Course migration test plan

## Automated checks

1. Validate the normalized course schema and unique source IDs.
2. Assert the source inventory: 6 modules, 60 items (30 lessons, 20 quizzes, and 10 assignments), 200 questions, and 799 answer options.
3. Require at least one correct option and a non-empty explanation for every question.
4. Verify all 60 generated lesson/quiz Markdown files exist.
5. Verify 20 audio files and 40 materials exist and match their SHA-256 manifest checksums.
6. Reject public course JSON containing account, learner, payment, offer, or notification fields.
7. Reject any repository asset at or above GitHub's 100 MB per-file limit.
8. Compare normalized course content, module/item order, quiz settings, questions, options, correct-answer flags, and explanations directly against the authenticated source export.

Run the source comparison when a fresh raw export is available:

\`\`\`bash
node scripts/verify-course-source.mjs /path/to/raw-export.json
\`\`\`

## Manual review

1. Compare every module and item title/order against the live HighLevel outline.
2. Review one lesson from each module for rendered headings, lists, links, audio, and materials.
3. Review every quiz's passing grade, pass/fail messages, correct answers, and explanations.
4. Open representative PDFs, images, and MP3s from the repository.
5. Confirm the root course README accurately describes the license, inventory, and privacy exclusions.
`;

await writeFile(path.join(courseRoot, "README.md"), `${readmeLines.join("\n").trim()}\n`, "utf8");
await writeFile(path.join(courseRoot, "TEST_PLAN.md"), testPlan, "utf8");
await writeFile(path.join(courseRoot, "course.json"), `${JSON.stringify(normalizedCourse, null, 2)}\n`, "utf8");
await writeFile(
  path.join(courseRoot, "download-manifest.json"),
  `${JSON.stringify({ schemaVersion: 1, generatedAt: raw.source.extractedAt, files: downloads }, null, 2)}\n`,
  "utf8",
);

console.log(JSON.stringify({ courseRoot, counts, downloads: downloads.length, markdownFiles: itemMarkdownFiles.length }, null, 2));
