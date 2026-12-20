# Admin Portal System Design

## Purpose and Current Scope

The Admin Portal lives under `/admin` in the existing Vue application. It provides a separate workspace shell for future management features while the public Portfolio continues to use its own Home and Detail layouts. Authentication is provided by an independent service at `https://api.adamtseng.com`; the Portfolio FastAPI content service in this repository does not implement Admin authentication.

Currently implemented: a login page, protected Overview route, Admin Header and Sidebar, session token handling, and logout. The Overview contains only its title and the subtitle “Website traffic and analytics.” Analytics requests, charts, metric cards, content management, profile data, refresh tokens, and server-side logout are not implemented. The login UI has been tested and approved; it is the visual reference for future Admin work.

## Architecture and Ownership

- **Application shell:** `App.vue` selects the Admin render outlet from route metadata. It does not own Admin page state or login behavior.
- **Admin Layout:** `AdminLayout.vue` composes the Header, Sidebar, main region, and child `RouterView`. The Header and Sidebar are currently markup within this Layout, not standalone components. The Header owns the logout action; the Sidebar owns its Overview navigation link and active styling.
- **Views:** `AdminLoginView.vue` owns form values, password visibility, pending state, error messages, and login submission. `AdminOverviewView.vue` owns its page content. Future pages should keep page-specific loading and interaction state in their own Views.
- **Feature components:** introduce a focused Admin component when a distinct presentation or interaction responsibility emerges. Share one only after multiple real consumers need the same behavior.
- **Authentication composable:** `useAuth.js` is the single owner of reactive access-token state and browser-session persistence. Guards, login, and logout use it rather than maintaining separate token copies.
- **Admin API facade:** `adminApi.js` owns authentication transport and the request helper for future authenticated Admin calls. It remains separate from `contentApi.js`, which serves public Portfolio content. Public Portfolio requests never receive the Admin bearer token.

Keep Admin functionality within its feature boundary. Do not add a global store without a demonstrated cross-feature requirement, and do not move page state into the application shell.

## Routing and Authentication

The router defines `/admin/login` as a standalone public View, `/admin` as a redirect to `/admin/overview`, and `/admin/overview` as a child of the protected Admin Layout. `App.vue` uses `admin-login` or `admin` layout metadata to render these routes outside the public shell. The public sidebar contains no Admin link. Admin navigation uses Vue Router; the Sidebar currently exposes only Overview. The router excludes Admin navigation from public website-visit tracking.

Before protected navigation, the router calls `getToken()`. Missing or locally expired tokens redirect to `/admin/login`; an authenticated visit to the login route redirects to `/admin/overview`. Successful login replaces the route with Overview. Logout clears the token and replaces the route with the login page.

The login facade sends JSON `account_name` and `password` to `POST /auth/login` at the external Admin API origin. `VITE_ADMIN_API_BASE` may override the build-time origin; otherwise it defaults to `https://api.adamtseng.com`. The response must provide a nonempty string `access_token` and a case-insensitive `bearer` `token_type` before the login View stores the token. Passwords are never persisted. Login HTTP 401 produces an invalid-credentials message; network errors, other server responses, and malformed success responses produce separate errors in the form. Pending state disables duplicate submissions.

`useAuth` stores the token in memory and `sessionStorage` under `admin_access_token`, allowing reloads within the browser session. It checks a recognizable JWT `exp` claim when the token is read; an opaque token or an undecodable payload is not rejected by this local check. The client does not validate signatures or continuously monitor expiration. `adminRequest()` is available for future protected calls, attaches `Authorization: Bearer <token>`, and clears the session and navigates to login on an HTTP 401. No current Admin page calls `adminRequest()`.

Frontend guards control navigation only. They do not prove token authenticity or protect backend resources; the external service must enforce authorization. A stored token can still be invalid or revoked until a protected request receives a 401. The code assumes no refresh, token-validation, user-profile, or server logout endpoint.

## Approved UI Foundation

The Admin UI uses the existing Portfolio palette and global CSS variables: `--site-bg` (`#0c1a2b`), `--site-text`, and `--site-secondary`. Bootstrap and Bootstrap Icons are already loaded by the frontend. Admin-specific selectors remain in `admin.css`; avoid a separate design system, heavy shadows, glass effects, gradients, or decorative elements.

The login View centers a maximum 420px composition on the navy page. A shield icon, small Adam Tseng label, centered “Admin Portal” heading, and muted subtitle sit above a slightly lighter `#122238` form surface with a subtle border and 12px radius. The card uses comfortable padding and measured vertical gaps. Labeled inputs are 46px tall with leading icons, navy fill, subtle borders, blue focus treatment, and clear disabled and error states. The password eye is a button inside its input. The full-width blue Sign In button is visually distinct from the fields and displays a spinner while pending. Errors appear above the fields with an icon and restrained red surface. The Back to Portfolio link and small copyright line sit below the card.

The authenticated shell uses a simple Header divider, a 220px Sidebar, blue active navigation, and an uncluttered main area. The generic “Admin account” indicator does not imply profile information from the API. At widths up to 768px, the Sidebar becomes a horizontal section below the Header and login padding tightens. Preserve keyboard-operable form submission, visible focus, semantic labels, password-toggle state, accessible error text, and reduced-motion consideration.

Future components should extend this visual language without claiming that they already exist:

- **Page headings and sections:** use clear hierarchy, muted supporting text, consistent main-area spacing, and quiet dividers.
- **Metric cards:** use restrained navy surfaces, subtle borders, readable labels and values, and responsive grouping without ornamental effects.
- **Charts:** use the existing blue palette with legible axes, labels, and accessible summaries; reserve space for loading, empty, and error states.
- **Tables:** prioritize scanability, readable row separation, keyboard access, and narrow-screen handling without horizontal page overflow.
- **Filters and search:** follow the login input height, border, and focus treatment; keep controls close to the data they affect.
- **Forms and dialogs:** use explicit labels, clear actions and validation, a visible focus path, and sensible mobile sizing.
- **Notifications:** use concise, readable feedback with appropriate semantics; do not rely on color alone.

These are development guidelines, not implemented dashboard features.

## Maintenance and Documentation Ownership

Update this document when Admin architecture, authentication responsibilities, or UI conventions change. Keep runtime flow detail in `DATAFLOW.md`, exact file inventories in `structure.md`, whole-project context in `overview.md`, and shared frontend principles in `FRONTEND.md`. API contract details belong to the external service's own contract; this document records only the integration behavior implemented here. Preserve the approved login design as the baseline for new Admin pages.
