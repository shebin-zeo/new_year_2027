# The Midnight Edition · 2027

A client-side New Year celebration built with React 19, TypeScript, Vite, Tailwind CSS v4, Framer Motion, Canvas, Lucide React, and html-to-image.

## Run locally

Requires Node.js 20.19+ (or 22.12+).

```bash
npm install
npm run dev
```

Run `npm run build` to type-check and create a production build.

## Free deployment with GitHub Pages

The workflow in `.github/workflows/deploy.yml` builds the site on GitHub using Node 20, so your local Node version does not affect deployment.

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

Wishes, time capsule notes, greeting card details, and the sound preference are saved in the current browser's localStorage. Greeting cards are exported as high-resolution PNG files directly in the browser. No server or account is needed.

Audio files live in `public/audio`. When visitors enable music, the countdown track plays before local midnight, then switches to the New Year track with a low fireworks ambience at midnight. The fireworks finale and interactive bursts begin only at midnight. Browsers may require a tap before audio can start; the music control shows this when needed.

Because storage is local to each browser, visitors see their own wishes and notes rather than a shared public wall.
