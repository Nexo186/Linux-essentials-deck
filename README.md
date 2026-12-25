# Linux Essentials — Interactive Deck

A bilingual (EN/AR) interactive slide deck and hands-on lab for learning Linux
from first principles: the OS and kernel, shells, the file system, everyday
commands, pipes/redirection, search, and archives.

## Run it

Serve the folder with any static file server (opening `index.html` directly
also works for most pages):

```sh
npx serve .
```

Then open the printed URL. Pages:

- `index.html` — the slide deck (navigate with Space / ← →, `R` replay, `F` fullscreen)
- `linuxlab/linux.html` — the interactive terminal lab
- `class/` — student lab entry page
- `class/backup/` — backup/practice lab

## Structure

```
index.html      slide deck (one engine, one page registry)
assets/         page images and shared screenshots
linuxlab/       interactive lab (terminal emulator, lessons, teach-kits)
class/          student lab + backup lab pages
```

## Notice

This is an independent educational project, not affiliated with any
third-party website or course provider. Product and distribution names
(Linux, Ubuntu, Docker, Nginx, Git, etc.) and their logos/screenshots are
trademarks of their respective owners and are used here only to identify
them. Tux artwork is by Larry Ewing, Simon Budig, and Garrett LeSage
(Wikimedia Commons). Fonts load from Google Fonts. Review the license of
any third-party asset before redistributing this repository.
