# V1.0 audit · 31 December 2026

## Scope

The single Python suite runs one integrity group and ten groups per available browser. The launch checks for Firefox and WebKit are separate from those groups. A matrix pass means the 14 documents loaded at a nested project path, links resolved to expected project documents, and no page-level horizontal overflow was detected at 320, 375, 425, 768, 1024, 1440 or 1920 CSS pixels. Width checks use an 880px viewport height. One axe-core 4.14.1 scan per page runs at the last width. This is neither full WCAG conformance testing nor a screen reader, real-device or print review.

The interaction groups cover numeric boundaries, a manually reconciled price, estimator transfers, search and filter changes, sorting and paging, comparison cap, configuration validation and persistence, sizing, package maths, stock aggregation, cross-tab updates, damaged storage, ranking constraints, gallery keyboard and simulated swipe handlers, and a draft with encoded input. The console/network group checks observed browser errors and off-project requests on the main test tab. Individual input combinations are assertions within groups.

## Corrections during QA

- Fixed the basket accessible name to include the visible count, catalogue heading hierarchy and duplicate category alt text.
- Corrected pattern escaping for name and Indian mobile validation, prevented a blank comparison entry, and filtered unrecognised saved configuration properties.
- Updated test context creation, loopback HTTP connection handling and navigation timeouts. Changed missing-browser logging to avoid Windows console character conversion failures.
- Used integer multiplication before division for large purity calculations. Confirmed the worked estimate in CALCULATION_RULES.md and exchange value against independent expected paise.

## Performance and security

The 265 WebP files occupy 6,330,034 bytes including a 264,980-byte hero. Gallery and product images use native lazy loading. Shared scripts load product JSON even outside catalogue pages. The full asset directory is about 6.6 MB. No Lighthouse score or performance guarantee. No remote runtime scripts or payment APIs. Limited credential-pattern checks and a runtime request review do not constitute a security audit. Appointment fields are not written by the app to storage. The user's email application controls draft retention. Long basket summaries can exceed mail client URL limits.

## Limitations

The checks sample interactions, not every permutation of the 360 variants, rates, screen widths or assistive technologies. Keyboard checks are partial. Swipe logic is exercised with synthetic coordinates. No live delivery, physical jewellery, legal compliance, pricing accuracy in the market, or publication rights are verified. Synthetic jewellery details are interpretive. Review against product records before any use outside the demo.

## Final consolidated run

Exit code 0. 21 groups passed, 0 failed. Chrome 159.0.8154.113 and Microsoft Edge 159.0.4402.78 passed ten browser groups each plus one shared integrity pass. Firefox and WebKit were skipped because their Playwright executables were absent. All 98 page-width combinations passed per browser (196 observations total). The 28 automated scans reported no violations. Local preview returned HTTP 200 on port 65350. Static subdirectory checks passed. Release remains pending human review.
