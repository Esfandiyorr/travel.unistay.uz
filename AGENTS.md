# Unistay source and publication

This is the travel agency site. Since 2026-12-23 https://unistay.uz serves a different project, the student platform. The travel site is moving to https://travel.unistay.uz on the owner's UzCloud server (`docs/uzcloud.md`, `server/`, `deploy/uzcloud/`). Until the move is finished it runs on Cloudflare Workers (Worker `unistay-uz`), and Cloudflare Workers Builds deploys every push to the `cloudflare-migration` branch of `Esfandiyorr/travel.unistay.uz`. The earlier ChatGPT Sites copy is retired: do not edit, publish or link to it.

1. Start from the latest `cloudflare-migration` and work on a separate branch. Merge divergent changes without rewriting history.
2. Tours, pictures, texts and music are edited in the admin panel (`/admin`) and stored in the live database. Change code only for what the admin panel cannot do.
3. Photos shipped with the code need permission or a free licence. List their author and licence in `worker/photos.js`.
4. Push to `cloudflare-migration` only after the site owner approves, because it goes live at once. Then check that "Workers Builds: unistay-uz" succeeded on that commit.

Store credentials, runtime data, and booking records in their existing protected locations. Commit source files and migration definitions.
