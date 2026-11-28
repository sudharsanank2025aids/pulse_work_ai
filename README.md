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
"# pulse_work_ai" 
