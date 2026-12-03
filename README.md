# Recipe Sharing Platform

RecipeShare is a web application for discovering and contributing recipes. Visitors can browse published recipes, search by name, filter by category, and view recipe details. Registered users can submit recipes for administrator review, while administrators manage publication, recipes, and categories.

## Team

- Arafat Ssali — Team member
- Otu Godwin — Team member
- Luc Bamigbola — Team member

## Features and roles

### Visitors

- Browse published recipes and view their details.
- Search recipe names and filter the collection by category.
- Register or sign in.
- Submitting, editing, and deleting recipes requires authorization.

### Registered users (`USER`)

- Register, sign in, and sign out.
- Submit recipes associated with their account. Submissions are pending and are not public until approved.
- Cannot edit or delete recipes or change their role.

### Administrators (`ADMIN`)

- Review pending submissions and approve them for publication.
- Create recipes, which are published immediately, and edit or delete any recipe.
- Create, edit, and delete recipe categories.
- Administrative pages and write operations are protected on the server.

## Technology

- Next.js App Router 16.4.5 and React 19.3
- TypeScript 5 and Tailwind CSS 4
- Neon PostgreSQL using `@neondatabase/serverless`
- Auth.js v5 Credentials provider with JWT sessions
- `bcryptjs` for password hashing
- ESLint and Prettier

## Local development

### Prerequisites

- Node.js and npm
- A Neon PostgreSQL database

### Install and configure

1. Install dependencies:

   ```sh
   npm install
   ```

2. Create `.env.local` in the project root and set the required server-side variables:

   ```dotenv
   DATABASE_URL="your-Neon-PostgreSQL-connection-string"
   AUTH_SECRET="your-generated-random-secret"
   ```

   Generate an Auth.js secret locally with `npx auth secret`, then put its output in `AUTH_SECRET`. Do not paste secrets into source files, documentation, or commits. `.env*` files are ignored by Git.

