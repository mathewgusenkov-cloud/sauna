# Changelog

## 1.8.5

- Fix: a start right after a cancelled dry-out ran on the dry-out's 1 hr clock at 180F. The heater starts on the length it
  already holds, and on Jan 1 the sauna was restarted 5 sec after the dry-out was stopped, before the panel had put 4 hr back.
  Now, when the heater still holds a non-4 hr length, the panel first sends 4 hr and the session's target, then starts once the
  heater reports 4 hr, or after 15 sec at most. A stop during that wait cancels the start. Starts with 4 hr already set, and
  dry-out starts, go out at once as before. Max temp, cap and the overheat loop are untouched.

## 1.8.4

- Session log: a normal session set to 180F is now logged at 180F. 180F is also the dry-out temp, so the summary used
  to skip it and keep the setting before it (Dec 30 logged 178F). Dry-out settings that arrive with the stop still don't
  replace the session's target. Log only; nothing on screen or sent to the heater changed.

## 1.8.3

- "Ready" no longer stays on after the target is raised. The heater's at-temp flag stays on after a raise, so on Dec 25
  the panel said Ready for about 17 min with the room at 180-201F and the target at 207F, and hid the "Ready at" time.
  The panel now remembers the target the room got ready at and only trusts the flag up to that target.
  A door-open dip at the same target still stays Ready. The demo heater now keeps the flag on after a raise too, like the real one.
  Display and log only; nothing sent to the heater changed.

## 1.8.2

- Session log: "Guess off by" is now scored at the target the room actually got ready at. Dec 23 was guessed for
  221F but got ready at 180F, so it logged -9 min when the room was really about 13 min slower than the model.
  If the target is turned below the room temp, the guess is left blank. Log only; nothing on screen or sent to the heater changed.

## 1.8.1

- Ready-time model refit by the nightly check with the Dec 22 session added: about 6.3 min before the room starts
  climbing (was 5), then 1.85°F a minute (was 1.8). Dec 18, 20 and 22 heat-ups now land within about 1 min on average.
  Estimate only; nothing sent to the heater changed.

## 1.8.0

- Phone and wall now show the same ready time. Each panel used to learn its own heat-up curve, so they disagreed
  (12:14 on the phone, 12:01 on the wall). Now every panel uses one model kept in this file: about 5 min for the heater
  to get the room moving, then about 1.8°F a minute until it's ready. That fits the Dec 18-20 sessions within a few
  minutes (the old per-panel curve read 10-15 min long). The nightly check refits both numbers from the log.
- Ready times show to the nearest 5 min and only move when the estimate drifts 3+ min.
- Off screen line is now just "Ready at 12:35 PM", a size smaller than Hold to start, with an even gap under it.
- Removed the per-panel learning (heat-up steps, correction factors, live rate) and its stored data.

## 1.7.2

- On screen: "Ready at 12:01 PM" now shows under the target and -/+ keys while it heats. 1.7.0 meant to put it there,
  but the old line it reused had been hidden while on since an earlier redesign, so only the orb subtitle showed a time.
  The orb now just says "Heating", so the time isn't shown twice.
- Removed the old hidden stats line and its styles. Demo: `?demo&slow` heats slowly so the heating screen can be checked.

## 1.7.1

- The off screen "Start now, ready at" line now uses the panel's one label style exactly (caps, .14em, .78 white,
  peach time), the same as "Ready at" under the target. Look only.

## 1.7.0

- "Ready at" everywhere, from the first session. Off screen: "Start now, ready at 7:42 PM" under Hold to start, so you can
  time it for guests. On screen: "Ready at" under the target keeps updating while it heats.
- The estimate no longer needs every degree learned first. Degrees this panel hasn't seen yet follow the room's heating
  curve (Newton's law), fitted to the degrees it has learned, so it shows right away and sharpens with every session.
  Learning stays on the tablet; the Google Sheet is only a backup log.
- The shown time only moves when the estimate moves by 2+ min, so it doesn't flicker between readings.
- Hold to start sits a little lower, away from the power key.
  Nothing sent to the heater changed.

## 1.6.3

- Fix: the "ready in" estimate taught itself from the wrong number when the target changed mid-heat-up. A guess made
  for 221F was checked when the room reached a lowered target, so it looked like the guess ran long and every later
  estimate got shorter (cold correction drifted x1.14 to x1.06). Each guess now remembers the target it was made for,
  is checked at that target, and is thrown out if the target is turned down before the room gets there.
  Estimate only; nothing sent to the heater changed.

## 1.6.2

- Fix: the session log's "Target" column showed the target the session started with, so a session that started at
  174F and was raised to 216F logged 174 with a 199 peak. It now logs the target the session was running at when it ended.
  Log only; nothing sent to the heater changed.

## 1.6.1

- Fix: after a dry-out started from a phone (or any panel other than the one that later saw it finish), the wall tablet
  put the target back to an old saved value (174F) instead of the session's real one (216F). Every panel now remembers
  the target of the session that is running, so whichever panel finishes the dry-out restores the right number.
  Nothing else sent to the heater changed: max temp, session time and dry-out settings are the same.

## 1.6.0

The wall tablet and phones now run one file, the panel keeps a record of every session, and a few rough edges are gone.
Nothing that is sent to the heater changed: max temp, target, session time and dry-out are the same as 1.5.4.

- One file for tablet and phone. `/` and `/phone/` are the same file again, so a fix can't land on one and miss the other.
  The phone layout only switches on below 600 px wide; the widget-key button is hidden on the wall tablet.
- Session log. The wall tablet sends a sample a minute while the sauna runs, every command, a summary when a session ends,
  glitches, and a daily heartbeat to a private Google Sheet (`tools/sheet-logger.gs`). Records wait on the tablet when the
  Wi-Fi is down and only leave the queue once the sheet confirms them. Sends to the "Goose Sauna Log" sheet (`CFG.logUrl`). Demo and phones never log.
- Heater log fixed. It stored a line on every 10-second poll and rewrote the whole log (up to 2,000 lines) each time,
  which wears the tablet and can fill its storage so settings stop saving. It now keeps a line only when something real changes
  (or every 5 min) and saves once a minute. 5 quiet minutes went from 30 lines to 1.
- "The sauna may still be on" no longer stays up after the sauna reports off. It switches to "The sauna is off".
- A full storage is no longer silent: it shows in the panel's log and in the session log.
- Removed: two switched-off quality branches, an unused light command, unused settings and counters, test.html.
- Added tests (`node tests/check.mjs`): the two files match, the code parses, heater limits unchanged, and
  simulated sessions for the logger, heater log, notice and sheet receiver.

## 1.5.4

Live before this change.
