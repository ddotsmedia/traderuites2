# Trade Route Malayalam website

Astro 7 static site. Every page is plain HTML at build time, so it is fast on phones and can be hosted free.

## Run it
```
npm install
npm run dev      # http://localhost:4321, reloads as you edit
npm run build    # writes the finished site to dist/
npm run preview  # serves dist/ at http://localhost:4321
npm run serve    # build + serve in one command, also reachable from phones on your Wi-Fi
npm run build:static  # build with relative links: dist/ then works from any folder or sub-path
```
Deploy with Docker (see Automation), or host `dist/` on any static host (build command `npm run build`, output `dist`).

## What to edit
| What | Where |
| --- | --- |
| Domain, WhatsApp numbers, social links, class time, mentor | `src/site.ts` |
| Championship start date, prize tiers | `src/site.ts` (CHAMP) |
| Results and hall of fame | Publish Google Sheet tabs as CSV and paste the links into `SITE.sheets` |
| Store every sign-up | Follow the 3 steps at the top of `scripts/google-sheet-signups.gs`, then paste its URL into `SITE.signupEndpoint` |
| Live price ticker symbols | `src/components/Ticker.astro` |
| Calculator contract sizes | `src/pages/tools/position-size.astro` |
| Lessons and quizzes | `src/content/lessons/*.md` (add `video: <YouTube id>` to embed the class) |
| Blog posts | add a `.md` file to `src/content/blog/` |
| Glossary, FAQ | `src/data/glossary.ts`, `src/data/faq.ts` |
| Colours and fonts | `src/styles/global.css` |

Results sheet columns: `period, name, account, deposit, profit` (name and account already masked).
Winners sheet columns: `month, place, name, roi, prize`.

The video pages read the YouTube channel's latest uploads when the site is built: rebuild (or schedule a daily rebuild on your host) to refresh them.

## Automation
- **CI:** `.github/workflows/ci.yml` builds the site and the Docker image on pull requests and non-main branches.
- **Deploy:** `.github/workflows/deploy.yml` runs on every push to `main`, daily at 07:00 IST (refreshes the YouTube videos) and by hand. It builds the Docker image (`Dockerfile`, nginx), pushes it to `ghcr.io/ddotsmedia/traderuites2`, then SSHes into the VPS and runs `docker compose pull && up -d` with `docker-compose.yml`.
  - Repo secrets: `VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY` (required); `VPS_PORT` (if not 22); `GHCR_USER` + `GHCR_TOKEN` (a PAT with `read:packages`, only if the image is private).
  - Optional repo variables `DEPLOY_PATH` (default `/opt/traderoute`) and `DOMAIN` (default `traderuite.live`). Caddy (`deploy/Caddyfile`) answers on ports 80/443, gets the HTTPS certificate itself and redirects `www.` to the bare domain. The site container is only on `127.0.0.1:8080`.
  - DNS: an `A` record for `traderuite.live` and for `www` pointing at the VPS IP. Open ports 80 and 443 on the VPS firewall.
  - The VPS needs Docker with the compose plugin, and the SSH user must be able to run `docker`.
  - Netlify still works through `netlify.toml`.
- **Results and hall of fame:** read live from the published Google Sheet, so a sheet edit shows on the site with no rebuild.
- **Sign-ups:** every form opens WhatsApp, and also posts to `SITE.signupEndpoint` when set.

## Languages
The language menu has 19 languages. Pages are translated in the browser from `public/i18n/<code>.json` (English text → translation). Any text without an entry stays in English, so adding a translation is adding one line to that file. Malayalam covers the menus, buttons, home page, FAQ and championship; lesson bodies keep English trading terms. Translations other than Malayalam are machine-assisted and need review by native speakers.

## Before launch
- Have the legal page reviewed (it is marked as a draft).
- Add the mentor's details and photo.