3. Apply the database migrations to the database selected by `DATABASE_URL` (see [Database migrations](#database-migrations)).

4. Start the development server:

   ```sh
   npm run dev
   ```

   Open the local URL printed by Next.js.

Useful checks:

```sh
npm run lint
npx tsc --noEmit
npm run build
```

For a local production-mode run after building, use `npm run start`.

## Database migrations

The application does not run migrations automatically and the repository does not include a migration command or migration-history table. Use the Neon SQL Editor (or another trusted PostgreSQL tool) and apply each required file once, in numeric order:

1. `db/migrations/0001_create_recipe_schema.sql` — creates the initial categories, recipes, ingredients, instructions, indexes, and recipe update timestamps. Its initial status constraint is superseded by migration 0004.
2. `db/migrations/0002_seed_recipe_categories.sql` — inserts the initial categories.
3. `db/migrations/0003_create_users.sql` — creates user accounts, roles, password hashes, and timestamps.
4. `db/migrations/0004_add_recipe_ownership_and_pending_status.sql` — adds the submitting-user reference, maps legacy draft rows to `pending`, and sets the final status constraint to `pending` or `published`.
5. `db/migrations/0005_seed_sample_recipes.sql` — optionally inserts eight published demonstration recipes across the existing categories.

For a fresh database, apply migrations 0001 through 0004 in order. Apply migration 0005 afterward only if you want the sample recipes for a demonstration. For an existing database, first establish which migrations have already been applied and run only the remaining required migrations, in order, then optionally apply migration 0005. Do not rerun migrations 0001 through 0004; migration 0005 is idempotent and can be safely applied again. In particular, an installation that already has migrations 0001 and 0002 should apply 0003 and then 0004.

Migration 0004 preserves recipe rows: any legacy `draft` status is changed in-place to `pending`, while existing `published` recipes remain `published`. It sets the status default to `pending` and the final database constraint permits only `pending` and `published`. Keep a record of applied migrations and back up important data before changing a production database.

## Administrator provisioning

Public registration always creates a `USER`; registration does not accept a role. There is no public administrator-management interface. To promote an account, first have the intended person register, then use trusted access to the correct Neon database (for example, its SQL Editor) to run:

```sql
UPDATE users
SET role = 'ADMIN'
WHERE LOWER(email) = LOWER('registered-user@example.com')
RETURNING id, email, role;
```

Replace the example address with the registered account's email. Confirm exactly one row is returned; if none is returned, verify the address instead of changing another account. The database has a unique index on lowercase email, preventing more than one matching account. The user should sign out and back in for the navigation state to refresh. Protected operations also check the current database role, so an outdated JWT does not preserve administrator privileges after a role is revoked.

## Application pages

| Page                       | Purpose and access                                                          |
| -------------------------- | --------------------------------------------------------------------------- |
| `/`                        | Public landing page                                                         |
| `/recipes`                 | Public published-recipe collection with name search and category filtering  |
| `/recipes/[id]`            | Details for a published recipe; unavailable recipes use the not-found state |
| `/register`                | Public account registration; authenticated users are redirected away        |
| `/login`                   | Public sign-in; authenticated users are redirected away                     |
| `/recipes/create`          | Recipe submission for signed-in users; visitors are redirected to sign in   |
| `/admin`                   | Administrator dashboard                                                     |
| `/admin/submissions`       | Administrator review of pending submissions                                 |
| `/admin/recipes`           | Administrator recipe management                                             |
| `/admin/recipes/[id]/edit` | Administrator recipe editing                                                |
| `/admin/categories`        | Administrator category management                                           |

Recipe and category writes are implemented with server-side actions, not REST API routes. They enforce authorization on the server.

## API routes

| Route and method               | Purpose                                                                                     | Response                                                                                                                                                             | Authorization                                                      |
| ------------------------------ | ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `GET /api/categories`          | Loads categories for the public recipe filter.                                              | `200` JSON: `{ "categories": [{ "id": "...", "name": "...", "slug": "..." }] }`. On failure, returns `500` JSON: `{ "error": "Unable to load recipe categories." }`. | Public, read-only.                                                 |
| `GET /api/auth/[...nextauth]`  | Auth.js-managed authentication/session protocol handler.                                    | Auth.js protocol response, varying by operation; this is not a custom application JSON API.                                                                          | Public protocol endpoint; Auth.js handles the authentication flow. |
| `POST /api/auth/[...nextauth]` | Auth.js-managed sign-in and authentication callback handler, including Credentials sign-in. | Auth.js protocol response, varying by operation.                                                                                                                     | Public protocol endpoint; credentials are validated by the server. |

There are no REST endpoints for recipe or category mutations. Auth.js owns the authentication route behavior; recipe creation, review, and category management use protected server actions.

## Vercel deployment

1. Ensure the intended Vercel deployment has access to a Neon PostgreSQL database, and apply the required migrations to that database **before** using the deployed application. Use a separate database for previews when practical.
2. Import the Git repository into Vercel and keep the project root set to this repository. Vercel should detect Next.js and use the project's `npm run build` script.
3. Add `DATABASE_URL` and `AUTH_SECRET` as server-side environment variables in Vercel. Set them for each environment that will run the app (Production and, if used, Preview). Use the correct Neon connection string for that environment and a strong generated Auth.js secret; use environment-appropriate values and do not put either variable in a `NEXT_PUBLIC_` variable.
4. Deploy through Vercel. After deployment, verify public recipe browsing, category loading, account registration and sign-in, and protected administrator flows.
5. Promote the first administrator using [Administrator provisioning](#administrator-provisioning) with trusted access to the deployment's database.

The application reads only `DATABASE_URL` and `AUTH_SECRET` from its environment. Do not expose either value in client code or commit it to the repository.

## Known limitations and future opportunities

- Administrator promotion is a trusted, manual database operation; there is no admin user-management UI.
- The custom API surface is intentionally small: categories are read through a public API route, while recipe and category writes use server actions. A dedicated recipe API is not implemented.
- `package.json` does not define an automated test script or test suite.
- Ratings, reviews, comments, and saved recipes are not implemented.
- `docs/architecture-and-design.md` still contains some planned routes and visual-design details that do not fully match the current implementation; it should be aligned separately.
