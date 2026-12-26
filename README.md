# Countdown Maker

Make a countdown for any event: a shop opening, a wedding, Eid, an exam or a trip. Pick the date, time and time zone, choose a theme, and share the link. Everyone who opens it sees the time left, and the event time in their own time zone.

**Live demo:** https://itsmefaijas.github.io/countdown-maker/

## Features

- Date, time and time zone (Gulf, South Asia, Europe, US and more), with correct daylight-saving handling
- Five themes: night, sunrise, sea, desert, mono
- The whole countdown lives in the link (`#t=…&n=…`), so there is no server and nothing to sign up for
- Shows the event in the viewer's time and in the event's own time zone
- "Add to calendar" downloads an .ics file
- After the moment passes it shows "It's here!", then how long ago it was
- Link values are checked: bad dates, unknown time zones and themes are ignored

## Run locally

Open `index.html`. Tests: `node --test`.

## License

MIT © Faijas Thacharakkal
