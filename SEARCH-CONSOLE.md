# Google Search Console Performance

Open **Tools → Performance** in the admin panel. The report uses one verified Google Search Console property and requests read-only access. Local users with the SEO permission can read the report. Only a workspace administrator can connect or reconnect Google.

## Google Cloud setup

1. Enable the Google Search Console API in your Google Cloud project.
2. Configure the Google OAuth consent screen. If the app is in Testing, add the Google account that has access to the Search Console property as a test user. Google can expire refresh tokens for external apps in Testing after seven days.
3. Create a **Web application** OAuth client and enter the exact callback URL for the deployment under Authorized redirect URIs.
4. Copy the property identifier from Search Console. Use `sc-domain:example.com` for a Domain property, or an exact URL such as `https://www.example.com/` for a URL-prefix property. Preserve its scheme and trailing slash.

See the [Google OAuth web server guide](https://developers.google.com/identity/protocols/oauth2/web-server) and [Search Analytics API reference](https://developers.google.com/webmaster-tools/v1/searchanalytics/query).

## Server configuration

| Variable | Value |
| --- | --- |
| `GSC_PROPERTY` | Exact verified Search Console property identifier |
| `GSC_CLIENT_ID` | Google Web application OAuth client ID |
| `GSC_CLIENT_SECRET` | Google Web application OAuth client secret |
| `GSC_APP_ORIGIN` | Exact admin frontend origin, such as `http://localhost:3000` |
| `GSC_REDIRECT_URI` | Exact Google callback shown below |
| `GSC_ENCRYPTION_KEY` | Separate random 32-byte key encoded as 64 hex characters |

Generate an encryption key privately with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Use a separate key for each deployment and retain it across restarts. Rotating the key, changing the property, or changing the OAuth client ID requires reconnection. Store credentials without a `VITE_` prefix. Google returns the refresh token through the server-side exchange, so there is no refresh token environment variable to populate.

### Local Node and SQLite

Save the six variables in the ignored `.env.search-console.local` file. For the Vite URL `http://localhost:3000`, set `GSC_REDIRECT_URI` to `http://localhost:3000/api/admin/search-console/callback` and register that URL in Google Cloud. Use the same hostname consistently when opening the admin, then start the existing API with `node --env-file=.env.search-console.local server/index.js` and run Vite as usual. The existing SQLite `meta` table stores the encrypted grant without a SQLite schema migration.

### Supabase cloud

Apply the [connection storage migration](supabase/migrations/20261128000300_portfolio_search_console_connection.sql) to your connected project. The single-row table stores the encrypted grant and has no anonymous or authenticated Data API grants. Set the same six settings as Supabase **Edge Function Secrets**, using the deployed admin origin and the following callback URL pattern.

```text
https://<project-ref>.supabase.co/functions/v1/search-console/callback
```

Deploy the directory with `supabase functions deploy search-console --project-ref <project-ref>`. The function validates Supabase Auth and the existing `portfolio_admin` claim for all protected actions. The Google callback uses encrypted, expiring OAuth state and does not require a Supabase token. The function uses Supabase's built-in server key only for encrypted server storage. Existing CMS Auth, Storage and publishing policies continue to apply.

For either deployment, open **Tools → Performance**, select **Connect Google Search Console**, and authorize the account with permission to view the configured property. If Google revokes access, use **Reconnect Google Search Console**.

## Report behavior

Dates and hourly labels follow Google's Pacific reporting timezone. The 24-hour view uses the hourly API and can contain preliminary data. The daily data also includes preliminary results where Google returns them. Weekly buckets start on Monday. Weekly and monthly CTR use total clicks divided by impressions, and average position is weighted by impressions. Google controls row completeness and may omit some queries and other rows. The hourly breakdown scans up to 10,000 upstream rows before grouping, marks possible truncation, and omits Search appearance because Google requires that dimension to be queried on its own. Google News and Discover do not report search query or position data here. The CSV contains the displayed totals, trend data, and current breakdown page with the active property, dates, and filters.
