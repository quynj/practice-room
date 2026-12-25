# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Students who organize course question banks in a browser and use them for regular practice or mock exams.

## Product Purpose

Provide a browser-based place to manage course question banks, practice questions, and review progress.

## Positioning

A static question-bank catalog and user-imported JSON work together with in-browser practice and progress, without a server dependency.

## Operating Context

Users browse and filter banks, import question and answer JSON, practice by question type, and optionally take timed or untimed exams. Practice progress and exam drafts are held in the current browser.

## Capabilities and Constraints

- Preserve existing bank formats and practice, exam, import, and review behavior.
- Do not add a server, synchronization, or persistence behavior beyond the existing local browser storage.
- Imported code is displayed, never executed. Imported answers are not assumed to be authoritative standard answers.
- The app does not upload imported content or submit answers to external platforms.

## Brand Commitments

Keep the existing product name, 题间 / 个人刷题室.

## Evidence on Hand

- Static question-bank catalog and JSON files: `public/question-banks/`.
- User-facing behavior and privacy constraints: `README.md` and `docs/SDD.md`.
- Automated behavior coverage: `tests/`.

## Product Principles

- Keep practice data under the user's control in the current browser.
- Make it easy to organize and resume study across question banks.
- Distinguish imported answer data from authoritative grading.
- Keep practice and exam workflows distinct and predictable.
