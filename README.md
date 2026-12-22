# Create T3 App

This is a [T3 Stack](https://create.t3.gg/) project bootstrapped with
`create-t3-app`.

## Formatting

Lefthook runs Prettier on staged JavaScript/TypeScript, JSON, CSS, Markdown, and
YAML files before each commit. Fixes are automatically staged; partially staged
files have their unstaged changes hidden and restored by Lefthook. Formatting
errors stop the commit.

```bash
npm ci
# Reinstall hooks manually if install scripts were disabled:
npx lefthook install

npm run format:write
npm run format:check
```

Prettier targets 80 columns and wraps Markdown prose. This is not a hard
line-length limit: long URLs, strings, and some syntax can exceed it. Existing
Tailwind class sorting is retained. Formatting respects `.gitignore` and
`.prettierignore`, excluding private wiki/source files, generated Prisma code,
and the npm lockfile.

Lefthook's npm package installs hooks automatically on local dependency
installation; CI can run `npm run format:check` without Git hooks.

## Database (Supabase)

Development uses a **local** Supabase stack (`npx supabase start`) on each
machine. Schema changes are shared as Prisma migrations in `prisma/migrations/`;
database contents are **not** shared. The hosted Supabase project is a
development-only instance (ref `vhuprayilfjchebufavj`, Canada Central); its Data
API roles have no table access, and real client data must never enter it.

1. `npm ci` installs the pinned Supabase CLI and Prisma client.
2. With Docker/Podman running: `npx supabase start`, then `npx supabase status`
   and copy the DB `URI` into the gitignored `.env` as `DATABASE_URL` (local
   stack port 54332; the app reads only `DATABASE_URL`).

```bash
npm run db:generate # prisma migrate dev — new migration + apply (local)
npm run db:migrate  # prisma migrate deploy — apply committed migrations
npx supabase db reset # rebuild the local database
```

`supabase/config.jsonc` is committed and pins the local dev-stack ports (shifted
off the 5432x range used by other courses' Supabase stacks). Do not run
`supabase link` against the hosted project; apply committed migrations to it
with Prisma commands only.

## What's next? How do I make an app with this?

We try to keep this project as simple as possible, so you can start with just
the scaffolding we set up for you, and add additional things later when they
become necessary.

If you are not familiar with the different technologies used in this project,
please refer to their documentation below.

- [Next.js](https://nextjs.org)
- [NextAuth.js](https://next-auth.js.org)
- [Prisma](https://prisma.io)
- [Drizzle](https://orm.drizzle.team)
- [Tailwind CSS](https://tailwindcss.com)
- [tRPC](https://trpc.io)

## Learn More

To learn more about the [T3 Stack](https://create.t3.gg/), take a look at the
following resources:

- [Documentation](https://create.t3.gg/)
- [Learn the T3 Stack](https://create.t3.gg/en/faq#what-learning-resources-are-currently-available)
  — Check out these awesome tutorials

You can check out the
[create-t3-app GitHub repository](https://github.com/t3-oss/create-t3-app) —
your feedback and contributions are welcome!

## How do I deploy this?

Follow our deployment guides for
[Vercel](https://create.t3.gg/en/deployment/vercel),
[Netlify](https://create.t3.gg/en/deployment/netlify) and
[Docker](https://create.t3.gg/en/deployment/docker) for more information.
