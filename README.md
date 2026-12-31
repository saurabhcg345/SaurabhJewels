# Saurabh Jewels V1.0

A fictional Ravet, Pune showroom. All images are synthetic, all staff, prices, specifications, testimonials, collections and stock illustrative. No payments, mail service, order confirmation or appointment backend.

## Local preview

From D:\work\SaurabhJewels run `python -m http.server 8080 --bind 127.0.0.1` and visit http://127.0.0.1:8080/. Use HTTP because browsers restrict JSON loading from local files. No runtime installation, API keys or build step.

## Architecture

Fourteen document routes use shared CSS and deferred plain JavaScript. Home and about introduce the concept. Collections and six category pages use catalogue.js. The studio, finder, estimator, gallery and appointment each have a dedicated HTML entry. JavaScript is required for rendering. Pricing.js supplies monetary logic. Basket.js manages shared dialogs, favourite and basket operations and the gallery. Main.js restores browser state and loads JSON. Names on disk are lowercase.

The nine JSON datasets contain 120 designs across six categories, 360 compatible example variants, 15 stone concepts, 12 named collections, 12 bridal packages, 15 gifts, 24 gallery items, six staff and twelve testimonial samples. Variants and collections are reference data. Configurations use the compatible choices in each design directly. Package item values, total, discount and savings are computed at runtime.

Choose a piece, alloy and purity combination, stone, shape, finish and size. Where supported, add an inscription. Save, compare or transfer to the estimator or enquiry. The SVG is a schematic. The guide uses measured dimensions in metric or imperial units. Ask a professional about fit and authenticity.

The finder applies budget, category and metal first, then ranks the best nine by a 40-point base and 10 per matching preference. Equal scores preserve catalogue order. See CALCULATION_RULES.md for pricing assumptions.

Browser storage under sj.* persists saved designs including engraving text, basket, favourites, comparison and reference assumptions. Avoid sensitive inscriptions. Consultation contact fields stay in memory until you open the mail app. Demo address uses .invalid. Clear site data to remove saved selections. Concurrent edits use the last write. Scenarios are temporary snapshots. Print through the browser for PDF.

## QA

Python, Node and installed Chrome or Edge are used by the consolidated suite. From the root install test-only tooling with `python -m pip install playwright --target .qa` and `npm.cmd install --prefix .qa --no-audit --no-fund --ignore-scripts axe-core`. Run `python tests/test_website.py`. The runner uses an ephemeral loopback port and checks available browsers. See AUDIT.md.

## Publication

Pending explicit approval. For GitHub Pages use the 14 HTML documents and assets directory at the publishing root. Exclude .qa, .sources and local logs. Relative URLs support /SaurabhJewels/. Review AI scenes, licensing, typography, real business details, price policy, accessibility and enquiry delivery before any public release. No active commerce or real-world stock integration.
