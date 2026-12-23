# Wedding Invitation Website – Bride's Side

A mobile-first, watercolour-style wedding invitation from the bride's side.
It lists only the wedding; the other functions are on the groom's side invite.
cover → invitation → proposal → photo carousel → scratch-the-heart date reveal →
countdown → the wedding (with "Explore Venue" map buttons) → families → RSVP → wishes → thank you.

## Run
No build step is required.

- Double-click `index.html`, or
- Run `python -m http.server 8000` in this folder and open http://localhost:8000

## Edit
Everything is in `config.js`. The top of that file has two paste-ready blocks:

### 1. `PHOTOS`
Paste image links (or local paths like `assets/photos/1.jpg`) for the cover,
proposal, families photo, the gallery list, and optional event-card backgrounds.
Google Drive / Google Photos share links do not work as images — put the files
in `assets/photos/` instead.

### 2. `LOCATIONS`
For each venue: name, address and a Google Maps link
(Google Maps → Share → Copy link). Each event in `WEDDING_CONFIG.events`
points at one of these by its key (`location: "wedding"`).

### Everything else
Names, parents, date (`dateISO` drives the countdown; `day/month/year` are shown
under the scratch heart), events, families, colours, music.

### 3. `ALBUM` (photo album)
- `guestUploadFolder`: Google Drive folder for guests' photos.
- `uploadScriptUrl`: paste the Web app URL after deploying
  `google-apps-script/Code.gs` (steps are at the top of that file). With it,
  guests upload from the invite without signing in. Without it, the button just
  opens the Drive folder (folder must then be shared as "Anyone with the link → Editor").
- `photographerAlbum`: photographer's album link. A QR code is generated from it;
  until it's filled in the card shows "Coming soon".

### RSVP & wishes
Both forms open WhatsApp with a pre-filled message to `rsvp.whatsappNumber`.

### Music
Put an MP3 in `assets/music/`, set its path in `music.url` and keep `music.enabled: true`.
It starts when the guest taps "Open Invitation".

## Deploy
Static site — GitHub Pages, Netlify, Vercel, Cloudflare Pages, etc.
