# RepList username download

A small Vercel website that checks whether a Repblox username exists and then grants a short-lived download permission for the RepList extension. It has no website accounts or database. Username verification only confirms that the username exists; it does not prove that the visitor owns that account.

## Deploy to Vercel

1. Import this `Website` folder as a GitHub repository/project in Vercel.
2. Create a **private** Vercel Blob store, connect it to the project, and upload the extension ZIP.
3. Add these Vercel environment variables:
   - `EXTENSION_BLOB_PATH`: the exact pathname of the uploaded ZIP.
   - `ACCESS_TOKEN_SECRET`: a cryptographically random secret of at least 32 bytes. Generate one with `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"`.
4. Deploy or redeploy the project.

The download API streams the ZIP from private Blob storage only after a successful username lookup. It never gives the browser a public Blob URL. The signed, HTTP-only download permission expires after 10 minutes.

## Local development

Copy `.env.example` to `.env`, set `ACCESS_TOKEN_SECRET` and `EXTENSION_BLOB_PATH`, and provide `BLOB_READ_WRITE_TOKEN` for private Blob access outside Vercel. Then run:

```powershell
npm.cmd install
npm.cmd run dev
```

The `dev` script runs Vercel's local runtime so the same serverless functions are exercised locally.

## Security notes

- Keep all environment variables and extension archives out of source control.
- The Repblox lookup is performed by the server, including Repblox's CSRF-token and cookie retry; no Repblox credentials are collected.
- A username lookup checks existence, not ownership. Anyone who knows a valid username can use it to receive a download permission.
- Direct requests to `/api/download` are rejected unless the browser has a valid, unexpired, server-signed permission cookie.
- The website is independent of the RepList browser extension.
