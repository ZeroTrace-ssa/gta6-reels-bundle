# GTA 6 Viral Reels Mega Bundle
Unpublished static landing page for SSA Creator Vault. Extract the ZIP and open index.html to review it offline. For testing hosted videos use a local HTTP server. The HTML, styles, scripts and fonts are bundled without a dependency installation or compile step.

## Settings
Edit config.js to change the price, public SuperProfile checkout, video sources, thumbnails, support address and optional Meta Pixel ID. All purchase buttons use checkoutUrl. When empty, they open a coming-soon notice. Set originalPrice only for a confirmed previous selling price. List paymentMethods only after checking the actual checkout.

Three preview slots support Google Drive video sharing links, local MP4 paths, direct HTTPS MP4 URLs, YouTube watch, Shorts, share or embed links. A blank slot shows Preview Coming Soon. Video players load on request. The printed artwork is promotional, not sample footage.

## Before release
Verify the actual delivery files, count, categories, access and usage terms. Both posters print a crossed-out ₹999 and limited-time wording. Confirm the offer or supply revised art. Review final contact, privacy, delivery and refund terms, then supply the checkout before publishing.

## Measurement
With a valid metaPixelId, the page sends PageView and ViewContent. InitiateCheckout is tied to an actual handoff. Configure Purchase only in the payment-confirmed SuperProfile integration and check applicable consent settings before enabling advertising measurement. The landing page never emits Purchase.

## Deploy to Vercel
Install Node.js LTS if needed. Extract this archive and open Terminal in the folder containing index.html.
Run `npx vercel login`, then `npx vercel` for a preview deployment. Select your team and the intended project (or create a new one). Use the current directory and the Other framework preset. No build command is needed.
Open the preview on a phone and test all three videos while signed out of Google. Public samples need Viewer access for anyone with the link. Set checkoutUrl in config.js to the public payment page and test it in a new preview. Run `npx vercel --prod` when ready to publish.
