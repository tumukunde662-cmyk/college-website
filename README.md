# college-website
full-stack developer passionate about building web and mobile applications

# St Augustine College Website

## Supabase setup

1. Create a project at https://supabase.com.
2. Open **SQL Editor** and run `supabase/migrations/202612110001_create_registrations.sql`.
3. In **Project Settings → API**, copy the Project URL and service-role key.
4. In the Netlify dashboard, open **Site configuration → Environment variables** and add:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`

The service-role key is server-only and must never be added to HTML or client JavaScript.

## Registration email setup

Add these Netlify environment variables:

- `GMAIL_USER`: Gmail account used to send email
- `GMAIL_APP_PASSWORD`: Gmail app password for that account
- `EMAIL_TO`: notification address, for example `tumukunde662@gmail.com`
- `EMAIL_FROM`: optional sender address

Redeploy the site after changing the variables. A submitted registration is first saved to Supabase, then emailed to `EMAIL_TO` with a CSV attachment. The CSV and email exclude the student's personal password.

Without Supabase variables, the server uses the local SQLite database in `data/school.db`; that local database is not suitable as persistent storage on Netlify.
