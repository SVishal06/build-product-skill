# 3. Backend and data

## API shape

- **One wrapper around every route** handles sign-in, same-origin checks and errors, so handlers hold
  only business logic. Every error is `{ "error": "a sentence the user can read" }` with the right
  status; details go to the server log only.
- **Refuse writes from other sites.** Reject POST, PUT, PATCH and DELETE when `Sec-Fetch-Site` is `cross-site`; if that header is
  missing, compare `Origin` with the site's own. `SameSite=Lax` alone is not enough. A GET never changes data.
  (checked 2027-01, OWASP)
- **Validate every input on the server,** including size limits, ids and page numbers. Use Zod in
  TypeScript and Pydantic in Python.
- **Screen and API must agree on ids.** A screen that sent names where the API expected ids got an all-zero result
  with no error. Share types, and reject unknown values loudly.
- **Version the API a phone app uses** (`/api/app/v1`), because old app versions stay installed.
- **Lists are paginated** with a maximum size.
- **Load related rows in a fixed number of queries,** never one per row.

## Data rules

- **Put the rules in the database too:** foreign keys, unique keys, and checks such as `stock >= 0`.
- **Stock, seats, money and status changes happen in one transaction** and fail if the value changed underneath.
- **Compare money in whole paise or cents,** never as decimals.
- **Write allowed status changes as a table,** for example PENDING to CONFIRMED or CANCELLED.
- **Unknown is not zero.** "Not counted yet" is null.
- **Keep a history row for changes people will ask about later,** such as stock.
- **Use migrations** on any database holding real data.
- **Real data needs a backup you have restored once.** Neon's free plan can only go back 6 hours. Before launch, agree on a
  daily dump or a paid plan. (checked 2027-01)
- **Never seed or reset a real database.** Reset scripts need an explicit flag.

## Bulk import

Preview first, listing bad rows with reasons. Nothing saves until confirmed, then all of it saves or
none. Running it twice must not duplicate. Match the user's real file.

## Outside services

- **Set a timeout, and plan for failure.** For AI models keep an ordered fallback list in an env var;
  on 503 or timeout try the next.
- **Keep the provider behind one small interface,** because providers get swapped mid-project.
- **Retries must be safe to repeat.** An upload that fails on retry because the file already exists is a common bug.
- **Free map and geocoding services** need a User-Agent, caching and about one request per second, from
  the server.
