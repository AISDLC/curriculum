#!/usr/bin/env node

import { readFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const rawPath = process.argv[2];
if (!rawPath) {
  throw new Error("Usage: node scripts/verify-course-source.mjs <raw-export.json>");
}

const repoRoot = path.resolve(import.meta.dirname, "..");
const courseRoot = path.join(repoRoot, "courses", "ai-irb-governance-certification");
const raw = JSON.parse(await readFile(path.resolve(rawPath), "utf8"));
const course = JSON.parse(await readFile(path.join(courseRoot, "course.json"), "utf8"));
const failures = [];

function assertEqual(actual, expected, label) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) failures.push(label);
}

assertEqual(course.id, raw.product.id, "course ID");
assertEqual(course.title, raw.product.title, "course title");
assertEqual(course.descriptionHtml, raw.product.description || "", "course description");
assertEqual(course.commentPrivacy, raw.product.commentPrivacy, "course comment privacy");
assertEqual(course.modules.length, raw.outline.length, "module count");

const rawCategories = new Map(raw.categories.map((category) => [category.id, category]));
const publicItems = new Map(course.modules.flatMap((module) => module.items).map((item) => [item.id, item]));

for (const [moduleIndex, sourceModule] of raw.outline.entries()) {
  const sourceCategory = rawCategories.get(sourceModule.categoryId);
  const publicModule = course.modules[moduleIndex];
  assertEqual(publicModule.id, sourceCategory.id, `module ${moduleIndex + 1} ID`);
  assertEqual(publicModule.title, sourceCategory.title, `module ${moduleIndex + 1} title`);
  assertEqual(
    publicModule.descriptionHtml,
    sourceCategory.description || "",
    `module ${sourceCategory.id} description`,
  );
  assertEqual(publicModule.visibility, sourceCategory.visibility, `module ${sourceCategory.id} visibility`);
  assertEqual(publicModule.dripDays, sourceCategory.dripDays, `module ${sourceCategory.id} drip days`);
  assertEqual(
    publicModule.items.map((item) => item.id),
    sourceModule.items.map((item) => item.itemId),
    `module ${sourceCategory.id} item order`,
  );
}

for (const sourceRecord of raw.records) {
  const sourcePost = sourceRecord.post;
  const publicItem = publicItems.get(sourcePost.id);
  if (!publicItem) {
    failures.push(`missing public item ${sourcePost.id}`);
    continue;
  }
  const expectedType = sourceRecord.quiz
    ? "quiz"
    : sourcePost.contentType === "assignment"
      ? "assignment"
      : "lesson";
  assertEqual(publicItem.type, expectedType, `${sourcePost.id} normalized type`);
  for (const [publicKey, sourceKey = publicKey] of [
    ["title"],
    ["descriptionHtml", "description"],
    ["visibility"],
    ["commentPermission"],
    ["commentStatus"],
    ["sequenceNo"],
    ["contentType"],
    ["lockedByPost"],
    ["lockedByCategory"],
    ["certificateTemplateId"],
    ["metadata", "metaData"],
    ["createdAt"],
    ["updatedAt"],
  ]) {
    const expected = publicKey === "descriptionHtml" ? sourcePost[sourceKey] || "" : sourcePost[sourceKey] ?? null;
    assertEqual(publicItem[publicKey], expected, `${sourcePost.id} ${publicKey}`);
  }
  assertEqual(
    publicItem.materials.map((material) => ({
      id: material.id,
      sequenceNo: material.sequenceNo,
      title: material.title,
      type: material.type,
      sourceUrl: material.sourceUrl,
    })),
    (sourcePost.post_materials || []).map((material) => ({
      id: material.id,
      sequenceNo: material.sequenceNo,
      title: material.title,
      type: material.type,
      sourceUrl: `https://cdn.courses.apisystem.tech${material.url}`,
    })),
    `${sourcePost.id} materials`,
  );

  if (sourceRecord.quiz) {
    const assessment = publicItem.assessment;
    for (const [publicKey, sourceKey = publicKey] of [
      ["id"],
      ["title"],
      ["requiredPassingGrade"],
      ["passingGrade"],
      ["passMessageHtml", "passMessage"],
      ["failMessageHtml", "failMessage"],
      ["createdAt"],
      ["updatedAt"],
    ]) {
      assertEqual(
        assessment[publicKey],
        sourceRecord.quiz[sourceKey] ?? null,
        `${sourcePost.id} assessment ${publicKey}`,
      );
    }
    const normalizedSourceQuestions = [...sourceRecord.questions]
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
    assertEqual(assessment.questions, normalizedSourceQuestions, `${sourcePost.id} questions and answers`);
  } else {
    assertEqual(publicItem.assessment, undefined, `${sourcePost.id} unexpected assessment`);
  }
}

if (failures.length) {
  console.error(`Source comparison failed with ${failures.length} mismatch(es):`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log(
  JSON.stringify(
    {
      modulesCompared: raw.outline.length,
      itemsCompared: raw.records.length,
      quizzesCompared: raw.records.filter((record) => record.quiz).length,
      questionsCompared: raw.records.reduce((sum, record) => sum + record.questions.length, 0),
      status: "PASS",
    },
    null,
    2,
  ),
);
