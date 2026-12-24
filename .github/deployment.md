# Deployment setup

The GitHub Actions workflow builds pull requests targeting `main`, runs lint and build checks, and deploys production pushes and manual runs for `main` to both Vercel and Cloudflare Pages.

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

Pull request builds run lint and production-app build checks but do not deploy previews or require repository secrets. Production builds and manual runs on `main` validate the required environment values before deployment.
