# Library Choices — Draft

I chose these libraries to give the team a consistent foundation for the locksmith/master-key management application without adding a second backend, competing UI systems, or infrastructure we do not need yet. These are repository implementation choices, not additional client requirements.

## New Dependencies

Versions below are the declared ranges at setup. `package-lock.json` records the exact resolved versions; use `npm ci` to reproduce them.

| Library | Declared version | Why I chose it |
| --- | --- | --- |
| `@mantine/core` | `^9.8.1` | I want a shared set of inputs, dialogs, navigation, tables, and other components for Code Master and locksmith screens. Mantine provides component behavior and theming so we can focus on the workflows instead of rebuilding every control. It is the selected component foundation instead of shadcn/ui. |
| `@mantine/hooks` | `^9.8.1` | Mantine Core requires the matching Hooks version. It also supplies reusable UI hooks, reducing one-off implementations of common interactions. |
| `react-hook-form` | `^7.92.0` | Customer records, account provisioning, key-system setup, and access requests need form state, field errors, and submission handling. I chose a dedicated form library rather than repeating that logic in every screen. Mantine supplies the controls; React Hook Form owns form state. |
| `@hookform/resolvers` | `^7.0.7` | This connects React Hook Form to the Zod validation already used by the API. We can reuse appropriate input schemas rather than introduce another validation library. Client validation improves feedback; server validation remains mandatory. |
| `argon2` | `^0.45.2` | The product requires username/password accounts. I chose Argon2id password hashing/verification rather than plaintext storage or a homemade password scheme. This package is server-only and is unrelated to generating physical lock-key bittings. |

## Development Dependencies

| Library | Declared version | Why I chose it |
| --- | --- | --- |
| `vitest` | `^4.1.12` | The generation algorithms and domain rules need fast, deterministic tests with known fixtures. I want to test hierarchy invariants, bitting constraints, invalid inputs, and request/accounting rules without launching a browser for each case. |
| `vite` | `^7.3.8` | This supports Vitest's test toolchain. I kept the explicit compatible major while resolving npm's dependency-tree failure. Next.js remains the application dev/build system; we are not migrating the application to Vite. |
| `@playwright/test` | `^1.65.1` | I want browser-level checks for the workflows the client actually uses: account access, locksmith requests, token versus approval paths, and denied or expired access. This complements algorithm tests and follows the testing direction discussed by the team. |

Vitest 4 supports the repository's existing Node 20 type declarations and the local Node 22 runtime. Mantine 9 requires React/React DOM `^19.2.0`; the existing lockfile resolves both to `19.3.1`. Keep Core/Hooks versions matched and review peer requirements during upgrades. Setup was performed with Node `22.22.3`; the repository declares npm `10.9.8`.

## Existing Stack I Am Keeping

- **Next.js + React + TypeScript:** one application with server/client rendering and shared types; no separate Express or Nest backend is needed for the current scope.
- **PostgreSQL + Prisma:** relational storage, explicit schema/migrations, and transactions for customers, hierarchy allocations, custody, requests, and token accounting. Installing libraries does not create the domain schema. Concurrent token spending needs atomic database operations, not just UI validation.
- **tRPC + Zod + SuperJSON:** typed application procedures, runtime input validation, and transport of supported richer values. Authorization must be enforced in server procedures, not only by hiding controls.
- **TanStack Query:** server-state fetching, caching, and invalidation. I am not adding Redux for data this already manages.
- **NextAuth/Auth.js + Prisma adapter:** retain session handling and protected API checks while implementing the required credentials flow. No sign-in provider is currently enabled; the landing page does not offer sign-in until an actual product login flow exists.
- **Tailwind CSS + ESLint + Prettier:** retain existing styling utilities and shared code conventions. Mantine is the component foundation; Tailwind can support existing/custom layout without creating a second component system.

## Installation Is Not Feature Integration

Library installation does not implement the product screens, credentials, or domain schema. The starter OAuth provider and its environment settings are removed separately; existing session handling/sign-out and protected procedures remain in place.

