# MSolutions — Google Search Console Setup Guide

*Ownership verification has NOT been performed yet (requires client domain/DNS access).*

1. Open [Google Search Console](https://search.google.com/search-console) and create a **Domain** property for your live production domain (e.g., `msolutions.energy`).
2. Add the provided Google TXT verification record in your DNS manager (Cloudflare, GoDaddy, Namecheap, etc.).
3. Wait for DNS propagation and click **Verify**.
4. Under **Sitemaps**, submit `https://<your-domain>/sitemap.xml`.
5. Use **URL Inspection** on `/`, `/products`, `/solutions`, `/solar-calculator`, and `/contact` to inspect rendering and request initial indexing.
6. Monitor **Pages / Indexing**, **Core Web Vitals**, **Enhancements (Breadcrumbs)**, and **Search Performance** queries over time.
