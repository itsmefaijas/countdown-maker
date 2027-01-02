# Countdown Maker

Make a countdown for any event: a shop opening, a wedding, Eid, an exam or a trip. Pick the date, time and time zone, choose a theme, and share the link. Everyone who opens it sees the time left, and the event time in their own time zone.

**Live demo:** https://itsmefaijas.github.io/countdown-maker/

## Features

- Date, time and time zone (Gulf, South Asia, Europe, US and more), with correct daylight-saving handling
- Five themes: night, sunrise, sea, desert, mono
- The whole countdown lives in the link (`#t=…&n=…`), so there is no server and nothing to sign up for
- Shows the event in the viewer's time and in the event's own time zone
- "Add to calendar" downloads an .ics file, or opens Google Calendar
- Repeats every year (birthdays, anniversaries: "this will be the 37th time") or every month (pay day, rent)
- A message under the title, your own "it's here" message, and an accent colour
- Progress bar from the day you made it, plus weeks, hours, minutes, working days (Sun–Thu) and sleeps left
- Confetti and an optional chime at zero, full screen mode, WhatsApp share and embed code for your website
- Quick picks for New Year and Gulf and Indian national days
- Your countdowns are listed on the page so you can open them again
- After the moment passes it shows "It's here!", then how long ago it was
- Link values are checked: bad dates, unknown time zones and themes are ignored

## Run locally

Open `index.html`. Tests: `node --test`.

## License

MIT © Faijas · AutoTechServe