- **Mantine:** before using components in the application, add its global styles, `MantineProvider`, and color-scheme setup following the [Next.js guide](https://mantine.dev/guides/next/). Reconcile stylesheet ordering with existing Tailwind styles. PostCSS plugins are only needed when adopting the corresponding custom-style features; they are not added by this package-only change.
- **Forms:** bind Mantine inputs to React Hook Form, using controlled-field adapters where needed. Do not install Mantine Form alongside it unless the team explicitly replaces the form-state choice.
- **Passwords:** implement account provisioning, secure password verification, rate limiting, reset/bootstrap policy, and role authorization. Auth.js's [Credentials provider](https://authjs.dev/reference/core/providers/credentials) does not automatically persist password users and requires JWT sessions; the installed Prisma adapter is not a completed credentials implementation.
- **Tests:** runners are installed, but no permanent test files, npm test scripts, browser-test configuration, or CI gates are introduced here. Add meaningful tests with actual algorithm fixtures and real user flows, not generated example tests that imply product coverage.

## Local Commands

```bash
# Reproduce the committed dependency tree and run Prisma's existing postinstall.
npm ci

# Install the Chromium browser separately when running browser tests locally.
npx playwright install chromium

# Run tests after the relevant test files/configuration are added.
npx vitest run
npx playwright test
```

The initial npm 10.9.8 test-package installation crashed inside Arborist peer resolution. A one-off `npx --yes npm@11.21.3 install --save-dev vitest@4.1.12 vite@7.3.8 @playwright/test@1.65.1` completed without `--force` or `--legacy-peer-deps`. No global npm installation or package-manager declaration change was made.

## What I Am Not Adding Yet

- **shadcn/ui or another general component system:** Mantine is the selected foundation.
- **Mantine Form, Yup, or another validation stack:** React Hook Form and existing Zod cover the selected approach.
- **Supabase SDK/auth:** hosting PostgreSQL on Supabase alone does not require a competing database client or second authentication owner.
- **Electron/Tauri, floor-plan canvas libraries, Redis, queues, or a separate component-library project:** add only after the associated deployment/editor/workflow requirements are settled.
- **Generic cryptographic key-generation libraries:** physical master-key progression still requires validated domain algorithms and manufacturer/client fixtures.
- **CodeRabbit as an npm dependency:** PR review automation is a repository integration decision, not an application library.

## Setup Verification

- `npm ci` succeeds using the declared npm `10.9.8`, including Prisma client generation; the newer resolver was needed for the initial test-dependency selection, not the clean locked install.
- `npm ls` reports a compatible installed tree, and `npm run typecheck` passes.
- Three temporary Vitest smoke checks passed: Argon2id accepts the correct password/rejects an incorrect one; the resolver accepts valid and rejects invalid Zod 3 inputs; Mantine components, Hooks, and React Hook Form render together and the rendered controls are exercised in headless Chromium via Playwright. These are package checks, not implemented application workflows. The temporary smoke file was removed.
- Chromium was installed in the local Playwright browser cache; teammates/CI need their own browser installation.
- Starter OAuth credentials are not required by environment validation. `AUTH_SECRET` remains required in production and is needed for authentication runtime; `DATABASE_URL` is still validated. No dummy credentials or validation bypass are used.
- After removing the starter provider, `npm run typecheck` and `npm run lint` pass (the `next lint` deprecation notice remains). The dev server starts without external OAuth credentials; the landing page renders its tRPC greeting with no sign-in link. `/api/auth/providers` returns `{}`, and unauthenticated `post.getSecretMessage` returns HTTP 401.
- `npm run build` is blocked by `getaddrinfo ENOTFOUND fonts.googleapis.com` while `next/font` fetches Geist from `src/app/layout.tsx`. This is an external font-resolution failure, not successful production compilation; the font implementation is unchanged.
- `npm audit --json` reports **17 findings: 2 critical, 7 high, 8 moderate** in the dependency tree, including the retained NextAuth/Auth.js stack. This is not a clean security audit or proof that every advisory is exploitable in this configuration. Review the [Auth.js authorization advisory](https://github.com/advisories/GHSA-8fpg-xm3f-6cx3) and other reported advisories before production; do not run a blind `npm audit fix --force`. Unrelated framework/auth/validation upgrades are not part of this installation.

## References

- [Mantine: Next.js integration](https://mantine.dev/guides/next/)
- [React Hook Form: validation resolvers and Zod](https://github.com/react-hook-form/resolvers)
- [node-argon2: password hashing and verification](https://github.com/ranisalt/node-argon2)
- [Vitest documentation](https://vitest.dev/guide/) — consult the installed major when following version-specific instructions.
- [Playwright Test installation](https://playwright.dev/docs/intro)
