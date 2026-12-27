/* Countdown maths, time-zone conversion and link encoding. Browser: window.Countdown. Node: require('./countdown.js'). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Countdown = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var THEMES = ['night', 'sunrise', 'sea', 'desert', 'mono'];
  /** offset in minutes of tz at instant ms (e.g. Asia/Dubai -> 240) */
  function offset(tz, ms) {
    var p = {}; new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(new Date(ms)).forEach(function (x) { p[x.type] = x.value; });
    var asUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second); return Math.round((asUtc - Math.floor(ms / 1000) * 1000) / 60000);
  }
  /** wall-clock date "YYYY-MM-DD" + time "HH:MM" in tz -> UTC ms */
  function zonedToUtc(date, time, tz) {
    var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(date), t = /^(\d\d):(\d\d)$/.exec(time || '00:00'); if (!m || !t) return NaN;
    var guess = Date.UTC(+m[1], +m[2] - 1, +m[3], +t[1], +t[2]), o1 = offset(tz, guess), ms = guess - o1 * 60000, o2 = offset(tz, ms);
    return o1 === o2 ? ms : guess - o2 * 60000;
  }
  function parts(ms) { var past = ms < 0, a = Math.abs(ms), s = Math.floor(a / 1000); return { past: past, days: Math.floor(s / 86400), hours: Math.floor(s % 86400 / 3600), minutes: Math.floor(s % 3600 / 60), seconds: s % 60 }; }
  function encode(o) {
    var q = ['t=' + new Date(o.t).toISOString().replace(/\.000Z$/, 'Z'), 'n=' + encodeURIComponent(String(o.name || '').slice(0, 80))];
    if (o.tz) q.push('z=' + encodeURIComponent(o.tz)); if (o.theme && THEMES.indexOf(o.theme) >= 0) q.push('th=' + o.theme);
    if (o.msg) q.push('m=' + encodeURIComponent(String(o.msg).slice(0, 200))); if (o.repeat === 'y' || o.repeat === 'm') q.push('r=' + o.repeat); if (o.start) q.push('s=' + new Date(o.start).toISOString().replace(/\.000Z$/, 'Z')); if (/^#?[0-9a-f]{6}$/i.test(o.color || '')) q.push('c=' + String(o.color).replace('#', '').toLowerCase()); if (o.done) q.push('d=' + encodeURIComponent(String(o.done).slice(0, 80)));
    return '#' + q.join('&');
  }
  function decode(hash) {
    var out = {}; String(hash || '').replace(/^#/, '').split('&').forEach(function (kv) { var i = kv.indexOf('='); if (i > 0) { try { out[kv.slice(0, i)] = decodeURIComponent(kv.slice(i + 1)); } catch (e) {} } });
    var t = Date.parse(out.t || ''); if (isNaN(t)) return null;
    var tz = out.z && validTz(out.z) ? out.z : '';
    var o = { t: t, name: (out.n || '').slice(0, 80), tz: tz, theme: THEMES.indexOf(out.th) >= 0 ? out.th : 'night' };
    if (out.m) o.msg = out.m.slice(0, 200); if (out.r === 'y' || out.r === 'm') o.repeat = out.r; var st = Date.parse(out.s || ''); if (!isNaN(st) && st < t) o.start = st; if (/^[0-9a-f]{6}$/i.test(out.c || '')) o.color = '#' + out.c.toLowerCase(); if (out.d) o.done = out.d.slice(0, 80);
    return o;
  }
  function validTz(tz) { try { new Intl.DateTimeFormat('en-US', { timeZone: tz }); return true; } catch (e) { return false; } }
  function ics(o) {
    var d = new Date(o.t).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''), now = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    var name = String(o.name || 'Countdown').replace(/[\\;,]/g, function (c) { return '\\' + c; }).replace(/\n/g, ' ');
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//itsmefaijas//countdown-maker//EN', 'BEGIN:VEVENT', 'UID:' + d + '-countdown@itsmefaijas.github.io', 'DTSTAMP:' + now, 'DTSTART:' + d, 'DURATION:PT1H', 'SUMMARY:' + name, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n') + '\r\n';
  }
  function wall(ms, tz) { var p = {}; new Intl.DateTimeFormat('en-US', { timeZone: tz || 'UTC', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', weekday: 'short' }).formatToParts(new Date(ms)).forEach(function (x) { p[x.type] = x.value; }); return { y: +p.year, mo: +p.month, d: +p.day, h: +p.hour % 24, mi: +p.minute, wd: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday) }; }
  function pad(n) { return ('0' + n).slice(-2); }
  /** for repeating events: the next time (after now) with the same date and clock time in tz; monthly keeps the day (clamped to month end) */
  function nextOccurrence(o, now) { if (!o.repeat || o.t > now) return o.t; var w = wall(o.t, o.tz || 'UTC'), cur = wall(now, o.tz || 'UTC'), y = cur.y, mo = o.repeat === 'm' ? cur.mo : w.mo;
    for (var i = 0; i < 30; i++) { var dim = new Date(Date.UTC(y, mo, 0)).getUTCDate(), t = zonedToUtc(y + '-' + pad(mo) + '-' + pad(Math.min(w.d, dim)), pad(w.h) + ':' + pad(w.mi), o.tz || 'UTC'); if (t > now) return t; if (o.repeat === 'm') { mo++; if (mo > 12) { mo = 1; y++; } } else y++; } return o.t; }
  /** how many times a yearly event has come round (e.g. age or anniversary number) */
  function yearsSince(o, next) { return wall(next, o.tz || 'UTC').y - wall(o.t, o.tz || 'UTC').y; }
  /** other ways to say the time left */
  function totals(ms) { var a = Math.max(0, ms); return { weeks: Math.floor(a / 6048e5), daysLeft: Math.floor(a / 864e5), hours: Math.floor(a / 36e5), minutes: Math.floor(a / 6e4), sleeps: Math.ceil(a / 864e5) }; }
  /** working days between now and the event, in the event zone; weekend = weekday numbers 0=Sun..6=Sat (Gulf default Fri+Sat) */
  function workdays(from, to, tz, weekend) { weekend = weekend || [5, 6]; if (to <= from) return 0; var a = wall(from, tz || 'UTC'), b = wall(to, tz || 'UTC'), d = Date.UTC(a.y, a.mo - 1, a.d) + 864e5, end = Date.UTC(b.y, b.mo - 1, b.d), n = 0; for (var g = 0; d < end && g < 4000; d += 864e5, g++) if (weekend.indexOf(new Date(d).getUTCDay()) < 0) n++; return n; }
  function progress(start, t, now) { if (!start || t <= start) return null; return Math.max(0, Math.min(1, (now - start) / (t - start))); }
  function gcal(o, t) { var f = function (ms) { return new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); }; t = t || o.t; return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(o.name || 'Countdown') + '&dates=' + f(t) + '/' + f(t + 36e5) + (o.msg ? '&details=' + encodeURIComponent(o.msg) : ''); }
  function embed(url) { var u = String(url).replace(/#/, (String(url).indexOf('?') >= 0 ? '&' : '?') + 'embed=1#'); return '<iframe src="' + u.replace(/"/g, '&quot;') + '" width="100%" height="260" style="border:0;border-radius:16px" title="Countdown" loading="lazy"></iframe>'; }
  var PRESETS = [{ n: 'New Year', md: '01-01', tm: '00:00' }, { n: 'Kuwait National Day', md: '02-25', tm: '00:00', z: 'Asia/Kuwait' }, { n: 'Saudi National Day', md: '09-23', tm: '00:00', z: 'Asia/Riyadh' }, { n: 'UAE National Day', md: '12-02', tm: '00:00', z: 'Asia/Dubai' }, { n: 'Bahrain National Day', md: '12-16', tm: '00:00', z: 'Asia/Bahrain' }, { n: 'Qatar National Day', md: '12-18', tm: '00:00', z: 'Asia/Qatar' }, { n: 'Kerala Day (Kerala Piravi)', md: '11-01', tm: '00:00', z: 'Asia/Kolkata' }, { n: "India's Independence Day", md: '08-15', tm: '00:00', z: 'Asia/Kolkata' }];
  /** next date for a preset as YYYY-MM-DD */
  function presetDate(p, today) { var y = +today.slice(0, 4), d = y + '-' + p.md; return d < today ? (y + 1) + '-' + p.md : d; }
  return { wall: wall, nextOccurrence: nextOccurrence, yearsSince: yearsSince, totals: totals, workdays: workdays, progress: progress, gcal: gcal, embed: embed, PRESETS: PRESETS, presetDate: presetDate, THEMES: THEMES, offset: offset, zonedToUtc: zonedToUtc, parts: parts, encode: encode, decode: decode, validTz: validTz, ics: ics };
});
