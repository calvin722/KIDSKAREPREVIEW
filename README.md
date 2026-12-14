# KidsKare site preview

Private preview of the new KidsKare family dentistry website. Every page is marked `noindex` and nothing here is connected to the live domain.

## Viewing it

The built site is at the top level of this repository. Download the repository and open `index.html` in a browser. All links are relative, so it also works from any static host or GitHub Pages.

## Editing it

The source is in `src/` and needs only Node (no packages to install).

- `src/data.mjs`: offices, hours, booking links, dentists, services. Each office has `booking: { system, url }`. While `url` is empty the Book buttons call the office. Set `sameDayCrowns: true` on the offices that offer them.
- `src/extra.mjs`: the $100 gift card promotion, the Smile Center page and the Lab & Tech page.
- `src/build.mjs`: page templates. Run `node src/build.mjs` to write `dist/` (for the web host), `preview/` (what is at the top level here) and `artifact/`. Copy the contents of `preview/` to the top level after a rebuild.
- `src/site.js`, `src/styles.css`: the script (including the 3D jaw animation) and the styles.

## Before launch

- Stock photos (`s-*.jpg`) are from Unsplash's free library. Sources are listed in `PHOTO-SOURCES.md`.
- `o-hero-family.jpg` is the family photo the owner picked. Its licence is not known, so license or replace it.
- The gift card terms need a compliance check, because gifts to Medicaid patients are restricted.
- The Smile Center text needs a dentist's review.
- Still needed from the client: booking links, dentist roster and headshots, confirmed hours, equipment list, and which offices do same-day crowns.
