# PulseWorks AI

A responsive team workspace dashboard built with React, Vite, and Zod.

## Getting started

1. Copy `.env.example` to `.env` and adjust the values if needed.
2. Run `npm install`.
3. Run `npm run dev` and open the local URL printed by Vite.

The task creation form validates its input in the browser with a strict Zod
schema. The dashboard currently uses in-memory sample data, with separate
Tasks, Analytics, and Settings workspace pages.

The Analytics page calculates workspace metrics from local task data. Its
optional daily quote is fetched read-only from `https://dummyjson.com/quotes/random`;
the request sends no workspace data or credentials, uses a timeout, and validates
the response before displaying it. The quote remains unavailable when the
external service cannot be reached.

## PulseWorks API

The MongoDB-backed Express API is in `pulseworks-backend/` and runs separately
from the demo dashboard:

1. Start MongoDB locally or provide a MongoDB connection string.
2. Copy `pulseworks-backend/.env.example` to `pulseworks-backend/.env` and set
   `MONGODB_URI`, `PORT`, the allowed `FRONTEND_ORIGIN`, and your Cloudinary
   cloud name, API key, and API secret.
3. Run `npm install` and `npm run dev` from `pulseworks-backend/`.

The API uses Helmet security headers, restricts browser CORS to
`FRONTEND_ORIGIN` (comma-separated origins are supported), validates and
sanitizes JSON payloads, and returns consistent global errors. CRUD resources
are available at `/api/tasks` and `/api/users`; each supports collection GET
and POST plus item GET, PATCH, and DELETE. Task `assignee` values are MongoDB
User IDs. `GET /api/health` is available for health checks. The existing
frontend continues to use its local sample data.

Task image attachments can be uploaded to
`POST /api/tasks/:id/attachments` as `multipart/form-data` with one `image`
field. JPEG, PNG, GIF, WebP, and AVIF files up to 5 MB are accepted. Images are
stored in Cloudinary, and their HTTPS URL and file metadata are saved on the
MongoDB task document and returned in the response. Cloudinary credentials
must be configured in the backend environment; do not put them in frontend
code or commit them. The current dashboard uses local sample tasks, so this
API upload endpoint is for MongoDB-backed tasks and is not yet wired to the
demo task form.
"# pulse_work_ai" 
