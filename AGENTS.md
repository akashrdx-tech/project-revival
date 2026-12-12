<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Admin access is a single shared login checked on the server against the `ADMIN_USERNAME` / `ADMIN_PASSWORD` secrets, kept in an encrypted httpOnly cookie session (`src/lib/admin-session.server.ts`). Why: the owner wants username + password only, no accounts.
- Media writes go through server functions that call `requireAdmin()` and then the service-role client; the `media` table stays read-only to browsers. Why: the admin is not a database user, so RLS cannot identify them.
- Player state, search text and type filter on `/` live in URL search params (`play`, `q`, `type`). Why: shareable links to a playing item.
- Next.js/Vercel were requested but the project runs on TanStack Start with Lovable hosting. Why: the only supported stack here.
