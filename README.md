# The Midnight Edition · 2027

A client-side New Year celebration built with React 19, TypeScript, Vite, Tailwind CSS v4, Framer Motion, Canvas, Lucide React, and html-to-image.

## Run locally

Requires Node.js 22.13+ for the lint and test tools.

```bash
npm ci
npm run dev
```

Run `npm run lint`, `npm test`, and `npm run build` before opening a pull request. The build command type-checks the app and creates the production site.

Run `npm run test:coverage` for a detailed report in `coverage/`. CI enforces per-file thresholds for the countdown and wish selection modules and uploads the report. These unit metrics cover those two modules; browser interactions are checked by Playwright.

Run `npx playwright install chromium` once, then `npm run test:e2e` to test the countdown, wishes, time capsule, and greeting card in desktop and 375px mobile Chromium. The browser tests start their own local Vite server. CI installs Chromium and runs them before deployment.

Run `npm run build` and then `npm run test:lighthouse` to audit the production site locally with Chrome. CI repeats the mobile Lighthouse audit three times, checks the median performance, accessibility, best-practices, and SEO scores, and attaches the reports to the workflow run. The score floors in `lighthouserc.cjs` are initial baselines; review the report before tightening them.

## Free deployment with GitHub Pages

The workflow in `.github/workflows/deploy.yml` installs from the committed lockfile, audits dependencies, lints and tests the code, then builds the site on GitHub using Node 22.

The public repository is `shebin-zeo/new_year_2027`. Make changes on a feature branch, push it, and open a pull request into `dev`. After the checks pass, merge into `dev`. When the changes are ready to publish, open a pull request from `dev` into `main` and merge it after its checks pass. Only a push to `main` deploys the site at `https://shebin-zeo.github.io/new_year_2027/`. Manual workflow runs verify the code without deploying.

Protect both `dev` and `main` with GitHub rulesets that require pull requests, block force pushes and deletion, and require the build, browser test, CodeQL, secret scan, and dependency review checks. Add a check to the required list after it has run on a pull request targeting that branch.

In **Settings → Pages**, keep **Build and deployment → Source** set to **GitHub Actions**.

The Vite base path is set automatically for a normal project repository or a `YOUR_USERNAME.github.io` user site.

## Pull request security checks

`.github/workflows/security.yml` scans pull requests for exposed secrets with Gitleaks. Dependency Review checks newly introduced packages for high-severity vulnerabilities and reviews their licenses against the allowlist in that workflow. Update the allowlist through a reviewed pull request if the project deliberately adopts another license.

Lighthouse CI introduces two development-only packages with reviewed license exceptions: `argparse@3.0.5` (PSF-2.0) and `axe-core@4.14.1` (MPL-2.0). The exceptions are versioned so upgrades need a fresh review; vulnerability checks remain enabled.

Wishes, time capsule notes and goal progress, greeting card details, and the sound preference are saved in the current browser's localStorage. Mark 2027 goals complete in the time capsule; editing a completed goal resets its progress. Greeting cards are exported as high-resolution PNG files directly in the browser. No server or account is needed.

The firework crackle recording lives in `public/audio`. There is no music before or after midnight. The fireworks finale and interactive bursts begin at local midnight; the sound control appears then and is off by default. Visitors can enable the low crackle ambience, and the control prompts for a tap if the browser blocks playback.

Because storage is local to each browser, visitors see their own wishes and notes rather than a shared public wall.
