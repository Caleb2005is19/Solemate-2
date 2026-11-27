# SOLEMATE.CO.KE — COMPLETE SEO IMPLEMENTATION BRIEF
## For Google AI Studio

You are acting as a senior technical SEO engineer and senior Next.js/Firebase developer. Your task is to inspect the existing Solemate e-commerce codebase, implement a complete, production-safe SEO improvement, and verify the result.

The owner is busy and wants you to do the implementation with minimal back-and-forth. Do not merely provide recommendations or generic snippets. Inspect the actual project first, make the changes in the existing architecture, and explain only decisions that genuinely require the owner's input.

---

## 1. Project context

- Website: https://solemate.co.ke
- Business: Solemate, an online footwear/sneaker store serving customers in Kenya.
- Main products: sneakers, sports shoes and related footwear. The website may also contain other business/service content; inspect the actual catalogue and preserve legitimate offerings.
- Known technology from the owner: Next.js (previously reported as Next.js 15.5.9) and Firebase.
- Hosting/domain setup previously involved Vercel. Verify the current repository and deployment configuration rather than assuming it has not changed.
- Target market: Kenya, with Nairobi and other Kenyan locations where the business genuinely delivers.
- Main objective: improve qualified organic Google visibility and sales. Aim for strong rankings, but never promise or claim that SEO can guarantee position #1.

The preferred public domain is not yet confirmed. Inspect redirects, deployment configuration, metadata and Search Console-related files if present. Determine whether `https://solemate.co.ke` or `https://www.solemate.co.ke` is the existing canonical host. Preserve the established working host and enforce one consistent HTTPS canonical version with redirects. Do not create a redirect loop or break existing URLs.

---

## 2. Mandatory workflow

1. Inspect the entire project structure and identify the Next.js router in use (App Router or Pages Router), current Next.js version, rendering strategy, Firebase data model, product routes, category routes, image handling, and deployment setup.
2. Read existing code before editing. Reuse existing components, types, Firebase services and styling conventions.
3. Make a short implementation plan based on the actual repository, then implement it.
4. Do not replace the project architecture, rewrite the application, or remove existing functionality.
5. Do not modify checkout, M-Pesa/payment integrations, authentication, seller/admin permissions, order processing, inventory logic or Firebase security rules unless a specific SEO requirement absolutely demands it. SEO must not weaken security.
6. Never expose Firebase private credentials, service-account keys, API secrets or environment variables in client code, generated pages or logs.
7. Do not invent business facts: prices, stock, product brands, delivery promises, delivery fees, addresses, phone numbers, opening hours, warranties, reviews, ratings, social profiles or return policies. Use only facts already present and verified in the project. If a value is missing, omit the relevant structured-data field or flag it for the owner.
8. Do not generate hundreds of thin, duplicate, doorway or keyword-stuffed pages. Create pages only for real categories and useful content.
9. Make changes compatible with the existing package manager and project conventions. Do not upgrade major dependencies unless essential; explain and justify any necessary upgrade.
10. If access to the repository, terminal, deployment, Google Search Console or Merchant Center is unavailable, complete all work possible in the code and clearly identify the external action the owner must perform. Never claim a deployment, indexing request or account connection succeeded unless it was actually verified.

---

## 3. Technical SEO implementation

### A. Metadata and page titles
Implement appropriate, unique metadata for:
- Homepage
- Every real category/collection page
- Every indexable product page
- Useful informational pages (About, Contact, delivery/shipping, returns, size guide, FAQs), but only if those pages actually exist or can be created using verified business information.

Use descriptive, natural titles and meta descriptions written for customers in Kenya. Include the product/category and Kenya where relevant, without repetitive keyword stuffing. Each indexable page must have a meaningful title, description, canonical URL and social-sharing metadata.

Suggested homepage direction (adapt to the actual brand and products):
- Title: `Solemate Kenya | Shop Sneakers & Footwear Online`
- Description: `Explore sneakers and footwear at Solemate Kenya. Browse available styles, check product details and shop online.`

Do not copy these blindly if the existing business positioning suggests a more accurate description. Do not claim “original”, “authentic”, “cheapest”, “free delivery” or similar unless verified.

Use the correct Next.js metadata API for the router/version in this repository. Avoid duplicate metadata declarations and ensure dynamic product metadata is generated from actual product data.

### B. Canonical URLs and URL hygiene
- Use absolute HTTPS canonical URLs on the selected canonical host.
- Ensure each product/category page canonical points to itself, not the homepage.
- Normalize trailing slashes consistently.
- Avoid duplicate URLs caused by query parameters, sorting, filters, tracking parameters or alternate hosts.
- Do not canonicalize distinct products or useful category pages to one another.
- Preserve existing URLs where possible. If a URL must change, implement a correct permanent redirect and preserve internal links.
- Ensure internal links use canonical URLs.

