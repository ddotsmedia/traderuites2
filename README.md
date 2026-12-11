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

## Admin panel (edit the site in the browser)
Open **https://traderuite.live/admin/**, choose **Sign In with GitHub**, and enter the admin username and password
in the window that opens. The login service (`deploy/admin-auth/server.mjs`, inside the site container) checks them and
hands the panel a GitHub token that only the server holds. Set these repository secrets (Settings > Secrets and variables > Actions):
- `ADMIN_PASSWORD`: the admin password; `ADMIN_USER` (optional, default `admin`)
- `CMS_GITHUB_TOKEN`: a fine-grained token (github.com > Settings > Developer settings > Fine-grained tokens) for
  `ddotsmedia/traderuites2` only, with **Contents: Read and write**

Five wrong passwords from one address lock it out for 15 minutes. **Sign In Using Access Token** (paste your own token) also works.

Every **Save** commits to `main`; the Build and deploy workflow then rebuilds the site and puts it live in about 2 to 3 minutes.
On a PC with Chrome or Edge, **Work with Local Repository** edits the local clone instead (then commit and push).

The panel ([Sveltia CMS](https://github.com/sveltia/sveltia-cms), served from the site itself) edits:
- **Pages**: headings, text, cards, buttons and SEO title and description of every page, plus the legal page
- **Course lessons** (text, video, quiz) and **Blog posts**: add, edit, delete
- **FAQ and glossary**
- **Site settings**: contacts, social links, class time, mentor and photo, championship prizes, menu, footer and the top bar

Uploaded images go to `public/img/`. The panel layout is `public/admin/config.yml`.

## What to edit (in code)
| What | Where |
| --- | --- |
| Page text and SEO | `src/data/pages/*.json`, legal page `src/data/pages/legal.md` |
| Domain, WhatsApp numbers, social links, class time, mentor, prizes, menu, footer | `src/data/settings.json` |
| Results and hall of fame | Publish Google Sheet tabs as CSV and paste the links into Site settings > sheets |
| Store every sign-up | Follow the 3 steps at the top of `scripts/google-sheet-signups.gs`, then paste its URL into Site settings > signupEndpoint |
| Live price ticker symbols | `src/components/Ticker.astro` |
| Calculator contract sizes | `src/pages/tools/position-size.astro` |
| Lessons and quizzes | `src/content/lessons/*.md` (add `video: <YouTube id>` to embed the class) |
| Blog posts | add a `.md` file to `src/content/blog/` |
| Glossary, FAQ | `src/data/glossary.json`, `src/data/faq.json` |
| Colours and fonts | `src/styles/global.css` |

In page text, `<em>...</em>` colours words, `**bold**` and `[text](/link)` work, and `{pool}` / `{winners}` insert the prize values.

Results sheet columns: `period, name, account, deposit, profit` (name and account already masked).
Winners sheet columns: `month, place, name, roi, prize`.

The video pages read the YouTube channel's latest uploads when the site is built: rebuild (or schedule a daily rebuild on your host) to refresh them.

## Automation
- **CI:** `.github/workflows/ci.yml` builds the site and the Docker image on pull requests and non-main branches.
- **Deploy:** `.github/workflows/deploy.yml` runs on every push to `main` (including admin panel saves), daily at 07:00 IST (refreshes the YouTube videos) and by hand. It checks the build, then SSHes into the VPS, updates the clone in `/opt/traderuites2`, rebuilds the image and restarts container `traderoute-web` on `127.0.0.1:8080` behind the host nginx.
  - Repo secrets: `VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY` (required); `VPS_PORT` (if not 22). Optional repo variable `DEPLOY_PATH` (default `/opt/traderuites2`).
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
