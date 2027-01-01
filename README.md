# Rack Atlas, standalone site

The same app as the claude.ai page, at its own address, with sign-in so each person's lifts are saved to their own account.

- `app/` the app itself. `src/` accounts, offline support and settings. `docs/` the built site that gets served.
- `npm install && npm run build` rebuilds `docs/`.

## Going live
1. **GitHub Pages:** repository Settings > Pages > Deploy from a branch > `main`, folder `/docs`.
2. **Firebase** (console.firebase.google.com), a new project on the free plan:
   - Authentication > Sign-in method: turn on Email/Password. Google is optional.
   - Authentication > Settings > Authorized domains: add the site's address, such as `name.github.io`.
   - Firestore Database: create it (Singapore is `asia-southeast1`), then paste `firestore.rules` under Rules and publish. Don't skip this: it keeps lifts private. Do it again whenever that file changes; Friends stays off until the live rules match it.
   - Project settings > Your apps > Web app: copy the settings object.
3. Put that object in `src/config.js` as `firebase`, set `google: true` if you turned Google on, then build and push.

Until step 3 the site works without accounts: lifts stay in the browser and can be downloaded as a backup.

Every push to `main` reaches everyone the next time they open or return to the site.