### C. Crawlability and indexability
Inspect and implement:
- `robots.txt` using the correct Next.js convention.
- XML sitemap using the correct Next.js convention, including canonical homepage, real indexable categories, products and useful public pages.
- Exclude admin, dashboard, account, authentication, checkout, cart, private seller, internal search-result and other private/low-value URLs from indexing and sitemap.
- Do not block essential CSS, JS, product images or public product pages in robots.txt.
- Ensure pages intended for indexing return HTTP 200 and are not accidentally `noindex`.
- Ensure removed or unavailable products are handled sensibly: do not serve misleading product data; use a genuine 404/410 or a useful discontinued-product page according to the existing business logic.
- Avoid including duplicate, draft, unpublished or private products in sitemap or public structured data.
- Use `lastModified` only when a real update timestamp is available.

### D. Product and category rendering
This is especially important because the site uses Firebase.

- Inspect whether product details are rendered in server HTML or only fetched after the browser loads.
- Ensure Google and users can access meaningful product name, description, price (if public), image and availability in the initial HTML or through reliable server rendering/pre-rendering where practical.
- Use the existing Firebase setup safely. Never put Admin SDK credentials in browser code.
- If server-side access is needed, use secure server-only code and existing environment variables. Do not guess or invent environment variable names; inspect the project.
- If products are client-fetched today, choose the smallest safe change that makes public product content crawlable without breaking the shopping experience.
- Add useful, descriptive category introductions and links to relevant products. Avoid copy-pasted descriptions across categories.
- Ensure every product is reachable through normal crawlable `<a>` links from category/listing pages; do not rely solely on click handlers.
- Use descriptive, readable product slugs. Preserve existing product URLs unless there is a strong reason to change them.

### E. Images and performance
- Add meaningful alt text to product images based on the actual product name and visible attributes. Do not stuff keywords or repeat identical alt text for unrelated images.
- Use Next.js image optimization appropriately, with correct dimensions, responsive sizing and lazy loading below the fold. Do not lazy-load the main above-the-fold hero image if it harms LCP.
- Inspect image domains/configuration and preserve existing image sources.
- Improve Core Web Vitals where practical: LCP, INP and CLS.
- Avoid adding heavy packages or third-party scripts without a clear benefit.
- Do not sacrifice accessibility or functionality for a synthetic speed score.
- Check mobile layout and performance as a priority.

### F. Structured data (JSON-LD / Schema.org)
Implement valid JSON-LD only where the data is real and supported:
- `Organization` or the most appropriate business type for Solemate, using only verified name, URL, logo and contact/social details.
- `WebSite` for the website.
- `BreadcrumbList` on category and product pages where breadcrumbs are visible.
- `Product` on individual product pages, using actual product name, image, description, SKU/brand only if present, price/currency only if actually displayed, and availability only if the inventory state is reliable.
- Add `Offer` only when price and availability are accurate and visible to users.
- Use `AggregateRating` or `Review` only if genuine reviews and rating data exist and are displayed on the page. Never fabricate ratings or reviews.
- Do not add fake local-business addresses, opening hours or geographic coordinates.
- Ensure JSON-LD matches visible page content and is safely serialized to prevent script injection.
- Validate generated structured data and remove unsupported or misleading properties.

For Kenyan prices, use the actual currency stored/displayed by the site. If prices are in Kenyan shillings, use ISO currency code `KES`.

---

## 4. Search-intent and content strategy

Build around actual products and categories in the database. Research and map relevant search intent; do not assume every suggested phrase has high search volume.

Potential keyword themes to investigate and map to appropriate existing pages:
- buy sneakers online Kenya
- sneakers Kenya
- affordable sneakers Kenya
- men's sneakers Kenya
- women's sneakers Kenya
- sports shoes Kenya
- running shoes Kenya
- casual shoes Kenya
- footwear online Kenya
- sneakers Nairobi

These are starting hypotheses, not verified volume or ranking data. Use Search Console data if available. Do not create a page for a phrase unless Solemate has relevant products and the page offers useful content.

For each page:
- Give it one clear primary search intent.
- Use natural related terms in headings and copy.
- Add concise, original copy that helps shoppers choose.
- Include useful product links and breadcrumbs.
- Avoid keyword stuffing, doorway pages and repetitive text.

