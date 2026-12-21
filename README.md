# RepList access site

The site checks whether a Repblox username exists and then grants a signed, 10-minute download permission. It has no user accounts and does not prove username ownership.

## Vercel setup

1. Import this folder as the Vercel project.
2. Connect a **private** Vercel Blob store and upload the extension ZIP.
3. Set `EXTENSION_BLOB_PATH` to the ZIP pathname and `ACCESS_TOKEN_SECRET` to a cryptographically random secret of at least 32 bytes. Generate one with `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"`.
4. Deploy or redeploy. The ZIP is streamed from private Blob storage only after a successful username lookup.

For local development, copy `.env.example` to `.env`, set the values, and run `npm install` followed by `npm run dev`. Local Blob access also needs `BLOB_READ_WRITE_TOKEN`.
