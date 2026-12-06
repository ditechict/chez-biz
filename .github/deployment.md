# Deployment setup

The GitHub Actions workflow builds pull requests targeting `main` and deploys production to both Vercel and Cloudflare Pages after pushes to `main`.

## GitHub repository secrets

Configure these under **Settings → Secrets and variables → Actions**:

| Secret | Purpose |
| --- | --- |
| `VITE_SUPABASE_URL` | Supabase project URL embedded in the frontend build |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key embedded in the frontend build |
| `CLOUDFLARE_API_TOKEN` | Cloudflare API token with permission to deploy Pages projects |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare account that owns the Pages project |
| `CLOUDFLARE_PAGES_PROJECT_NAME` | Existing Cloudflare Pages project name |
| `VERCEL_TOKEN` | Vercel deployment token |
| `VERCEL_ORG_ID` | Vercel team or account ID |
| `VERCEL_PROJECT_ID` | Existing Vercel project ID |

Use the Supabase publishable key only; never put a service-role key in frontend or GitHub build variables.

## Provider setup

- Create the Cloudflare Pages project before the first workflow run. The workflow uploads the Vite `dist/` output; the SPA fallback is provided by `public/_redirects`.
- Link the Vercel project to this repository's Vite app and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in its Production environment. The workflow supplies organization/project IDs to the Vercel CLI and deploys the source on `main`.
- If Vercel Git integration is enabled, disable its automatic production deployment to avoid duplicate deployments; GitHub Actions owns production deploys.
- Set Supabase authentication's allowed redirect URLs for both production domains and any preview domains in use.

Pull requests run the app build but do not deploy previews. Production builds fail early if the GitHub Supabase secrets are missing.
