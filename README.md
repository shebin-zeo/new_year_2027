# The Midnight Edition · 2027

A client-side New Year celebration built with React 19, TypeScript, Vite, Tailwind CSS v4, Framer Motion, Canvas, Lucide React, and html-to-image.

## Run locally

Requires Node.js 22.13+ for the lint and test tools.

```bash
npm ci
npm run dev
```

Run `npm run lint`, `npm test`, and `npm run build` before opening a pull request. The build command type-checks the app and creates the production site.

Run `npx playwright install chromium` once, then `npm run test:e2e` to test the countdown, wishes, time capsule, and greeting card in desktop and 375px mobile Chromium. The browser tests start their own local Vite server. CI installs Chromium and runs them before deployment.

## Free deployment with GitHub Pages

The workflow in `.github/workflows/deploy.yml` installs from the committed lockfile, audits dependencies, lints and tests the code, then builds the site on GitHub using Node 22.

1. The public repository is `shebin-zeo/new_year_2027`.
2. From this folder, commit and push the source:

   ```bash
   git add .
   git commit -m "Launch New Year 2027 site"
   git remote add origin https://github.com/shebin-zeo/new_year_2027.git
   git push -u origin main
   ```

3. In the repository, open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**. If the first workflow ran before you enabled Pages, rerun it from the **Actions** tab.
4. The workflow publishes the site at `https://shebin-zeo.github.io/new_year_2027/`. Later pushes to `main` deploy automatically.

The Vite base path is set automatically for a normal project repository or a `YOUR_USERNAME.github.io` user site.

## Pull request security checks

`.github/workflows/security.yml` scans pull requests for exposed secrets with Gitleaks. Dependency Review checks newly introduced packages for high-severity vulnerabilities and reviews their licenses against the allowlist in that workflow. Update the allowlist through a reviewed pull request if the project deliberately adopts another license.

Wishes, time capsule notes, greeting card details, and the sound preference are saved in the current browser's localStorage. Greeting cards are exported as high-resolution PNG files directly in the browser. No server or account is needed.

Audio files live in `public/audio`. When visitors enable music, the countdown track plays before local midnight, then switches to the New Year track with a low fireworks ambience at midnight. The fireworks finale and interactive bursts begin only at midnight. Browsers may require a tap before audio can start; the music control shows this when needed.

Because storage is local to each browser, visitors see their own wishes and notes rather than a shared public wall.
