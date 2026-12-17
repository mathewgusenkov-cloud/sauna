# Sauna panel

The Goose Sauna control panel: one self-contained web page that talks to the MyHarvia cloud the way the official app does.

- Wall tablet (Fully Kiosk): https://mathewgusenkov-cloud.github.io/sauna/
- Phones (Home Screen app): https://mathewgusenkov-cloud.github.io/sauna/phone/
- Demo with a fake sauna: add `?demo=1` (fast) or `?mock=1` (realistic). Neither one touches the heater or logs anything.

## Changing it

1. Edit `index.html`.
2. Run `sh tools/sync.sh` to copy it to `phone/`.
3. Run `node tests/check.mjs`. It must say "all checks passed".
4. Bump `VERSION` and the header comment, and add a line to `CHANGELOG.md`.

The heater limits in `CFG` (max temp, dry-out, session length) are checked by the tests so they can't change by accident.

## Session log

`tools/sheet-logger.gs` is the receiver for the session log. It lives in the "Goose Sauna Log" Google Sheet as an
Apps Script web app. The panel posts to it only when `CFG.logUrl` is set, and only from the wall tablet.
The receiver is write-only, accepts one tablet, and drops batches it has already written.
