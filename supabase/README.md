# Supabase Setup Guide

1. Create a new project in [Supabase](https://supabase.com/).
2. Open the **SQL Editor** in your Supabase project dashboard.
3. Run `schema.sql` first to create all tables, indexes, and triggers.
4. Run `policies.sql` next to enable Row Level Security (RLS), create the private `application-documents` storage bucket, and configure secure RPC functions (`submit_zoning_application` and `track_application`).
5. Create the initial Administrator account:
   - In Supabase Dashboard, go to **Authentication → Users → Add User** and create a staff user with email & password.
   - Copy the generated User UUID.
   - Run the following SQL (replace values with the real user ID, name, and email):
     ```sql
     insert into public.profiles (id, full_name, email, role)
     values ('USER_UUID_HERE', 'Municipal Zoning Administrator', 'admin@example.gov.ph', 'Administrator');
     ```
6. Copy `.env.example` to `.env` in the project root and paste your **Project URL** (`VITE_SUPABASE_URL`) and **publishable key** (`VITE_SUPABASE_PUBLISHABLE_KEY`) from **Settings → API Keys**. Use the URL as plain text, not as a Markdown link.
   - **Never** put the `service_role` key in `.env` or any frontend file.
