# Frame in Goa

## Deploying to Vercel

Deploy this repository from its root directory. The Vercel configuration builds
the React app, serves it from `client/dist`, and runs the Express API through
`api/[...path].js`.

Before deploying, create a Vercel Blob store and a managed PostgreSQL database,
then set these Production environment variables in Vercel:

- `DATABASE_URL` — PostgreSQL connection string
- `JWT_SECRET` — a long random secret
- `BLOB_READ_WRITE_TOKEN` — Vercel Blob read/write token
- `PUBLIC_URL` — your production URL, for example `https://your-app.vercel.app`

Run `npm run prisma:push:vercel --workspace=frame-in-goa-server` and
`npm run prisma:seed --workspace=frame-in-goa-server` once against the
production database before using the app.
# goooaa