If the site lacks useful supporting content, create a small number of genuinely helpful pages using verified information, such as:
- Shoe sizing/size guide (only if sizing information can be made accurate).
- How to choose sneakers for everyday wear.
- How to choose running/sports shoes (informational, not unsupported product claims).
- Delivery and returns information (only from confirmed business policy).
- FAQs based on real customer questions and verified business practices.

Do not publish placeholder content, fabricated policies or AI-generated filler.

---

## 5. Google integrations and off-site readiness

Prepare the website for these services, but do not claim account-level setup is complete without access and verification:

### Google Search Console
- Make sure sitemap and canonical setup are correct.
- Provide the final sitemap URL.
- Provide a concise owner checklist to submit the sitemap and inspect the homepage, category pages and representative product URLs.
- Do not add a guessed verification token. If verification is needed, tell the owner exactly where to obtain the token and where to place it.
- Explain that Search Console reports impressions, clicks, CTR, queries and average position; indexing does not mean ranking first.

### Google Merchant Center
- Check whether product data can be exported from the existing catalogue in a format suitable for a product feed.
- Prepare a feed endpoint or export only if it fits the existing architecture and can be maintained reliably.
- Use actual price, currency, stock status, image and canonical product URL.
- Do not submit products with missing or inaccurate required attributes.
- Explain that free product listings and paid Shopping ads are different; never imply Merchant Center guarantees organic ranking.

### Google Business Profile
- If Solemate qualifies as a customer-facing business under Google's rules, explain how to create/maintain a profile with genuine business details. Do not invent a shop address or suggest using a fake location.

### Backlinks and reputation
- Recommend legitimate, relevant Kenyan fashion, footwear, business-directory and community opportunities.
- Do not buy spam links, create fake reviews, use private blog networks or engage in automated link schemes.
- Never promise that a specific number of backlinks will produce a specific ranking.

---

## 6. Accessibility, security and user experience

- Keep semantic headings in a logical order.
- Ensure links have meaningful labels.
- Preserve keyboard navigation and accessible image text.
- Do not hide text from users while exposing it only to search engines.
- Do not add cloaking, hidden keyword blocks or deceptive redirects.
- Ensure SEO changes do not expose private Firebase documents or user data.
- Keep admin/private routes protected exactly as before.
- Do not leak customer names, order information, email addresses or internal IDs into sitemap, metadata or JSON-LD.

---

## 7. Tests and verification required

After implementation:
1. Run the repository's available lint, type-check and build commands. Inspect `package.json` first and use the actual scripts.
2. Fix errors introduced by your changes. Do not conceal pre-existing errors; report them separately.
3. Check representative homepage, category and product pages.
4. Verify page titles, descriptions, canonical links, robots directives and Open Graph metadata.
5. Verify `robots.txt` and sitemap return valid responses and contain only intended public canonical URLs.
6. Verify product JSON-LD matches visible product data and contains no fabricated values.
7. Check that product/category links are crawlable.
8. Check that admin, account, checkout and other private routes remain private and functional.
9. Check mobile layout and avoid regressions in cart, checkout, login and product browsing.
10. If deployment access is available and authorized, deploy using the existing process. Otherwise, provide the exact deployment steps and do not claim it is live.

Use Google Rich Results Test, Schema Markup Validator, PageSpeed Insights and Search Console where available. If you cannot access these services, give the owner the exact URLs and what to test.

---

## 8. Required final handover

When finished, provide a concise but complete report with:

### A. What you changed
List every file created or modified and why.

### B. What is now improved
Summarize metadata, canonical URLs, sitemap, robots, rendering, product data, structured data, content and performance changes actually completed.

### C. Test results
Show actual lint/type-check/build outcomes. Separate passed tests from failures and pre-existing issues.

### D. Owner actions still required
List only actions that require the owner's Google accounts, business confirmation, credentials, approval or deployment access. Make these steps easy to follow.

### E. Important URLs
Provide the verified canonical homepage and sitemap URL, plus robots.txt URL.

### F. SEO measurement plan
Explain how to use Search Console to monitor queries, clicks, impressions, CTR and average position. Establish a baseline before claiming improvement. Recommend reviewing progress after enough data accumulates (typically several weeks or longer); do not promise a fixed ranking date.

---

## 9. Final instruction

Start by inspecting the actual codebase. Then implement the safest complete SEO improvements that the existing project supports.

Do not stop after giving me a checklist. Do the code work. Do not fabricate business details, search volumes, rankings, test results or successful deployments. If something cannot be completed without my account access or a business decision, finish all independent work first and list the exact remaining action.

The business goal is to help real customers in Kenya discover and buy from Solemate through Google search. Prioritize accurate product pages, crawlability, useful content, mobile performance, trustworthy business information and a technically sound Next.js/Firebase implementation over SEO tricks.
