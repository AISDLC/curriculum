# AI-IRB Governance Certification™

The official program that certifies AI professionals in governance, risk, and compliance.
Upon completion, participants earn the CGAI™ credential.
The global standard for AI governance education.

This directory is a source-faithful, open version of the course originally authored in ConversionPro/HighLevel. It includes the curriculum, assessment settings, complete answer keys, explanations, and original downloadable assets.

## Inventory

- 6 modules
- 60 course items (30 lessons, 20 quizzes, and 10 assignments)
- 200 quiz questions with 799 answer options
- 20 original audio files
- 40 original downloadable materials

## Course modules

- [Introduction to AI Governance](modules/01-introduction-to-ai-governance/README.md)
- [Foundations of Ethical AI Governance](modules/02-foundations-of-ethical-ai-governance/README.md)
- [FINAL EXAM](modules/03-final-exam/README.md)
- [The What, The Why, The How](modules/04-the-what-the-why-the-how/README.md)
- [Advanced Insights and Next Steps](modules/05-advanced-insights-and-next-steps/README.md)
- [Course Wrap-Up and Resources](modules/06-course-wrap-up-and-resources/README.md)

## Formats

- `modules/` contains the human-readable course and explicit quiz answer keys.
- `course.json` is the canonical machine-readable course model, preserving source HTML and assessment metadata.
- `assets/` contains the original media and downloadable materials.
- `download-manifest.json` records source URLs, byte counts, content types, and SHA-256 checksums.

## Privacy and scope

The export intentionally excludes learner records, member counts, account user IDs, payment identifiers, offers, notification addresses, and other commerce/account data. The public package contains curriculum and presentation settings only.

## Validation

Run from the repository root:

```bash
node scripts/verify-course.mjs
```

See [TEST_PLAN.md](TEST_PLAN.md) for the automated and manual fidelity checks.

## License

This course is licensed under [CC BY-SA 4.0](../../LICENSE), consistent with the repository license.
