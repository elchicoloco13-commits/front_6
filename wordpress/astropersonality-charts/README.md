# Astropersonality Natal Charts WordPress plugin

The React app registers accounts and stores charts through the `astro/v1` REST
routes. Copy this directory into the shared WordPress backend's
`wp-content/plugins/` directory and activate **Astropersonality Natal Charts**
before deploying the React app.

Enable **Settings → General → Membership → Anyone can register** in WordPress
to allow account creation. The registration route creates subscriber accounts
only; login is handled by the existing JWT authentication plugin.

The existing JWT authentication plugin must continue to authenticate
`Authorization: Bearer <token>` requests to the WordPress REST API. The plugin
creates a private chart table on activation. Every read, edit and delete is
scoped to `get_current_user_id()`; client-supplied user IDs are never used.
Chart creation is serialized per user with a MySQL advisory lock, so the
five-chart limit is enforced by WordPress even when requests arrive together.

Routes:

- `POST /wp-json/astro/v1/register`
- `GET /wp-json/astro/v1/charts`
- `POST /wp-json/astro/v1/charts`
- `GET /wp-json/astro/v1/charts/{id}`
- `PUT /wp-json/astro/v1/charts/{id}`
- `DELETE /wp-json/astro/v1/charts/{id}`

The location search uses OpenStreetMap Nominatim. The browser sends the
location text only for geocoding; chart details are stored in the user's
WordPress chart table, not in browser storage.
