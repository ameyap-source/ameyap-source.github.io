# ameyap-source.github.io

Personal website of Ameya Paratkar.

- `/` home
- `/diagnostic/` founder diagnostic: where is your startup leaking?
- `/WhizQuizFramer/` WhizQuiz: where does your programme drop the ball? (code and build steps in `WhizQuizFramer/source`)
- `/whizquiz/` the old address: forwards to `/WhizQuizFramer/`
- `404.html` shown for any address that does not exist

## Shared parts

- `shared/site.css` font, colours, header and footer styles. Change a colour here and every page follows.
- `shared/site.js` menu, current section, outside links, the interactive loop.
- `shared/home.js` interactions used only on the home page.
- `shared/parts.py` the header, footer and "Where next?" strip. After editing it, run `python3 shared/parts.py` from the repository root, then rebuild `WhizQuizFramer/source`.
