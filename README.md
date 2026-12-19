# mediaverse.studio

The website of MediaVerse Studio, served by GitHub Pages from this repository's `main` branch at
https://mediaverse.studio. Plain HTML and one stylesheet, no build step: edit a page, commit, push.

| Page | What it holds |
|---|---|
| `index.html` | The short overview: Zune spirit, organize, fix, interactive connectivity web, and platform cards |
| `windows.html` | The Windows program in depth, and a focused comparison with MediaMonkey & MusicBee |
| `linux.html` | The Linux beta: download, what to try, known limits. Nothing is listed as working until it has been tried on a real Linux computer |
| `android.html`, `tv.html`, `jellyfin.html` | Each platform and optional Jellyfin NAS/PC setup in depth |
| `compare.html` | Honest side-by-side matrix against Zune Desktop, MusicBee, MediaMonkey, and Plexamp |
| `faq.html` | Categorized frequently asked questions and setup troubleshooting |
| `beta.html` | Beta mission and 5-minute step-by-step setup guides for every platform |
| `roadmap.html` | Working, in beta testing, next, planned; the beta call |
| `download.html` | Platform download hub, what changed, copyable SHA-256 checksums, and the code signing policy |
| `privacy.html` | What the program sends where |
| `support.html` | Help, the beta, thanks, credits, trademarks |
| `cast/receiver.html` | The page Google Cast devices load (App ID 0E81A85C) |
| `CNAME` | The custom domain. DNS for mediaverse.studio is managed at Squarespace |

The header navigation is repeated in every page: change it everywhere.

Keep the pages honest: a feature is "working" only when it has been used on a real device, "new" or "in testing"
until then, and "planned" when nothing is built.

## At each release

- `download.html`: links, sizes, SHA-256 values, date and what changed. Also the version on the other pages
  (search for the old number).
- `privacy.html`: every online service the program contacts, and the permissions the apps ask for; change the date.
- Screenshots (`img/`) feature a 150-track Creative Commons-licensed test library (`MediaVerse-Test-Library`) with real
  multi-genre album artwork and synchronized lyrics. Use a neutral folder, a throwaway data folder, and replace computer
  names and network addresses before capturing. Bump the `?v=` cache-bust query parameter on `style.css`, `theme.js`,
  and `img/*.jpg` references whenever screenshots or assets are refreshed.
