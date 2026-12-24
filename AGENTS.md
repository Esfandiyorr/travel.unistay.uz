# Turfirma sayti: source and publication

This is the travel agency site, https://travel.unistay.uz. Since 2026-12-24 it runs on the owner's UzCloud server in its own container (`docs/uzcloud.md`, `server/`, `deploy/uzcloud/`). The main branch is `main`.

This repository is `Esfandiyorr/travel.unistay.uz`, called `Unistay.uz` until 2026-12-24. `Esfandiyorr/unistay.uz` is now a different project, the student platform at https://unistay.uz. Run `git remote -v` before every push: a restarted session can return to the old address. If it names the old address, correct it:

```sh
git remote set-url origin https://github.com/Esfandiyorr/travel.unistay.uz.git
```

1. Start a new branch from the latest `main`. Test the change and show it to the site owner.
2. Push to `main` only after the owner approves. Merge divergent changes without rewriting history.
3. A push to `main` does not start the new version. Give the owner this command to run on the server:
   `cd /root/turfirma/deploy/uzcloud && git pull && docker compose up -d --build && docker compose ps`
4. Push nothing to `cloudflare-migration`. That would redeploy the old Cloudflare copy and could open its address again. Cloudflare holds only a reserve copy (`docs/cloudflare.md`); leave its project, D1 database and R2 pictures alone.
5. Never give the command `docker compose down -v`: it deletes the database and the pictures.
6. Tours, pictures, texts and music are edited in the admin panel (`/admin`) and stored in the live database. Change code only for what the admin panel cannot do.
7. When a change alters the database structure, first give the owner the backup command from `docs/uzcloud.md`.
8. Photos shipped with the code need permission or a free licence. List their author and licence in `worker/photos.js`.

The HTTPS block for this site is in the student platform's repository, `deploy/uzcloud/Caddyfile`. `deploy/uzcloud/Caddyfile.travel` here is a copy of it.

Never write passwords, keys or customer data in a chat or on GitHub. Store credentials, runtime data, and booking records in their existing protected locations. Commit source files and migration definitions.
