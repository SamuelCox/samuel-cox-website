# Repository instructions

## Development workflow

- Follow trunk-based development. Work and commit directly on `main`. Keep commits small and leave `main` in a buildable state.
- Write application code and tooling configuration in TypeScript. Use `.tsx` for SolidJS components and `.ts` for other source files. Raw JavaScript files are prohibited.
- Use the bundled Cousine font throughout the site, with a generic monospace fallback while it loads.
- Use the Node version in `.nvmrc` and install dependencies with `npm ci`. Commit `package-lock.json` when dependencies change.

## Verification

- Enable the versioned hooks once per checkout with `npm run hooks:install`.
- Install Trivy and make it available on `PATH`. The pre-commit hook checks staged whitespace, scans the staged snapshot with Trivy, and runs `npm run check` against the working tree. Trivy blocks high and critical vulnerabilities, secrets, and misconfigurations. Review the staged diff so it contains the changes you verified.
- After pushing to `main`, check the Verify main workflow. It repeats the checks from a clean checkout, audits dependencies, and builds and smoke-tests the Docker image. It publishes to GHCR once verification passes. Fix a failing contribution promptly on `main`.
