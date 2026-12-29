# Shah Noorul Tanfees: portfolio

An interactive portfolio for a video editor and graphic designer. The whole page works like an editing timeline: scroll, press play or drag the playhead, and it moves through each kind of work.

**Live site: [shahtanfees.studio](https://shahtanfees.studio)**

![The home page, with a video preview above a colour-coded editing timeline](docs/home.jpg)

## What it does

- **One timeline runs the page.** Scrolling, dragging the playhead and playback all move the same timeline, and the playhead follows the video that is playing.
- **Slow, soft section changes.** Each kind of work opens on its footage and fades into the videos, at the same calm pace however fast someone scrolls.
- **Sound that behaves.** Only one video is heard at a time: the one under the pointer on a computer, or the current one on a phone.
- **A poster you can edit.** The graphic design section is a letter S with draggable points and four ink sets.
- **A contact form with its own backend.** A small Cloudflare Worker checks each message, limits repeats and emails it, with the sender set as reply-to. The same text can also go by WhatsApp or email.
- **Ready for search and sharing.** A share picture, structured data, a sitemap, and the page's words readable without JavaScript.
- **The same design on phones,** fitted to touch, with the timeline running under a fixed playhead.
- **Light on data.** Videos are sized for the screen, only nearby sections load, and slower devices get simpler motion.

![The short clips section, with three vertical videos side by side](docs/short-clips.jpg)

![The graphic design section, with the draggable letter S](docs/graphic-design.jpg)

![The contact form, with the same message ready to send by WhatsApp or email](docs/contact-form.jpg)

![Four sections of the site at phone size](docs/phone.jpg)

## Built with

Plain HTML, CSS and JavaScript, with no framework and no dependencies to install. Animation uses canvas, SVG and CSS transitions. Videos come from Cloudinary. The site runs on Cloudflare Workers, with Email Sending for the form.

## Run it

You need [Node.js](https://nodejs.org).

    npm run build
    npx serve dist

`npm run build` puts the scripts and styles inside one page in `dist`, and writes the structured data and sitemap. The form needs the Worker: set your own addresses in `wrangler.jsonc`, then run `npx wrangler dev`.

| File | What it holds |
| --- | --- |
| `public/content.js` | Videos, wording and contact details |
| `public/reel.js` | The timeline, transitions, playback and sound |
| `public/scenes.js` | The drawn scenes |
| `public/board.js` | The draggable poster |
| `public/tube.js` | YouTube playback |
| `public/main.js` | Buttons, video player and contact form |
| `worker.js` | The form's backend |
| `build.mjs` | The build, structured data and sitemap |
| `wrangler.jsonc` | Cloudflare settings and the form's addresses |

## Credits

Two videos on the site are style references by other creators and are credited there: KD Da Kid (music) and Runway (AI video). The typeface is [Rethink Sans](https://fonts.google.com/specimen/Rethink+Sans), under the SIL Open Font License.

© 2026 Shah Noorul Tanfees
