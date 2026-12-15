# Libraries.dev

The root app serves the original multi-page showcase in [sites/home](sites/home). Its demos use the nine local React libraries in [packages](packages) directly, without a separate package build. The root TypeScript path map is also used by Vite.

```sh
npm ci --include=dev
npm run dev        # port 3000
npm run typecheck
npm run build      # generates reference files and builds to dist/
npm run preview    # serves dist/ on port 3000 after stopping dev
```

Open `/beam.html` for Border beam. Use the sun/moon button in the header to switch themes. Choose **Appearance → System** in the menu to follow the device again.

## Deploy to Vercel

1. In Vercel, select **Add New → Project** and import the Git repository. Use the repository root (`.`), not `sites/home`, so the build sees the local packages and `api/`.
2. Select **Vite** and **Node.js 22.x** in the project settings. Leave command overrides off. [vercel.json](vercel.json) installs with `npm ci --include=dev`, runs the production build, moves the Studio workbench HTML out of `dist/`, and publishes `dist/` plus the [Studio function](api/studio.js). **Do not replace the build command with just `npm run build`**: that would leave the protected page public.
3. Review authentication below, then select **Deploy**. Use `main` as the production branch once these changes are merged. Check `/beam`, `/avatars` (redirects to `/bots`), and `/studio/app` (redirects to `/studio` when signed out).

### Authentication and previews

No environment variables are required for the public showcase. The Pro API is a separate service, not deployed by this project. `API_ORIGIN` optionally sets the **server-only** trusted HTTPS origin for `/me` (default `https://api.libraries.dev`). The hosted browser client in [pro-client.js](sites/home/public/assets/pro-client.js) still uses `https://api.libraries.dev`; changing the function setting alone does not switch the client.

For sign-in, use a trusted HTTPS host covered by the API's `.libraries.dev` session cookie. Allow that exact origin for credentialed CORS and authentication return URLs on the API. A `*.vercel.app` preview cannot receive the production `lp_session` cookie. Expect the workbench to stay locked there. The function serves the private HTML only when `/me` confirms both authentication and Pro access; missing sessions, invalid responses and outages redirect to `/studio` without caching.

### Local verification

After the root install, run these commands from the repository root with Node 22:

```sh
npm run typecheck
sh -c "$(node -p 'require("./vercel.json").buildCommand')"
node --test tests/vercel-studio.test.js
```

The test uses a local mock API. Run `npm run build` again before ordinary Vite preview. Vite preview does not run Vercel functions. Cloudflare Pages continues to use its own routing files and Studio middleware.

## Models

**What about the models?** The models and the kits that run them (MagnetKit, VoicePositionKit, the Mood recognition kit) are under the [Libraries.dev Model License](LICENSE-MODEL.md), not MIT: free for development, prototypes and non-commercial apps; shipping them in a commercial app needs Pro (products up to 10,000 monthly users) or Business (up to 50,000), and Enterprise above that. Both are downloaded from [libraries.dev](https://libraries.dev/download) with a free account and are never committed to this repo.
