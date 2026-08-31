# Vue Static Site Demo (Bootstrap 5 + Vue Router + AWS S3)

A basic Vue 3 project scaffold that builds to a fully static bundle, suitable
for hosting on an AWS S3 static-website bucket.

## Stack

- **Vue 3** (`<script setup>` SFCs)
- **Vue Router 4** using `createWebHashHistory()` (works on plain S3 hosting,
  no server rewrite rules required)
- **Bootstrap 5** (CSS + JS bundle) for styling and interactive components
  (collapse, accordion, tabs, modals)
- **Vite** as the build tool

## Project structure

```
public/
  data/                 # JSON "APIs" served as static files
    common-links.json
    faqs.json
    gallery.json
  templates/reply/      # HTML partials loaded via v-template-url (see below)
src/
  assets/styles/         custom.css        - overrides on top of Bootstrap
  components/            AppHeader.vue     - nav + 3 modal-triggering icons
  composables/            useFetch.js      - reusable local/remote JSON fetch helper
  directives/             templateUrl.js   - Angular-style templateUrl directive
  router/                 index.js         - the 5 routes
  views/
    Home.vue
    CommonLinks.vue       - collapsible cards (Bootstrap "panels")
    CommonReply.vue       - 3 tabs, each with a 4-item accordion
    Faqs.vue              - 5 topics, each a card with its own accordion
    Gallery.vue           - dynamic image grid from JSON + preview modal
  App.vue
  main.js
```

## Local development

```bash
npm install
npm run dev
```

## Build for production

```bash
npm run build
```

This produces a `dist/` folder containing everything needed: `index.html`,
`assets/*.js`, `assets/*.css`, plus the copied `data/` and `templates/`
folders from `public/`.

## Deploying to AWS S3

1. Create an S3 bucket (bucket name doesn't need to match a domain unless
   you're using it directly as your site's URL).
2. Enable **Static website hosting** on the bucket:
   - Index document: `index.html`
   - Error document: `index.html`
     (not strictly required with hash-history routing, but harmless to set)
3. Upload the **contents** of `dist/` to the bucket root (not the `dist`
   folder itself) - e.g. `aws s3 sync dist/ s3://your-bucket-name --delete`
4. Make the bucket contents publicly readable (bucket policy) or, better,
   put **CloudFront** in front of it with an Origin Access Control - this
   also gets you HTTPS and a custom domain.
5. Visit the S3 website endpoint (or your CloudFront/custom domain). Routes
   will look like `.../index.html#/faqs` thanks to hash-history routing.

If you'd rather have clean URLs (`/faqs` instead of `/#/faqs`), switch the
router to `createWebHistory()` in `src/router/index.js` and configure
CloudFront to return `index.html` with a 200 status for 403/404 responses
from the S3 origin (S3 alone can't do this rewrite).

## Notable functionality

- **Reading remote resources**: `src/composables/useFetch.js` is a small
  reusable fetch wrapper (loading/error/data state) used by CommonLinks,
  Faqs and Gallery. Point any of the URLs at a real HTTPS API and it works
  identically.
- **templateUrl-style includes**: `src/directives/templateUrl.js` registers
  a global `v-template-url` directive. Bind it to a URL and it fetches that
  HTML file and injects it into the element - conceptually the same as
  AngularJS's `templateUrl` on a directive/component. Used throughout the
  Common Reply accordion items (`public/templates/reply/*.html`).



 ## Codebase Overview
## Codebase Overview

This project is a small `Vue 3 + Vite + Bootstrap 5` static app that behaves like a lightweight internal tools portal.

### How it starts

- `index.html` mounts the app into `#app`
- `src/main.js` creates the Vue app, installs Vue Router, loads Bootstrap CSS/JS and Bootstrap Icons, loads project CSS, and registers the global `v-template-url` directive
- `src/App.vue` provides the shared app shell: header, routed page content, and footer

### Routing

Routing lives in `src/router/index.js`.

The app defines these routes:

- `/`
- `/common-links`
- `/common-reply`
- `/faqs`
- `/gallery`
- `/macros`

Routes are lazy-loaded. The router uses `createWebHashHistory()` so the app works cleanly on AWS S3 static hosting without server-side rewrite rules.

### Main structure

The most important shared component is `src/components/AppHeader.vue`.

It contains:

- the top navigation
- site-wide Bootstrap modals
- a quick-search tool
- an MFA reset modal
- a simple Google search form

### Where data comes from

There is no backend in this repository.

Most content is loaded at runtime from static JSON files under `public/data/`, including:

- `common-links.json`
- `common-reply.json`
- `faqs.json`
- `gallery.json`
- `intercom-macros.json`
- `search-engines.json`

Fetching is centralized in `src/composables/useFetch.js`, a small reusable composable that exposes:

- `data`
- `error`
- `loading`
- `load()`

This keeps the views simple and makes it easy to swap static files for real HTTPS APIs later.

### Views

- `src/views/Home.vue`: landing page with navigation cards
- `src/views/CommonLinks.vue`: searchable, expandable link catalog
- `src/views/CommonReply.vue`: tab and accordion UI driven by JSON
- `src/views/Faqs.vue`: grouped FAQ accordions
- `src/views/Gallery.vue`: JSON-driven image gallery with modal preview
- `src/views/Macros.vue`: filterable macro/snippet list

### HTML template injection

One unusual part of this codebase is `src/directives/templateUrl.js`.

The global `v-template-url` directive:

1. fetches an external `.html` file
2. injects it into the element with `innerHTML`
3. caches templates in memory
4. binds click handlers for elements marked with `data-action`

Those actions are implemented in `src/assets/scripts/templateActions.js`.

Template paths are resolved with `resolveTemplate()` from `src/assets/scripts/utils.js`, which prepends `import.meta.env.BASE_URL` so template fetches still work when the app is deployed under a subpath.

Important: HTML loaded this way is not compiled by Vue, so Vue directives like `@click` inside those partials will not work.

### State management

There is no global store such as Pinia or Vuex.

State is kept locally inside components with Vue primitives like `ref`, `reactive`, and `computed`.

### Styling and build

- `src/assets/styles/custom.css` contains project-level styling tweaks on top of Bootstrap
- `vite.config.js` uses a relative `base: './'`, which helps the built app work correctly on static hosting targets like S3

### Overall architecture

In practice, this app uses Vue mostly for:

- app bootstrapping
- routing
- shared layout
- small interactive behaviors

The actual business content is mostly externalized into JSON files and raw HTML partials under `public/`.

### Notes for maintainers

A few files look like older or partially unused code:

- `src/assets/scripts/mdb-functionality.js` appears to be an older vanilla-JS implementation of quick-search behavior
- `src/assets/scripts/utils.js` contains an extra `genRdmCode()` function that does not appear to be the active implementation

So the easiest way to understand the project is:

1. start with `src/main.js`
2. read `src/router/index.js`
3. inspect each view in `src/views/`
4. then inspect the supporting content in `public/data/` and `public/templates/`