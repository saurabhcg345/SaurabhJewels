# Recovery log
Static project scaffolded. Local QA dependencies in .qa. ImageGen sources being prepared.

14 pages, nine data files, shared scripts and styling written. 14 ImageGen sources exported to 265 WebPs, see IMAGE_CREDITS.md. Browser validation in progress.

## Recovery checkpoint after fixes

Page scripts, pricing, exchange, enquiry, responsive styles and automated QA are integrated. Chrome completed the expanded test groups. Documentation includes calculation examples, source links, generation provenance and test methodology. Reuse existing assets. The 14 original PNGs remain outside the deployable site in the Codex image archive. Working files under .sources and local test dependencies under .qa are excluded from publication. To resume, inspect AUDIT.md and run python tests/test_website.py before editing.

Visual spot checks covered desktop and 375px homepage captures. Outstanding human checks include image-to-specification review, accessible interaction and print review, and explicit publication approval. No commit, push or deployment.

## Final consolidated run

Exit code 0. 21 groups passed, 0 failed. Chrome 159.0.8154.113 and Microsoft Edge 159.0.4402.78 passed ten browser groups each plus one shared integrity pass. Firefox and WebKit were skipped because their Playwright executables were absent. All 98 page-width combinations passed per browser (196 observations total). The 28 automated scans reported no violations. Local preview returned HTTP 200 on port 65350. Static subdirectory checks passed. Release remains pending human review.
