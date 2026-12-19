# TaskFlow

TaskFlow is a role-scoped task and organization management application for company workspaces. It supports company registration with GSTIN verification, employee invitations via SMTP, reporting-line hierarchy, departments, and task tracking.

## Tech Stack

- Frontend: React, Vite, Tailwind CSS, React Router, Zustand, React Hook Form, Zod, Recharts
- Backend: Node.js, Express, Prisma, PostgreSQL (Neon), Nodemailer

## Setup

1. Install dependencies in both folders:
   ```bash
   cd backend && npm install
   cd ../app && npm install
   ```
2. Copy `backend/.env.example` to `backend/.env` and fill in your values. Create `app/.env` with `VITE_API_URL` and `VITE_API_BASE_URL`, and ensure root `.env.local` has your Neon `DATABASE_URL` and `DATABASE_URL_UNPOOLED`.
3. Generate the Prisma client and push the schema:
   ```bash
   cd backend
   npx prisma generate
   npx prisma db push --config prisma7.config.ts
   ```
4. Run the backend:
   ```bash
   cd backend
   npm run dev
   ```
5. Run the frontend:
   ```bash
   cd app
   npm run dev
   ```

## Environment Variables

Backend (`backend/.env` / root `.env.local`):
- `PORT` - Express server port (default `5000`)
- `NODE_ENV` - `development` or `production`
- `DATABASE_URL` - PostgreSQL pooled connection string
- `DATABASE_URL_UNPOOLED` - PostgreSQL direct connection string for Prisma migrations
- `JWT_SECRET` - Secret used to sign session cookies
- `CLIENT_URL` - Allowed frontend origin for CORS (e.g. `http://localhost:5173`)
- `COOKIE_SAME_SITE` - Cookie SameSite policy (`lax` for local HTTP, `none` for cross-origin HTTPS)
- `SANDBOX_BASE_URL` - Sandbox.co.in API base URL
- `SANDBOX_API_KEY` - Sandbox.co.in API key
- `SANDBOX_API_SECRET` - Sandbox.co.in API secret
- `SANDBOX_API_VERSION` - Sandbox.co.in API version (`1.0.0`)
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` - SMTP settings for employee invite emails

Frontend (`app/.env`):
- `VITE_API_URL` - Backend root URL (e.g. `http://localhost:5000`)
- `VITE_API_BASE_URL` - Backend API v1 URL (e.g. `http://localhost:5000/api/v1`)
