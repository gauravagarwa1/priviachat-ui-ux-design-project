# PriviaChat — Privacy-First Messaging UI Prototype

PriviaChat is a responsive messaging interface prototype exploring a privacy-oriented contact and chat experience. This repository currently contains a React frontend and UI flows; it should not be presented as a production messaging service or as independently audited end-to-end encryption.

## Screens and flows

- Authentication screen
- Chats list and individual chat view
- QR-code contact flow
- Chat folders
- Profile and settings screens
- Protected client-side routes for signed-in demo state

## Technology

| Area | Stack |
| --- | --- |
| Frontend | React 18, TypeScript, Vite |
| Routing and state | React Router, Zustand |
| UI | Tailwind CSS, shadcn/ui, Radix UI, Lucide |
| Forms and validation | React Hook Form, Zod |
| Data/query utilities | TanStack Query |
| Supabase client | `@supabase/supabase-js` (configured through Vite environment variables) |

## Run locally

Requirements: Node.js and npm.

```bash
git clone https://github.com/gauravagarwa1/priviachat-ui-ux-design-project.git
cd priviachat-ui-ux-design-project
npm install
```

Create a local environment file from the template:

```bash
cp .env.example .env
```

Set your own Supabase project values in `.env`, then start the Vite development server:

```bash
npm run dev
```

Useful scripts:

```bash
npm run build
npm run lint
npm run preview
```

## Environment variables

```env
VITE_SUPABASE_PROJECT_ID=your-project-id
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
```

Vite exposes `VITE_*` variables to browser code. A Supabase publishable/anon key is designed to be client-visible, but access to data must still be protected with correct Row Level Security (RLS) policies and least-privilege database rules. Never put a Supabase service-role key or other server secret in a `VITE_*` variable or commit it to Git.

## Project status and security scope

This repository demonstrates the front-end screens and client-side route/state structure. A protected client-side route is not a substitute for server-side authorization. Before treating this as a real messaging product, implement and test identity, message persistence, delivery, abuse prevention, server-side authorization, privacy controls, and an independently reviewed cryptographic design.

## Browser screenshot

This is a real Chromium capture of the current React sign-in interface, rendered in CI with placeholder Supabase configuration. The UI is a prototype; the screenshot does not demonstrate real SMS delivery, message transport, or end-to-end encryption.

![PriviaChat sign-in screen](docs/screenshots/01-priviachat-auth-screen.png)

No production deployment URL is verified in this README.

## Repository

[View the source code](https://github.com/gauravagarwa1/priviachat-ui-ux-design-project)
