# Course migration test plan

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

```bash
node scripts/verify-course-source.mjs /path/to/raw-export.json
```

## Manual review

1. Compare every module and item title/order against the live HighLevel outline.
2. Review one lesson from each module for rendered headings, lists, links, audio, and materials.
3. Review every quiz's passing grade, pass/fail messages, correct answers, and explanations.
4. Open representative PDFs, images, and MP3s from the repository.
5. Confirm the root course README accurately describes the license, inventory, and privacy exclusions.
