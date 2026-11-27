# GOOGLE SEARCH CONSOLE SETUP & VERIFICATION GUIDE
## Rohit Royal Bridge

Follow these steps to complete Google Search Console ownership verification and initiate indexation.

---

### Step 1: Open Google Search Console
1. Navigate to: [Google Search Console](https://search.google.com/search-console).
2. Sign in with the primary salon administrator Google Account (`rrbrohitroyalbridge@gmail.com`).

---

### Step 2: Add Domain Property
1. Click **Add Property** in the top left selector.
2. Select **Domain** (Recommended): Enter `rohitroyalbridge.com`.
3. Copy the TXT record provided by Google.
4. Add the TXT record in your DNS provider (Cloudflare, GoDaddy, Namecheap, etc.):
   - **Type**: TXT
   - **Host/Name**: `@`
   - **Value**: `google-site-verification=...`

---

### Step 3: Alternative HTML Tag Verification
If DNS propagation is delayed:
1. Choose **HTML tag** verification option.
2. Copy the token string from `content="..."`.
3. Set the token in your `.env`:
   ```env
   GOOGLE_SITE_VERIFICATION=your_token_here
   ```
4. Rebuild and click **Verify** in Search Console.

---

### Step 4: Submit Dynamic XML Sitemap
1. In Search Console sidebar, click **Sitemaps**.
2. Under "Add a new sitemap", enter: `sitemap.xml`.
3. Click **Submit**. Google will crawl all primary public pages immediately.

---

### Step 5: URL Inspection & Indexing Request
1. Enter `https://rohitroyalbridge.com` in the top search bar.
2. Click **Test Live URL**.
3. Click **Request Indexing**.
