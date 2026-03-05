# Next.js + MinIO + SQLite Starter (Extended)

Includes:
- User login (NextAuth Credentials)
- SQLite DB via Prisma
- Folders
- Gallery (photos + videos)
- Videos-only page
- Share links: /share/:token
- Download endpoint: /api/files/:id/download (redirects to signed URL)

## Setup

1) Copy env file:
```bash
cp .env.example .env.local
```

2) Install deps:
```bash
npm install
```

3) Create DB tables:
```bash
npx prisma migrate dev --name init
```

4) Seed a default login user:
- Email: admin@local.test
- Password: Admin123!

Run:
```bash
node scripts/seed.mjs
```

5) Start:
```bash
npm run dev
```

Open:
- http://localhost:3000/login
- http://localhost:3000/upload
- http://localhost:3000/gallery
- http://localhost:3000/videos

## Notes
- For MinIO, `forcePathStyle: true` is required (already set).
- For browser uploads, MinIO bucket needs CORS if you see cross-origin errors.
