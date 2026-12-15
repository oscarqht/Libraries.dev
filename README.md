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

## Models

**What about the models?** The models and the kits that run them (MagnetKit, VoicePositionKit, the Mood recognition kit) are under the [Libraries.dev Model License](LICENSE-MODEL.md), not MIT: free for development, prototypes and non-commercial apps; shipping them in a commercial app needs Pro (products up to 10,000 monthly users) or Business (up to 50,000), and Enterprise above that. Both are downloaded from [libraries.dev](https://libraries.dev/download) with a free account and are never committed to this repo.
