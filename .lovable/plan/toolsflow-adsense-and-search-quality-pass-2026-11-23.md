# ToolsFlow AdSense and Search Quality Pass

## Confirmed starting point

- The site has 15 registered tools. Their current text records range from about 326 to 525 words, below the requested 600–800 words per tool.
- There are 3 guide articles, currently about 350–392 words each; the request calls for 8–10 original articles of at least 800 words each.
- The current prerender script writes route titles and short introductions, not the full rendered page content. The sitemap has 42 URLs but no `lastmod` values.
- `robots.txt` has a sitemap line but not the requested AI-crawler rules; there is no `llms.txt` yet.
- Adsterra code is present in the header, footer, and download dialog. The Google AdSense script and account tag are also present and must remain.
- The contact page shows the correct email, but its form currently reports success without sending a message. The privacy page uses an outdated support address and makes broad local-processing claims despite API-powered tools.

## Work to complete

1. **Remove the other ad network while preserving AdSense.** Remove Adsterra scripts and placements from the site and download dialog. Keep the existing download flow otherwise intact. Preserve the AdSense script and account tag, as well as existing search-verification tags. Keep the new Google source controls visually separate from ad placements.

2. **Add useful, accurate page content.** Expand each of the 15 tool pages to 600–800 words of distinct, practical guidance, including a direct answer, steps, use cases, tips, privacy details, and 5–6 FAQs. Expand the 3 existing guides and add 5 original articles for a total of 8, each at least 800 words. Improve About, Contact, Privacy, Terms, and Disclaimer pages with truthful, current details; use `pawanmahto1038@gmail.com`, correct the contact form so it does not claim an unsent message was delivered, and distinguish browser-only processing from tools that use external services. Ensure the homepage lists every tool with a useful short description.

3. **Complete page-level search details.** Give every indexable route a unique title under 60 characters, description under 160 characters, self-referencing canonical, Open Graph and Twitter tags, one H1, clear heading structure, and internal links. Keep the existing valid tool FAQ and WebApplication data; add the requested Article, Organization, WebSite, and BreadcrumbList data where appropriate.

4. **Make static pages contain their real content.** Replace the current title-and-intro-only prerender output with route-specific static HTML containing each page’s actual text and links. Keep interactive tool actions available through the existing JavaScript app. Audit internal navigation to ensure it renders ordinary links with real destinations.

5. **Keep discovery files complete.** Generate a de-duplicated sitemap from every indexable tool, guide, comparison, information, and legal route, including `lastmod`. Update `robots.txt` with the requested crawler rules and add `/llms.txt`. Keep the existing 404 page out of the sitemap, since it is not an indexable content page.

6. **Add Google’s Preferred Sources control.** Load Google’s publisher script once in the document head and add a reusable React control with an optional dark theme. Place it in the footer, below the homepage hero, and at the end of every guide article in a separate card. Make it work after client-side navigation and show the requested plain-link fallback if the script is blocked. Use `https://toolsflow.deepakmahto.me` in the fallback URL. Google says the button is useful only when a site appears in its source-preferences tool; adding it does not establish eligibility or guarantee visibility. See [Google’s publisher guide](https://developers.google.com/search/docs/appearance/preferred-sources).

7. **Verify the result.** Check rendered content and metadata for every route, validate sitemap XML and uniqueness, confirm crawler files and the 404 page, verify no Adsterra requests remain while AdSense stays present, test the Google button’s normal/fallback states and React Router navigation, and check for broken links and console errors. Finish with a list of the site’s indexable pages and URLs.

## Technical notes

- The primary domain is `https://toolsflow.deepakmahto.me`; use it consistently for canonicals, sitemap entries, and the preferred-source fallback.
- Static HTML will make page text and links available before JavaScript runs; tool controls that process files still require JavaScript.
- Keep the footer copyright as `© 2026 Pawankumar Loknath Matho`.
