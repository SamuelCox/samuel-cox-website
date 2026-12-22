# Samuel Cox website

A small personal website built with SolidJS, TypeScript and Vite. Edit the homepage in `src/App.tsx` and its styles in `src/styles.css`.

## Local development

Use Node.js 26.15.0 or a newer 26.x release.

```sh
npm ci
npm run hooks:install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

The blog page lists titles with `GET /api/v1/blogs`, searches with
`GET /api/v1/blogs/search`, and opens posts with `GET /api/v1/blogs/{id}`.
Leave `VITE_BLOG_API_URL` unset until the service is deployed. The website uses
same-origin `/api/v1/blogs` paths by default, which can be routed to the service
through a reverse proxy on the droplet.

If the API is eventually hosted on a separate origin, set `VITE_BLOG_API_URL`
at build time and configure that origin to allow requests from the website.
Replace this placeholder with the deployed API origin when it is ready.

```dotenv
VITE_BLOG_API_URL=https://blog-api.example.invalid
```

## Checks

Commit directly on `main`. Install [Trivy](https://trivy.dev/docs/latest/getting-started/installation/) and make sure it is on your `PATH`. On Windows, use `winget install --id AquaSecurity.Trivy --exact` and reopen your terminal.

The pre-commit hook scans the staged snapshot for high and critical vulnerabilities, secrets, and misconfigurations, then runs `npm run check` for linting, type checking, and a production build. Use `npm run scan` to scan the working tree directly. On pushes to `main`, GitHub Actions runs `npm run check`, the end-to-end tests, Lighthouse, a dependency audit, and a Docker smoke test.

Install Playwright's Chromium once per Playwright version. The end-to-end tests check navigation and layout stability on mobile and desktop. Lighthouse checks LCP, CLS, and Total Blocking Time on every page using a simulated mobile profile.

```sh
npx playwright install chromium
npm run test:e2e
npm run test:lighthouse
```

## Docker

With Docker running, build the image and start a container from the repo root.

```sh
docker build -t samuel-cox-website .
docker run --rm -p 8080:8080 samuel-cox-website
```

Open [http://localhost:8080](http://localhost:8080). The image serves the production build with Nginx.

After the checks pass on a push to `main`, GitHub Actions publishes the image to `ghcr.io/samuelcox/samuel-cox-website` with the full commit SHA as its tag. The workflow summary records the immutable digest reference.
