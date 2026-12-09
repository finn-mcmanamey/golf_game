# ELSEWHERE desktop app (Windows)

Wraps the built game (`../dist/elsewhere.html`) in a small [Tauri](https://tauri.app) window with its own icon,
so it installs and launches like any Windows game. No game code lives here.

**Get the installer:** GitHub → Actions → "ELSEWHERE Windows app" → latest run → Artifacts → download,
unzip, run the `_x64-setup.exe`. Windows may warn it's from an unknown publisher (it isn't code-signed yet):
click **More info → Run anyway**.

**Build locally** (needs Node and Rust): `cd .. && npm run build && cd desktop && npm ci && npm run build`.

**Change the icon:** edit `app-icon.png` (1024×1024, or redraw it with `python make_icon.py app-icon.png`), then `npm run icons`.
