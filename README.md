# Store Rating Platform

**Users rate stores from 1 to 5; store owners see their ratings; admins manage everything.**

Store Rating Platform is a full-stack web app built as an interview assignment. One site serves three kinds of people. A normal user signs up, finds stores, and submits or changes a 1 to 5 star rating (one rating per user per store). A store owner sees the ratings their store has received. A system administrator creates users and stores, assigns owners, and sees platform-wide counts. The back end is an Express REST API over MySQL with Sequelize; the front end is React with Redux Toolkit.

It is a finished assignment, not a product. It has no automated tests, and one of its selling points ("demo mode") is a client-side shortcut that fakes a login in the browser.

## Status at a glance

Every number below comes from a real run on 2026-11-30, in this repository.

| What | Result |
|---|---|
| Client build | `npm run build` in `client` succeeds: JS 374.2 kB (107.9 kB gzipped), CSS 18.1 kB (4.8 kB gzipped) |
| Client lint | `npm run lint` in `client`: 11 problems (11 errors) |
| Tests | none: Jest and Supertest are installed in `server`, but there is no test file |
| Code | about 8,000 lines of JavaScript and JSX written by the author, 3 commits from 2025-08-26 |
| Server | Express 4, Sequelize 6, MySQL 8, Joi, JWT, bcryptjs; 5 route groups, 3 models, 4 controllers |
| Client | React 19, Redux Toolkit, React Router 6; 3 dashboards, login, signup and a store detail page |
| Committed `node_modules` | **8,661 files are tracked in git** |
| Deployed | no URL is recorded |

## Who it is for

| Role | What they can do |
|---|---|
| `user` | Browse and search stores, rate a store, change or delete their own rating, change their password |
| `store_owner` | See ratings for their own store and an analytics dashboard |
| `admin` | Create, edit and delete users and stores, assign owners, see all ratings and dashboard totals |

Roles are enforced by an `authorize(...)` middleware on the API (`server/src/middlewares/authMiddleware.js`).

## What you can do

- **Sign up and log in** with a JWT. Passwords are hashed with bcryptjs. A signup requires a name of 10 to 60 characters, a valid email, an address of up to 400 characters, and a password of 8 to 16 characters with at least one capital letter and one special character (Joi on the server, a validator on the client).
- **Rate a store.** One rating from 1 to 5 per user per store, enforced by a unique index on `(userId, storeId)`. Update or delete it later.
- **Search, filter and sort** the store and user tables.
- **Admin work.** Create users with any role, create stores and assign an owner, list all ratings.
- **Dashboards.** Admin totals, store owner analytics and a user's rating history.
- **Try demo mode.** The login page has "Demo as Regular User", "Demo as Admin" and "Demo as Store Owner" buttons. They write a fake user and a `demo-token-*` token to `localStorage` and open the dashboard. The matching screens then show dummy stores built in the client.

## Architecture

```
React 19 + Vite + Redux Toolkit  ->  Express 4 REST API  ->  MySQL (Sequelize, tables created on start)
  axios, React Router 6               Joi validation, JWT, morgan logging
```

| Path | What it holds |
|---|---|
| `server/src/models` | `User` (roles `admin`, `user`, `store_owner`), `Store`, `Rating` |
| `server/src/routes` | `/api/auth`, `/api/users`, `/api/stores`, `/api/ratings`, `/api/dashboard` |
| `server/src/middlewares` | `authMiddleware` (`protect`, `authorize`), `validationMiddleware` (Joi schemas), `errorMiddleware` |
| `server/src/config/db.js` | Sequelize connection; `sequelize.sync({ force: false })` creates missing tables |
| `client/src` | `pages` (login, signup, store details, three dashboards), `components` (forms, tables, rating stars, layout), `redux/slices` (auth, store, user, rating), `services`, `hooks` (`useFormValidation`, `useFilter`, `useSort`) |
| `SETUP_VERIFICATION.md` | A step list for an evaluator to verify the setup |

API summary: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `PUT /api/auth/password`; users CRUD for admins; stores list, `GET /api/stores/user`, create (admin), by id; ratings `POST /api/ratings`, `GET /api/ratings/store/:storeId`, `GET /api/ratings/store/:storeId/all` (admin, owner), `DELETE /api/ratings/:id`; `GET /api/dashboard/admin` and `/store-owner`.

## Run it locally

Requires Node 18 or newer and MySQL 8.

```bash
git clone https://github.com/Reallyishan009/Store-Rating-Platform-App.git
cd Store-Rating-Platform-App

# database
mysql -e "CREATE DATABASE store_rating_db;"

# API
cd server && npm install
# create server/.env with the variables below
npm run dev                      # http://localhost:5000

# web
cd ../client && npm install
echo "VITE_API_URL=http://localhost:5000/api" > .env
npm run dev                      # http://localhost:5173
```

`server/.env`:

```
NODE_ENV=development
PORT=5000
JWT_SECRET=<a long random string>
JWT_EXPIRE=7d
DB_HOST=localhost
DB_PORT=3306
DB_NAME=store_rating_db
DB_USER=root
DB_PASSWORD=<your MySQL password>
CLIENT_URL=http://localhost:5173
```

To get the first admin, register with `"role": "admin"` in the request body. That works because the public register endpoint accepts a `role` field (see the security note under "Honest limits").

## Verify it yourself

| Command | What it does |
|---|---|
| `cd client && npm run build` | Production build (succeeds) |
| `cd client && npm run lint` | ESLint (reports 11 errors today) |
| `cd server && npm test` | Jest, which finds no test files |

Nothing here tests the API, the rating rules or the role checks, so those are unverified by automation.

## Honest limits

- **No tests.** An earlier version of this README listed a `server/tests` folder; it does not exist.
- **Demo mode is fake.** It does not talk to the server; it writes a token to the browser. Do not treat it as an authentication feature.
- **8,661 `node_modules` files are committed.** Remove them from git and ignore them. Earlier `.env` files were also committed and have since been removed from history; rotate any secret that was ever in them.
- **Privilege escalation on signup.** `POST /api/auth/register` accepts an optional `role` (`admin`, `user` or `store_owner`) from the request body and stores it (`authController.js` line 32, `validationMiddleware.js` line 29). Anyone can register as an admin. Fix this before any real use: ignore `role` on public registration and let only an admin set it.
- **No automated migrations.** Tables come from `sequelize.sync` and a schema change needs a manual step.
- **No rate limiting or `helmet`** on the API, and CORS depends on `CLIENT_URL`.
- **Client lint is red** (11 errors), and `client/src/services/demoDataService.js` is an empty file.
- **Not deployed** and never run for real users.

## What is left to do

1. Stop accepting `role` on public registration.
2. Remove `node_modules` from git and add a `.gitignore` rule.
3. Write API tests for auth, the rating rules (one per user per store, range 1 to 5) and the role checks.
4. Replace demo mode with a seed script and real demo accounts.
5. Add `helmet`, rate limiting and migrations.
6. Fix the lint errors and the empty demo file.

## How AI was used

The repository has no AI configuration files. Earlier commit trailers do not mention an assistant, so no claim is made about AI use in the original code.

## License

No license file is in the repository yet. All rights are reserved by default until one is added.
