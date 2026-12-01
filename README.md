# Municipal Zoning Services Portal

**Local Government Unit of Tudela, Misamis Occidental, Philippines**

A modern, responsive web portal for the Municipal Zoning Office built with **React + Vite + Tailwind CSS + Leaflet**, backed by **Supabase** (PostgreSQL, Row Level Security, Storage, and Auth) and configured for automated deployment to **GitHub Pages**.

---

## Features

- **Public Portal**: Homepage, About (with editable LGU placeholders), Zoning Services, Printable Requirements Checklist, Fee Schedule & Configurable Fee Calculator, Online Application with Document Uploads, Reference + Email Verified Application Tracking, Interactive Leaflet Zoning Map (QGIS GeoJSON ready), Announcements, and Contact Page.
- **Protected Admin Dashboard**: Staff-only authentication, application overview metrics, search & status filtering, document review via short-lived signed URLs, status updates with full audit trail, and CRUD management for services, requirements, fee rules, announcements, and staff roles (`Administrator` / `Zoning Staff`).
- **Security**: Strict PostgreSQL RLS, private Supabase Storage bucket for applicant documents, `SECURITY DEFINER` RPCs for safe public submission and reference+email tracking, and zero `service_role` keys in client code.

---

## Local Development Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```
   *(On Windows PowerShell if script execution policy blocks `npm`, run `npm.cmd install`.)*

2. **Configure environment variables**:
   ```bash
   cp .env.example .env
   ```
   Fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` from your Supabase project's **Settings → API Keys**. Use the URL as plain text (for example, `https://your-project.supabase.co`), not as a Markdown link. Never commit `.env` or add `service_role` keys.

3. **Start the development server**:
   ```bash
   npm run dev
   ```

4. **Build for production**:
   ```bash
   npm run build
   ```

---

## Supabase Database & Storage Setup

See [supabase/README.md](./supabase/README.md) for step-by-step instructions to run:
1. `supabase/schema.sql` — Tables, constraints, and triggers
2. `supabase/policies.sql` — Row Level Security (RLS), private storage bucket, and secure RPCs
3. `supabase/seed.sql` *(optional)* — Initial services and fee schedule rules

---

## GitHub Pages Deployment

The repository includes `.github/workflows/deploy.yml` configured for GitHub Pages with `HashRouter` (preventing 404s on page refresh) and automatic repository `VITE_BASE_PATH` injection.

1. Create a GitHub repository and push this project to the `main` branch:
   ```bash
   git init
   git add .
   git commit -m "Initial Municipal Zoning Services Portal"
   git branch -M main
   git remote add origin https://github.com/<your-org-or-user>/zoning-services-portal.git
   git push -u origin main
   ```
2. In your GitHub repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Open **Settings → Secrets and variables → Actions** and add repository secrets:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`

   These can be added as either Actions secrets or Actions variables. The workflow also accepts the legacy `VITE_SUPABASE_ANON_KEY` name.
4. Push any commit to `main` (or run the workflow manually from the **Actions** tab) to build and publish to `https://<your-org-or-user>.github.io/<repo-name>/`.

---

## Important Content & Fee Disclaimers

- All LGU contact details, office hours, personnel names, processing times, and map zoning boundaries are **placeholders** until officially supplied and confirmed by the Municipal Zoning Office of Tudela.
- Fee calculations are **estimates** based on the initial schedule and remain subject to official verification and assessment by the Municipal Zoning Office.
