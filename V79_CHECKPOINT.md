# V79 candidate — not deployed

Base: main be31178 (daily species update, newer than the V78 release).

Changes: correct attacking-type card corner colors; enlarge Shadow art 12%; compact form labels while retaining full accessible names; fixed Moveset/Elite switches using existing switch controls; short ranking notices; ordinary-deck form picker using 198 non-Shadow released alternate forms from the existing reviewed roster.

Picker: first species tap opens without selecting. Each option toggles its selection and immediately closes. Reopen to add/remove another. A second tap on the original species toggles the original. Outside/Escape dismisses unchanged. The picker does not move the deck. Existing include/exclude and filter scope selection remain supported. Selected mode includes species with selected alternate forms. NONE clears their alternatives too.

Search count remains 1–30. Form selection does not require moves. Native form identification retains existing documented overmatching. No new exact-form promises. The form catalog is saved and finite; new forms need the existing review process, not invention. All original application artwork/backgrounds/updater behavior retained.

Verified locally: 28 Python tests; existing ranking/data/compiler/preservation checks; 24 slider scenarios and ranking Count adapter; all 198 form records match the prior reviewed roster; actual selection handlers exercised for multi-selection, deselection, exclusion and scope. Exact reviewed-edit reversal still checks unchanged baseline application bytes. Existing browser tests adapted only for approved switch semantics and opening the Charizard picker.

Pending: full Chromium regression suite, new 320/390/844/1280 viewport tests, live sprite decoding and visual screenshot review. Physical iPhone verification pending. No browser pass claimed.

Execution blockers: Playwright browser download HTTP403; system /usr/bin/chromium points to missing /usr/lib/chromium/chromium. Git push lacks credentials; connector branch creation HTTP403 Resource not accessible by integration. No remote candidate branch, commit or deployment created by this session.

Manual validation: create v79-testing from main, upload v79-candidate.zip unchanged at root; add validate-v79.yml under .github/workflows/. This read-only workflow extracts the candidate in its runner, validates it, and cannot deploy. Do not merge the ZIP branch. After successful browser review, prepare actual release files on a separate release branch. Existing main/live site remain untouched.

## Follow-up after run 46235294587
The original candidate passed the full GitHub Actions suite and sprite checks (job 141259861121). Screenshot inspection found vertical clipping of the Moveset/Elite switches despite that pass. The revised candidate sets explicit horizontal switch rows at 24px height, adds full label/track containment assertions at all four viewport widths, and captures open-picker screenshots. This small layout correction still requires a fresh browser run. Nothing deployed.

## Follow-up after run 46306398151
Data, updater, preservation, sliders and all 197 alternate-form sprite assets passed. Browser run stopped at ranking-real-browser horizontal-overflow assertion immediately after setViewportSize, before Top Attackers switches were opened. Production deck resize uses requestAnimationFrame. Test now waits three frames for resize/layout/paint, preserves the identical one-pixel overflow threshold, and captures screenshot and offending-element geometry before asserting. No application changes in this revision. Browser rerun remains required; live site unchanged.
