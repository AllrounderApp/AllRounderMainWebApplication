# AllRounder Website

AllRounder is a static HTML, CSS, and JavaScript marketing website for the local jobs and services app.

## Pages

- `index.html` - Home page
- `about.html` - About AllRounder
- `contact.html` - Contact page
- `privacy-policy.html` - Privacy policy
- `terms-conditions.html` - Terms and conditions
- `profile.html` - Public profile page loaded by Supabase user ID

## Local preview

Run the local server with GitHub Pages-style fallback routing:

```powershell
python serve.py
```

Then open `http://127.0.0.1:8765`. This serves `404.html` for unknown paths, matching GitHub Pages behavior so shared profile URLs can be tested locally.

The site has no React runtime, bundler, package manager, or build step. Its only browser-side behavior is in `script.js`, which handles the mobile navigation, FAQ accordion, and active navigation state.

## GitHub Pages

This site can be hosted directly from GitHub Pages:

1. Push the repository to GitHub.
2. Open **Settings > Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select the `main` branch and the `/ (root)` folder, then click **Save**.

The root `CNAME` file is already configured for `allrounderapp.com`. Point that domain's DNS records to GitHub Pages if the custom domain is not already connected.

Android App Links association is served from `.well-known/assetlinks.json` at the site root. Keep `.nojekyll` at the site root so GitHub Pages publishes the dot-prefixed association directory. The root `404.html` routes `/profile/<generated_username>` links to the Android app or the public profile page fallback, and continues to offer an app handoff for other shared UUID links.

Shared `/profile/<generated_username>` links load `profile.html` when the app is unavailable. Older `/profile/<UUID>` links remain supported. Opening the new route inside AllRounder requires the Android app to ship a matching profile App Link intent filter and generated-username deep-link handler. The web page reads only an explicit public-field allowlist from Supabase using the public anon key and the existing public-read RLS policies; it never requests email, phone, escrow, or precise coordinates. The `generated_username` column must exist in the deployed `profiles` table. Never put a Supabase service-role key in this static site.
