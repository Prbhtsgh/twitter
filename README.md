# twitter

To install dependencies:

```bash
bun install
```

To run:

```bash
bun run index.ts
```

This project was created using `bun init` in bun v1.4.2. [Bun](https://bun.com) is a fast all-in-one JavaScript runtime.

# Twitter Backend

A REST API for a Twitter-style social app, built with Bun, Express, and PostgreSQL. Users can sign up, post tweets and replies, like tweets, follow each other, and read a paginated home timeline.

## Tech Stack

- **Runtime:** [Bun](https://bun.sh)
- **Language:** TypeScript
- **Framework:** Express 5
- **Database:** PostgreSQL (hosted on [Neon](https://neon.tech)), queried with raw SQL via `pg`
- **Auth:** JWT (`jsonwebtoken`) with passwords hashed using Argon2id (`Bun.password`)

## Features

- Signup and login with hashed passwords and JWT authentication
- Create, read, and delete tweets, with threaded replies
- Like and unlike tweets
- Follow and unfollow users, with followers / following lists
- Public user profiles and profile editing
- Home timeline of tweets from followed users, with cursor-based pagination
- Input validation with consistent JSON error responses and HTTP status codes

## Project Structure

```
src/
├── db/
│   ├── index.ts          # PostgreSQL connection pool
│   └── schema.sql        # Database tables
├── middlewares/
│   └── auth.middleware.ts  # JWT verification
├── models/               # SQL queries, one file per table
├── routes/               # Express routers, one file per resource
├── app.ts                # Express app and router setup
└── index.ts              # Entry point: connects to the DB and starts the server
```

## Database Design

| Table     | Purpose                                                        |
|-----------|----------------------------------------------------------------|
| `users`   | Accounts and profile info                                      |
| `tweets`  | Tweets and replies (a reply points to its parent tweet)        |
| `follows` | Who follows whom (many-to-many between users)                  |
| `likes`   | Which user liked which tweet (many-to-many, users and tweets)  |

Foreign keys use `ON DELETE CASCADE` so that deleting a user or tweet cleans up related rows. Constraints such as `UNIQUE`, `CHECK`, and composite primary keys enforce data rules at the database level.

## Getting Started

### Prerequisites

- [Bun](https://bun.sh) installed
- A PostgreSQL database (for example, a free [Neon](https://neon.tech) project)

### 1. Clone and install

```bash
git clone https://github.com/Prbhtsgh/twitter.git
cd twitter
bun install
```

### 2. Set up environment variables

Create a `.env` file in the project root:

```env
PORT=8000
DATABASE_URL=postgresql://user:password@host/dbname?sslmode=require
JWT_SECRET=your-long-random-secret
```

Bun loads `.env` automatically, so no extra package is needed.

### 3. Create the tables

Run the SQL in `src/db/schema.sql` against your database (for example, in the Neon SQL editor or with `psql`).

### 4. Start the server

```bash
bun run dev
```

The API runs at `http://localhost:8000`.

## API Overview

All endpoints are prefixed with `/api/v1`. Protected endpoints require the header:

```
Authorization: Bearer <token>
```

| Method | Endpoint                       | Auth | Description                          |
|--------|--------------------------------|------|--------------------------------------|
| POST   | `/auth/signup`                 |      | Create an account                    |
| POST   | `/auth/login`                  |      | Log in and receive a JWT             |
| GET    | `/auth/me`                     | ✅   | Get the logged-in user's profile     |
| POST   | `/tweets`                      | ✅   | Create a tweet or reply              |
| GET    | `/tweets/:id`                  |      | Get a tweet                          |
| GET    | `/tweets/:id/replies`          |      | Get replies to a tweet               |
| DELETE | `/tweets/:id`                  | ✅   | Delete your own tweet                |
| POST   | `/tweets/:id/like`             | ✅   | Like a tweet                         |
| DELETE | `/tweets/:id/like`             | ✅   | Unlike a tweet                       |
| GET    | `/users/:username`             |      | Get a public profile                 |
| PATCH  | `/users/me`                    | ✅   | Update your display name and bio     |
| GET    | `/users/:username/tweets`      |      | Get a user's tweets                  |
| GET    | `/users/:username/followers`   |      | Get a user's followers               |
| GET    | `/users/:username/following`   |      | Get who a user follows               |
| POST   | `/users/:username/follow`      | ✅   | Follow a user                        |
| DELETE | `/users/:username/follow`      | ✅   | Unfollow a user                      |
| GET    | `/timeline`                    | ✅   | Home timeline (paginated)            |

### Pagination

`GET /timeline` uses cursor-based pagination:

- `limit` (optional): tweets per page, 1–50, default 20
- `cursor` (optional): the `next_cursor` value from the previous response

The response includes `next_cursor`, which is `null` on the last page. Cursors stay stable even when new tweets are posted, unlike offset-based pagination.

## License

MIT