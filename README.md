# EKA Advisor V17 — source handover
Snapshot: 28 December 2026. Source revision: 4553f98cb9266ff7d1b02a34df26217f64447a88.

## Quick start
- Open EKA_Advisor_V17_Standalone.html in a desktop browser for the self-contained, mobile-first demo. All frontend code and images are embedded.
- To edit the application, extract this ZIP. The original multi-file frontend is in frontend/. From the ZIP's extracted root run:
  python3 -m http.server 8000 --directory frontend
  Then open http://localhost:8000/ in your browser. A local server is recommended for microphone permissions.
- Voice recognition and speech synthesis depend on browser/device support, microphone permission, and potentially internet access. Text remains available.
- The standalone/local version provides simulated customer/advisor workflows. The live request queue is not connected offline.

## Files
- frontend/index.html, style.css, app.js, cases.js, month.js, and PNG assets.
- demo-portfolio.json: fictional customer data, not live customer records.
- worker/handler.js: hosted backend queue and MCP tool routing; worker/index.js is the assembled worker.
- scripts/: worker assembly, deployment build and validation; test*.cjs and test_worker.mjs: regression tests.
- EKA_Advisor_V17_Standalone.html: portable one-file demo generated from the same frontend snapshot.
- .openai/hosting.example.json: illustrative configuration; no active deployment ID, account credential, API keys or secrets included.

## Hosted backend
The original live request bridge needs an authenticated host, a compatible AI_QUEUE storage binding, and an authorised assistant to answer queued demo requests. It is not a direct OpenAI API integration. For independent hosting, implement authentication/authorisation, storage, retention and real insurer integration before use. Never deploy this demo publicly or use real personal information without appropriate safeguards.

## Tests
Run these from the extracted root with Node.js 18+:
  node test_month.cjs
  node test_outcomes.cjs
  node test_no_budget.cjs
  node test_walkthrough.cjs
  node test_business.cjs
  node test_ux.cjs
  node test_usecases.cjs
  node test_agency.cjs
  node test_polish.cjs
  node test_talk.cjs
  node test_mic.cjs

To test the worker, use the included dist/server/index.js:
  node test_worker.mjs

To rebuild for a new compatible host, first supply your own hosting configuration as .openai/hosting.json, then run python3 scripts/assemble_worker.py and bash scripts/build.sh.

## Demo scope
Synthetic data and simulated insurer/customer actions, not production policy issuance, customer messaging, commissions or banking. No actual speech service or device availability is guaranteed.
