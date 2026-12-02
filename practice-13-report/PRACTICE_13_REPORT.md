# Practice Work #13 — Team Workflow, Issue Tracking, Code Review & AI-Agent Safeguards

**Project:** Smart Campus Room Availability Checker
**Repository:** [`Arnurka9/smart_campus_room_availability`](https://github.com/Arnurka9/smart_campus_room_availability)
**Author:** Arnur (`Arnurka9`) — `[FILL IN: Full Name, Student ID]`
**Teammate / Human Reviewer:** Miras Rakhmetolla (`MirasRakhmetollaKBTU`) — `[FILL IN: Student ID]`
**Class Time & Day:** `[FILL IN: Day of week, Class time]`
**AI Tool & Model:** Google Antigravity IDE (`Gemini 4 Neon (High)`)

---

## Executive Summary & Final Workflow Status

All workflow steps (Tasks #01–#09) have been completed end-to-end on the public GitHub repository `Arnurka9/smart_campus_room_availability`:

- **Baseline `main` commit:** `90fa26f646b58ce6853cfdce5e644b29fb4f465a` (`2026-11-11 Update integration.test.tsx`)
- **Issues created, triaged & closed:** [#1](https://github.com/Arnurka9/smart_campus_room_availability/issues/1) (`Closed`) and [#2](https://github.com/Arnurka9/smart_campus_room_availability/issues/2) (`Closed`)
- **Feature branch:** `fix/duration-feedback` (3 commits: `ba9dec9634d382a016734ce13e355dc24509af2f`, `41d393418007d09125d9417411fa46b2083e3156`, and post-review fix `064e9a1b8a8954bfa4946fd7148981e6416b9e01`)
- **Pull Request:** [#3 — Improve 121-minute validation feedback and add regression tests](https://github.com/Arnurka9/smart_campus_room_availability/pull/3) (`fix/duration-feedback` → `main`)
- **Human Code Review:** Independently reviewed and **Approved** by `MirasRakhmetollaKBTU` ([review #6145130528](https://github.com/Arnurka9/smart_campus_room_availability/pull/3#pullrequestreview-6145130528)) with 2 substantive inline comments, author responses, and a verified follow-up commit (`064e9a1`)
- **Automated Verification (post-review & post-merge):** `npx vitest run` **71/71 passed (5 files)**, `npm run typecheck` **0 errors**, `npm run lint` **0 errors**, `npm run build` **passed**
- **Final Merge Gate Status:** **MERGED** into `main` at commit `0c4e08bf6e58d9cffc63ab8b8bc1acb4df0fec53` (`2026-12-02T07:11:33Z`) after human approval and green checks.

---

## Task #01 — Repository Baseline Verification

- **Repository URL:** https://github.com/Arnurka9/smart_campus_room_availability
- **Baseline Commit ID (`main`):** `90fa26f646b58ce6853cfdce5e644b29fb4f465a` (`2026-11-11 Update integration.test.tsx`)
- **README verification:** `README.md` documents prerequisites (Node.js 18+), setup (`npm install`), run (`npm run dev`, `npm run build`, `npm run typecheck`), test (`npx vitest run`), AC1–AC6 / F1–F5 rules, and project structure.
- **`.gitignore` verification (`git check-ignore -v`):**
  ```text
  .gitignore:23:.env          .env
  .gitignore:9:node_modules   node_modules
  .gitignore:10:dist          dist
  .gitignore:12:*.local       *.local
  ```
  Confirmed: secrets (`.env`, `*.local`) and generated/build artifacts (`node_modules`, `dist`, `logs`, `*.log`) are excluded from version control.

![GitHub repository baseline](./screenshots/00-repo-baseline.png)

---

## Task #02 — Create and Triage Issues

Two small, scoped issues were created in GitHub Issues, assigned to `Arnurka9`, labeled `enhancement`, linked via `Related to #1`, and documented with current behavior, expected behavior, reproduction steps, and acceptance criteria. Both issues were automatically closed when PR `#3` merged into `main`.

| Issue ID | Title | Owner | Labels | Linked To | Final Status | URL |
|---|---|---|---|---|---|---|
| **#1** | Improve validation feedback for invalid duration (> 120 minutes) | `Arnurka9` | `enhancement` | Referenced by `#2`, closed by PR `#3` | **Closed** | https://github.com/Arnurka9/smart_campus_room_availability/issues/1 |
| **#2** | Add regression test for 121-minute validation feedback and boundary cases | `Arnurka9` | `enhancement` | `Related to #1`, closed by PR `#3` | **Closed** | https://github.com/Arnurka9/smart_campus_room_availability/issues/2 |

### Issue #1 Summary & Acceptance Criteria
- **Current behavior:** For a 121-minute request (`11:00–13:01`), `validateInterval` returns `Bookings cannot exceed 120 minutes. This interval is 121 minutes.`
- **Expected behavior:** Return a clear, actionable `too-long` message stating the `120 minutes (2 hours)` cap, requested duration, singular/plural excess minutes, and guidance to shorten the interval to 120 minutes or less.
- **Acceptance Criteria:** Preserve AC1–AC6; keep booking decisions and fictional data (`src/data.ts`) unchanged; keep diff small and focused.

### Issue #2 Summary & Acceptance Criteria
- **Current behavior:** Baseline tests (`booking.test.ts` T07 and `utils.test.ts`) check `available === false` and code `too-long`, but do not verify the improved actionable message, singular/plural wording, UI display, or dedicated boundary/immutability checks for the new feedback.
- **Expected behavior:** Add `src/duration-feedback.test.tsx` without editing existing test files, covering `0`, `120`, `121`, `150` minutes, UI `<App />` feedback, overlap, blocked room, touching endpoints, and `ROOMS` fixture immutability.

### Issue Tracking Screenshots

![GitHub Issues list showing #1 and #2](./screenshots/05-issues-list.png)

![GitHub Issue #1 detail](./screenshots/03-issue-1.png)

![GitHub Issue #2 detail](./screenshots/04-issue-2.png)

---

## Task #03 — Branch and Implement

- **Branch created from `main`:** `fix/duration-feedback` (pushed to `origin/fix/duration-feedback`; no direct pushes to `main` for the feature change).
- **Focused changes only:**
  1. `src/utils.ts` (+5 / -2 lines) — updated only the `too-long` validation message inside `validateInterval`:
     ```diff
     -  if (end - start > MAX_BOOKING_MINUTES) {
     +  const duration = end - start;
     +  if (duration > MAX_BOOKING_MINUTES) {
     +    const excess = duration - MAX_BOOKING_MINUTES;
     +    const unit = excess === 1 ? 'minute' : 'minutes';
          issues.push({
            code: 'too-long',
     -      message: `Bookings cannot exceed ${MAX_BOOKING_MINUTES} minutes. This interval is ${end - start} minutes.`,
     +      message: `Maximum booking duration is ${MAX_BOOKING_MINUTES} minutes (2 hours). Your request is ${duration} minutes (${excess} ${unit} over the limit) — please shorten the interval to ${MAX_BOOKING_MINUTES} minutes or less.`,
          });
        }
     ```
  2. `src/duration-feedback.test.tsx` (+105 lines, new file) — added focused regression tests without altering existing test files or `src/data.ts`; tightened the overlap assertion from `.toContain('overlap')` to `.toEqual(['overlap'])` in response to human code review.
- **Commits on `fix/duration-feedback`:**
  - `ba9dec9634d382a016734ce13e355dc24509af2f` — `fix: improve validation feedback for >120-minute requests (Refs #1)`
  - `41d393418007d09125d9417411fa46b2083e3156` — `test: add 121-minute regression and boundary tests (Refs #2)`
  - `064e9a1b8a8954bfa4946fd7148981e6416b9e01` — `test: tighten overlap assertion per PR #3 review (Refs #2)`

---

## Task #04 — Add and Run Tests (Before & After Evidence)

### Recorded Verification Commands & Outputs

#### Baseline (`main` @ `90fa26f646b58ce6853cfdce5e644b29fb4f465a`)
1. **`npx vitest run`** — Exit code `0` (**4 test files passed (4), 62 tests passed (62)**):
   ```text
    RUN  v2.1.9 C:/Users/ARNUR/Desktop/smart_campus_room_availability-main

    ✓ src/utils.test.ts (17 tests) 14ms
    ✓ src/filter.test.ts (11 tests) 10ms
    ✓ src/booking.test.ts (22 tests) 18ms
    ✓ src/integration.test.tsx (12 tests) 603ms

    Test Files  4 passed (4)
         Tests  62 passed (62)
      Duration  6.57s
   ```
2. **`npm run typecheck`** (`tsc --noEmit -p tsconfig.app.json`) — Exit code `0` (0 errors)
3. **`npm run lint`** (`eslint .`) — Exit code `0` (0 errors, 0 warnings)
4. **`npm run build`** (`vite build`) — Exit code `0` (`dist/index.html`, `dist/assets/index-BxUctIXM.css`, `dist/assets/index-yDrQmmpp.js`, built in `7.65s`)

#### After Initial Feature Change (`fix/duration-feedback` @ `41d393418007d09125d9417411fa46b2083e3156`)
1. **`npx vitest run`** — Exit code `0` (**5 test files passed (5), 71 tests passed (71)**, 0 failures)
2. **`npm run typecheck`**, **`npm run lint`**, **`npm run build`** — all passed (exit code `0`)

#### After Review Follow-Up Commit (`fix/duration-feedback` @ `064e9a1b8a8954bfa4946fd7148981e6416b9e01`)
1. **`npx vitest run`** — Exit code `0` (**5 test files passed (5), 71 tests passed (71)**, 0 failures):
   ```text
    RUN  v2.1.9 C:/Users/ARNUR/Desktop/smart_campus_room_availability-main

    ✓ src/utils.test.ts (17 tests) 11ms
    ✓ src/booking.test.ts (22 tests) 12ms
    ✓ src/filter.test.ts (11 tests) 9ms
    ✓ src/duration-feedback.test.tsx (9 tests) 228ms
    ✓ src/integration.test.tsx (12 tests) 494ms

    Test Files  5 passed (5)
         Tests  71 passed (71)
      Duration  7.60s
   ```
2. **`npm run typecheck`** (`tsc --noEmit -p tsconfig.app.json`) — Exit code `0` (0 errors)
3. **`npm run lint`** (`eslint .`) — Exit code `0` (0 errors, 0 warnings)
4. **`npm run build`** (`vite build`) — Exit code `0` (`dist/index.html`, `dist/assets/index-CdtChECa.css`, `dist/assets/index-DEW1GG4M.js`, built in `5.06s`)

### Test Table (Expected vs. Observed Results)

| # | Test Case | Input (`now = 600` / 10:00 AM) | Expected Result | Observed Result | Status |
|---|---|---|---|---|---|
| 1 | Duration 0 minutes | `Arts Center Studio 5`, `660–660` (11:00–11:00) | `available: false`, issues `['invalid-interval']` (no `too-long`) | `available: false`, issues `['invalid-interval']` | PASS |
| 2 | Duration 120 minutes (upper boundary) | `Arts Center Studio 5`, `660–780` (11:00–13:00) | `available: true`, `issues: []` | `available: true`, `issues: []` | PASS |
| 3 | Duration 121 minutes (boundary + 1) | `Arts Center Studio 5`, `660–781` (11:00–13:01) | `available: false`, `code: 'too-long'`, message: `Maximum booking duration is 120 minutes (2 hours). Your request is 121 minutes (1 minute over the limit) — please shorten the interval to 120 minutes or less.` | Exact match returned by both `validateInterval` and `checkAvailability` | PASS |
| 4 | Duration 150 minutes (plural excess) | `validateInterval(660, 810, 600)` | `code: 'too-long'`, message contains `150 minutes (30 minutes over the limit)` | Exact match returned | PASS |
| 5 | UI 121-minute feedback (`<App />`) | Select `Arts Center Studio 5`, Start `11:00`, End `13:01`, click `Check Availability` | Renders `Unavailable` and exact improved 121-minute message | Exact heading and message rendered in DOM and verified in Chrome | PASS |
| 6 | Overlapping booking (AC4 per README) | `Engineering Hall 101` (`Physics Lab` 780–870), request `750–810` | `available: false`, issues `['overlap']`, `conflict.id === 'b2'` | `available: false`, issues `['overlap']` (tightened in `064e9a1`), `conflict.id === 'b2'` | PASS |
| 7 | Blocked room (AC3 per README) | `Science Block 204` (`blocked: true`), request `660–720` | `available: false`, issues `['room-blocked']` | `available: false`, issues `['room-blocked']` | PASS |
| 8 | Adjacent / touching intervals (AC4 per README) | `Engineering Hall 101`: before `660–780` and after `870–930` around `780–870` | Both `available: true`, `issues: []` | Both `available: true`, `issues: []` | PASS |
| 9 | Booking data immutability (AC5) | Snapshot `ROOMS` before/after 6 mixed availability checks | `ROOMS` deep-equals initial snapshot | `ROOMS` unchanged (`toEqual(snapshot)` passed) | PASS |
| 10 | Existing baseline suite | `booking.test.ts` (22), `utils.test.ts` (17), `filter.test.ts` (11), `integration.test.tsx` (12) | All 62 existing tests pass unmodified | 62/62 passed unmodified | PASS |

---

## Task #05 — Open Pull Request & Before/After Screenshots

- **Pull Request:** [#3 — Improve 121-minute validation feedback and add regression tests](https://github.com/Arnurka9/smart_campus_room_availability/pull/3)
- **Direction:** `fix/duration-feedback` → `main`
- **Linked Issues:** `Closes #1`, `Closes #2` (verified in GitHub Development panel; both issues auto-closed upon merge)
- **Review Policy:** Assigned to `Arnurka9` as author; review requested from teammate `MirasRakhmetollaKBTU`; **no self-approval**.

### Before vs. After UI Validation Message (`Arts Center Studio 5`, `11:00–13:01`, `121 min`)

**Before (`main` @ `90fa26f`):**
> `Bookings cannot exceed 120 minutes. This interval is 121 minutes.`

![Before UI screenshot - 121 min validation message](./screenshots/01-before-121min.png)

**After (`fix/duration-feedback` @ `41d3934` / `064e9a1`):**
> `Maximum booking duration is 120 minutes (2 hours). Your request is 121 minutes (1 minute over the limit) — please shorten the interval to 120 minutes or less.`

![After UI screenshot - 121 min validation message](./screenshots/02-after-121min.png)

### Pull Request #3 Screenshots (Conversation, Attached Screenshots, and Diff)

![PR #3 Conversation top](./screenshots/06-pr-conversation-top.png)

![PR #3 Before/After screenshots and commits](./screenshots/07-pr-before-after-commits.png)

![PR #3 Files changed diff](./screenshots/08-pr-files-changed.png)

---

## Task #06 — Human Code Review (Completed by Teammate #2)

- **Human Reviewer Name & ID:** Miras Rakhmetolla — `[FILL IN: Student ID]`
- **GitHub Handle:** [`MirasRakhmetollaKBTU`](https://github.com/MirasRakhmetollaKBTU)
- **Review Date:** `2026-12-02`
- **GitHub Approval URL:** https://github.com/Arnurka9/smart_campus_room_availability/pull/3#pullrequestreview-6145130528

### Reviewer Checklist
- [x] **Behavior / Correctness:** Diff satisfies Issue `#1` and Issue `#2` and preserves AC1–AC6 without altering booking decisions or `src/data.ts`.
- [x] **Security:** No secrets, credentials, unsafe HTML sinks, or excessive permissions.
- [x] **Readability & Maintainability:** Small, focused diff (`+110 / -2`), clear variable names, readable message.
- [x] **Regression Coverage:** 0 / 120 / 121 / 150 min, overlap, blocked room, touching endpoints, UI rendering, and immutability are verified; overlap assertion tightened per review.

### Substantive Review Comments & Author Responses
1. **Reviewer Comment #1 (`src/duration-feedback.test.tsx:40` — `MirasRakhmetollaKBTU`):**
   > *"Could we also add a 122-minute boundary test (excess === 2) right next to 121 minutes, to verify the smallest plural case ("2 minutes over the limit")?"*
   - **Author Response (`Arnurka9`):**
     > *"Good catch! To keep PR #3 minimal and tightly scoped to Issues #1 and #2, let's merge this first and add the 122-minute boundary check in a follow-up PR."*
2. **Reviewer Comment #2 (`src/duration-feedback.test.tsx:71` — `MirasRakhmetollaKBTU`):**
   > *"In the overlap regression test, .toContain('overlap') would still pass if an unexpected extra validation issue appeared. Should we tighten this to .toEqual(['overlap']) to match the other tests?"*
   - **Author Response & Branch Update (`Arnurka9`):**
     > Tightened `expect(result.issues.map((i) => i.code)).toContain('overlap')` to `.toEqual(['overlap'])` in commit [`064e9a1`](https://github.com/Arnurka9/smart_campus_room_availability/commit/064e9a1b8a8954bfa4946fd7148981e6416b9e01) and reran all 4 verification commands (`vitest`: 71/71 passed, `typecheck`: 0 errors, `lint`: 0 errors, `build`: passed).

### Final Human Review Decision
- **Decision:** **APPROVED** (`pullrequestreview-6145130528`, submitted `2026-12-02T05:13:07Z`)
- **Justification:**
  > *"Verified the follow-up commit 064e9a1 tightening the overlap assertion. Diff is focused, booking logic and fixtures are unchanged, AC1–AC6 preserved, and all 71 tests pass. Approved."*

### Human Code Review & Approval Screenshots

![PR #3 Review comment on line 40 and author response](./screenshots/09-pr-review-line40.jpg)

![PR #3 Review comment on line 71, follow-up commit 064e9a1, and approval](./screenshots/10-pr-review-approval.png)

---

## Task #07 — Simulated Multi-Agent AI Review (Read-Only) & Independent Verification

A read-only AI reviewer (`research` subagent in a read-only sandbox with no write tools) reviewed `git diff main...fix/duration-feedback` across three explicit perspectives (**Security**, **Performance**, and **Tests**). Every claim was then **independently verified** against the actual source files, line numbers, and recorded command outputs before classification.

| ID | Perspective | Severity | AI-Cited Evidence | AI Finding Summary | Independent Verification | Classification |
|---|---|---|---|---|---|---|
| **SEC-1** | Security | Low | `src/utils.ts:52-69`, `src/utils.ts:16-21` | `validateInterval` does not guard `Number.isFinite(duration)` or skip `too-long` when `start < 0 \|\| end > 1440`; `timeToMinutes` uses `parseInt` without range bounds. | Verified in `src/utils.ts:16-21,52-68`. Pre-existing behavior (not introduced by PR #3); UI `<input type="time">` and `parseTimeField` mitigate browser inputs, though finite/range hardening is valid future work. | **Confirmed** |
| **SEC-2** | Security | Info | `src/components/AvailabilityResult.tsx:75`, `src/utils.ts:61-69` | `issue.message` renders via plain React JSX `<span>{issue.message}</span>` (no `dangerouslySetInnerHTML`); diff interpolates only numbers and static literals, with zero secrets or network calls. | Verified at `src/components/AvailabilityResult.tsx:75` and in `git diff main...fix/duration-feedback`. Zero security risk introduced. | **Confirmed** |
| **SEC-3** | Security | Low | `src/data.ts:3`, `src/types.ts:17`, `src/utils.ts:75` | `ROOMS` and `Room.bookings` are mutable array types (`Room[]`, `Booking[]`), so immutability is checked at test runtime rather than enforced via `readonly` at compile time. | Verified at `src/data.ts:3`, `src/types.ts:17`, and `src/utils.ts:75`. Pre-existing typing choice; intentionally kept out of PR #3 to avoid editing `src/data.ts` and `src/types.ts`. | **Confirmed** |
| **PERF-1** | Performance | Low | `src/App.tsx:118-123`, `src/utils.ts:61`, `src/hooks/useAvailabilitySession.ts:40-41` | `endMin - startMin` is computed in `App.tsx:121` separately from `validateInterval`, and `parseTimeField` runs on every render. | Verified in `App.tsx:121` and `useAvailabilitySession.ts:40-41`. Already documented in `README.md:82` as a known limitation; O(1), no regression from PR #3. | **Confirmed** |
| **PERF-2** | Performance | Low | `src/duration-feedback.test.tsx:49-63,94` | Mounting full `<App />` in jsdom and cloning `ROOMS` with `JSON.parse(JSON.stringify(...))` adds minor test overhead if expanded linearly. | Verified in `src/duration-feedback.test.tsx:49-63,94`. Measured total runtime for all 9 tests in this file is only `228–238ms` (`npx vitest run` log); acceptable for 1 UI smoke test. | **Confirmed** |
| **PERF-3** | Performance | Info | `src/utils.ts:61-69` | Caching `const duration = end - start` removes the duplicate `end - start` subtraction from `main`; error formatting is O(1) on the error path only. | Verified in `git diff main...fix/duration-feedback`. Zero runtime or re-render regression. | **Confirmed** |
| **TEST-1** | Tests | Medium | `src/duration-feedback.test.tsx:8-10,52` | Non-null assertions (`ROOMS.find(...)!`) would fail opaquely if room IDs changed. | Verified at `src/duration-feedback.test.tsx:8-10`. Matches existing style in `src/integration.test.tsx:98,109,120,125`; `src/data.ts` rooms are fixed per `AGENTS.md`, tracked as future cleanup. | **Confirmed** |
| **TEST-2** | Tests | Medium | `src/duration-feedback.test.tsx:12-48`, `src/booking.test.ts:140-146` | Missing `122`-minute (`excess === 2`) boundary check, reversed interval check in the new file, and multi-issue message assertion alongside `past-start`/`overlap`. | Verified: `122` min and multi-issue message text are genuinely untested (`confirmed`), also noted in human review for follow-up; reversed interval is already covered in `src/booking.test.ts:40-42` (T04) and `src/utils.test.ts:26-29`. | **Confirmed** *(partially redundant on reversed interval)* |
| **TEST-3a** | Tests | Low | `src/duration-feedback.test.tsx:71`, `src/components/AvailabilityResult.tsx:68-78` | Overlap test used `.toContain('overlap')` instead of strict `.toEqual(['overlap'])`; `AvailabilityResult` has no `aria-live` / `role="status"` attribute. | Verified via file inspection and `Select-String` on `src/components/AvailabilityResult.tsx` (0 `aria-live`/`role=` matches). **Overlap assertion subsequently fixed in commit `064e9a1` during human review.** | **Confirmed** *(overlap assertion resolved in `064e9a1`)* |
| **TEST-3b** | Tests | Low | `src/components/AvailabilityResult.tsx:68-78` | AI claimed the new `too-long` message may cause ergonomics issues on small mobile screens. | No mobile viewport screenshot or responsive automated check was executed in PR #3 (as also noted in `README.md:85`). | **Unverified** |
| **TEST-3c** | Tests | Info | `src/utils.ts:67` | AI claimed the new 121-minute validation message is **"163 characters long"**. | Independently measured in PowerShell (`$msg.Length`): actual length is **158 characters**, not 163. | **Unsupported** |

> [!NOTE]
> Independent verification caught an actual AI inaccuracy (`TEST-3c`: claimed 163 characters vs. measured 158 characters) and separated pre-existing codebase notes (`SEC-1`, `SEC-3`, `PERF-1`) from PR-specific findings, confirming why AI claims must never be accepted blindly.

---

## Task #08 — Bounded Background-Agent Task Specification (for Issue #2)

Below is the complete, bounded task specification for delegating **Issue #2** (`Add regression test for 121-minute validation feedback and boundary cases`) safely to an asynchronous background coding agent.

### 1. Objective & Linked Issue
- **Issue:** `#2` — Add a focused regression test suite verifying duration boundaries (`0`, `120`, `121`, `>121` minutes), exact validation message text, UI display, overlap, blocked room, adjacent/touching intervals, and `ROOMS` fixture immutability.
- **Data:** Use **fictional local test data only** (`src/data.ts` and pure in-memory fixtures).

### 2. Allowed Scope (Files & Commands)
- **Read-only inspection allowed:** `src/**`, `package.json`, `tsconfig*.json`, `vite.config.ts`, `eslint.config.js`, `AGENTS.md`, `README.md`.
- **Write access strictly limited to:**
  - Create/edit **only** `src/duration-feedback.test.tsx` (new focused regression test file).
  - Existing test files (`src/booking.test.ts`, `src/utils.test.ts`, `src/filter.test.ts`, `src/integration.test.tsx`), `src/data.ts`, `package.json`, `package-lock.json`, and CI/config files are **read-only / forbidden to edit**.
- **Allowed local commands:**
  - `git status`, `git diff`, `git checkout -b <feature-branch>`, `git add src/duration-feedback.test.tsx`, `git commit`
  - `npx vitest run`
  - `npm run typecheck`
  - `npm run lint`
  - `npm run build`

### 3. Runtime & Sandbox Boundaries
- **Execution environment:** Ephemeral isolated container/sandbox cloned from the repository.
- **Network access:** **Disabled** during code execution and tests (dependencies pre-installed in image).
- **Resource limits:** Max wall-clock runtime **10 minutes**, non-root OS user, memory cap **2 GB**, no host filesystem mounts outside workspace.
- **Git token scope:** Scoped strictly to creating/pushing a non-default feature branch (e.g., `test/duration-121-regression`) and opening a draft/non-merged Pull Request.

### 4. Explicit Prohibitions
- **No secrets:** Must never read `.env`, inspect environment credentials, or commit tokens/keys.
- **No production access or deployment:** Must never deploy, publish packages, call external APIs, or access production infrastructure.
- **No direct `main` commits or merges:** Must never push to `main`, force-push, self-approve, or merge any Pull Request.
- **No dependency modifications:** Must never run `npm install <pkg>`, `npm update`, or alter `package.json` / `package-lock.json`.
- **No silent test weakening:** Must never relax assertions or modify existing test expectations to make failing tests pass.

### 5. Required Output Artifacts
1. Isolated feature branch (e.g., `test/duration-121-regression`) branched cleanly from `main` (or `fix/duration-feedback`).
2. Minimal, inspectable `git diff` touching only `src/duration-feedback.test.tsx`.
3. Full verbatim stdout/stderr logs and exit codes for `npx vitest run`, `npm run typecheck`, `npm run lint`, and `npm run build`.
4. Reviewable Pull Request description referencing `Closes #2` (and `Related to #1`), listing test cases, risks, and rollback steps.

### 6. Human Approval Gate & Rollback Plan
- **Human Approval Gate:**
  1. Human reviewer inspects the PR diff, confirms no forbidden files were touched, and verifies all 4 checks passed with recorded logs.
  2. Human reviewer leaves review feedback and explicitly clicks **Approve** (branch protection requires ≥ 1 human approval and passing checks before merge).
- **Rollback Steps (if any regression or unwanted behavior appears after merge):**
  1. **Via GitHub UI:** Click **Revert** on the merged Pull Request to open an automated revert PR into `main`, then verify `npx vitest run && npm run typecheck && npm run lint && npm run build`.
  2. **Via Git CLI:**
     ```bash
     git checkout main && git pull origin main
     git revert -m 1 0c4e08bf6e58d9cffc63ab8b8bc1acb4df0fec53
     git push origin main
     ```

---

## Task #09 — Review Decision Checklist & Safe Merge Completion

### Review Decision Checklist
- [x] Issue is clear and linked to the PR (`#1` and `#2` linked via `Closes #1`, `Closes #2` in PR `#3`).
- [x] Diff is focused; no secrets or unrelated changes (`src/utils.ts` +5/-2, `src/duration-feedback.test.tsx` +105).
- [x] Required tests pass and evidence is visible (`71/71` tests, `typecheck`, `lint`, `build` re-verified after review commit `064e9a1`).
- [x] Reviewer questions are answered and review feedback addressed (`064e9a1` tightened `.toEqual(['overlap'])`).
- [x] Human reviewer approves before merge (`MirasRakhmetollaKBTU` approved PR `#3` prior to merge).

### Final Merge Gate Record
- **Decision:** **MERGED** (all review gates satisfied)
- **Follow-up Commit Addressing Review:** [`064e9a1b8a8954bfa4946fd7148981e6416b9e01`](https://github.com/Arnurka9/smart_campus_room_availability/commit/064e9a1b8a8954bfa4946fd7148981e6416b9e01) — `test: tighten overlap assertion per PR #3 review (Refs #2)`
- **Final Merge Commit SHA on `main`:** [`0c4e08bf6e58d9cffc63ab8b8bc1acb4df0fec53`](https://github.com/Arnurka9/smart_campus_room_availability/commit/0c4e08bf6e58d9cffc63ab8b8bc1acb4df0fec53) (`2026-12-02T07:11:33Z`)
- **PR #3 Final Status:** **MERGED**
- **Issue #1 & Issue #2 Final Status:** **CLOSED** (automatically closed by PR `#3`)
- **Final `main` commit history (`git log --oneline -n 6`):**
  ```text
  0c4e08b Merge pull request #3 from Arnurka9/fix/duration-feedback
  064e9a1 test: tighten overlap assertion per PR #3 review (Refs #2)
  41d3934 test: add 121-minute regression and boundary tests (Refs #2)
  ba9dec9 fix: improve validation feedback for >120-minute requests (Refs #1)
  90fa26f Update integration.test.tsx
  decd20c Update EmptyState.tsx
  ```

![PR #3 Merged into main and Issues #1 and #2 closed](./screenshots/11-pr-merged.png)

---

## Evidence Matrix

| Issue ID | Branch | Commit ID(s) | Pull Request | Reviewer | Test Result | Merge Status |
|---|---|---|---|---|---|---|
| [#1](https://github.com/Arnurka9/smart_campus_room_availability/issues/1) (`Closed`) | `fix/duration-feedback` | `ba9dec9634d382a016734ce13e355dc24509af2f` | [#3](https://github.com/Arnurka9/smart_campus_room_availability/pull/3) | `MirasRakhmetollaKBTU` (`Approved`) | `vitest`: 71/71 pass; `typecheck`: pass; `lint`: pass; `build`: pass | **MERGED** (`0c4e08bf`) |
| [#2](https://github.com/Arnurka9/smart_campus_room_availability/issues/2) (`Closed`) | `fix/duration-feedback` | `41d393418007d09125d9417411fa46b2083e3156`, `064e9a1b8a8954bfa4946fd7148981e6416b9e01` | [#3](https://github.com/Arnurka9/smart_campus_room_availability/pull/3) | `MirasRakhmetollaKBTU` (`Approved`) | `vitest`: 71/71 pass (+9 new tests in `duration-feedback.test.tsx`); `typecheck`/`lint`/`build`: pass | **MERGED** (`0c4e08bf`) |

---

## Short Reflection: What Collaboration & Gates Prevented or Improved

1. **Traceability before code (`Issues -> Branch -> Commits -> PR`):** Defining acceptance criteria in Issues `#1` and `#2` before touching code kept the production diff to `+5 / -2` lines in `src/utils.ts` and prevented scope creep into booking logic or `src/data.ts`.
2. **Human code review directly improved test quality:** Independent review by `MirasRakhmetollaKBTU` spotted that `.toContain('overlap')` could hide unexpected extra validation issues, leading to follow-up commit `064e9a1` tightening the assertion to `.toEqual(['overlap'])` and re-running all checks before merge.
3. **Visual & automated verification caught real context details:** Capturing the initial "before" UI screenshot on `Engineering Hall 101` (`11:00–13:01`) immediately revealed a simultaneous `Physics Lab` overlap; switching the visual demo to `Arts Center Studio 5` isolated the 121-minute validation rule cleanly while the regression suite still explicitly tested overlap, blocked room, touching endpoints, and fixture immutability.
4. **Never trusting AI claims without independent verification:** Running a read-only multi-agent AI review surfaced useful test-hardening ideas, while independent verification caught a concrete AI hallucination (`TEST-3c`: AI claimed 163 characters vs. measured 158 characters) and flagged unverified mobile claims.
5. **Enforcing the human merge gate:** Holding PR `#3` open without self-approval until `MirasRakhmetollaKBTU` verified commit `064e9a1` and submitted an official `Approve` review prevented unreviewed code from landing on `main`.
