# Locus API Test Task

TypeScript Express API that implements `/locus` with JWT authentication, TypeORM models, Swagger docs, and basic tests.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create `.env` from `.env.example` and set `JWT_SECRET`.

3. Run the API:

```bash
npm run dev
```

Swagger UI: `http://localhost:3000/docs`

## Default Users

| Username | Password | Role |
| --- | --- | --- |
| admin | admin123 | admin |
| normal | normal123 | normal |
| limited | limited123 | limited |

## Endpoints

### `POST /auth/login`

Returns a JWT token.

### `GET /locus`

Query parameters:

- `id` (comma-separated integers)
- `assemblyId` (string)
- `regionId` (comma-separated integers)
- `membershipStatus` (string)
- `sideload` = `locusMembers`
- `limit` (default 1000, max 5000)
- `offset` (default 0)
- `sortBy` = `id | assemblyId | locusName | publicLocusName | locusStart | locusStop | memberCount`
- `sortOrder` = `asc | desc`

Role rules:

- `admin`: full access, can sideload members.
- `normal`: only `rnc_locus` data, no sideload, no member filters.
- `limited`: results restricted to `regionId` in `(86118093, 86696489, 88186467)`.

## Tests

```bash
npm test
```
