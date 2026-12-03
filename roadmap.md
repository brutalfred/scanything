# Scanything all-in-one roadmap

## Done (this wave)
- Split mode picker into two menus: **Scan** (photo, video, resale, document, authenticate, history) and **Tools**.
- QR / barcode reader (native BarcodeDetector + ZXing fallback, product lookup links).
- In-app gallery (IndexedDB) with view, scan, edit, share, save, delete.
- Photo editor: rotate, crop presets, brightness/contrast/saturation, watermark.
- Magnifier mode (1–6× live zoom, grid, freeze/capture).
- Scan-to-PDF export for documents and captures.
- Video recording in the camera tool (MediaRecorder, save/share clip).
- Burst mode (8 rapid frames straight to the gallery).
- Selfie mirror toggle (mirrored preview + mirrored capture).
- Front/back camera switch on every camera tool.
- Photo filter menu (20 presets incl. Cartoon, Disney, Comic) baked into captures.
- Panorama sweep mode (on-device slit-scan stitching).
- Portrait mode with adjustable depth-of-field blur.
- Offline/on-device fallback identification (MobileNet, cached locally).

## Next up
- Receipt / business-card / plant / wine label recognizers built on the scan pipeline.
- Barcode-driven resale sourcing (sold-comps lookup, keep list, price alerts).
- Cloud sync of gallery for signed-in users.

## Current request
- [x] Add subtle Google Play coming-soon notes at the bottom of the worth guide and in the Account panel, without an install link or release-date promise; verified on desktop/mobile and while signed in.
- [x] Add an illustrative vintage-camera resale walkthrough to the existing worth guide, without requiring a user photo or claiming a real scan; checked on desktop/mobile with working scan links.
- [x] Update pricing to reflect visible resale features and existing plan limits without changing prices or billing rules; verified on desktop/mobile and covered by pricing regression tests.
- [x] Fix only the two selected account-deletion error disclosures; five regression tests pass for failures and successful user-scoped deletion.
- [x] Remove Pi sign-in from the homepage; keep the homepage Sign in button in every browser and show Pi sign-in only inside Pi Browser on the sign-in page.
- [x] Set the new-account welcome reward to 20 credits on standard and Pi signup, update app text, and verify the grant.
- [x] Match homepage Sign in to the Pi button size and center the no-camera message in the photo box (verified at desktop and mobile widths).
