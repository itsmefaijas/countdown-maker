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
    if (o.tz) q.push('z=' + encodeURIComponent(o.tz)); if (o.theme && THEMES.indexOf(o.theme) >= 0) q.push('th=' + o.theme); return '#' + q.join('&');
  }
  function decode(hash) {
    var out = {}; String(hash || '').replace(/^#/, '').split('&').forEach(function (kv) { var i = kv.indexOf('='); if (i > 0) { try { out[kv.slice(0, i)] = decodeURIComponent(kv.slice(i + 1)); } catch (e) {} } });
    var t = Date.parse(out.t || ''); if (isNaN(t)) return null;
    var tz = out.z && validTz(out.z) ? out.z : '';
    return { t: t, name: (out.n || '').slice(0, 80), tz: tz, theme: THEMES.indexOf(out.th) >= 0 ? out.th : 'night' };
  }
  function validTz(tz) { try { new Intl.DateTimeFormat('en-US', { timeZone: tz }); return true; } catch (e) { return false; } }
  function ics(o) {
    var d = new Date(o.t).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''), now = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    var name = String(o.name || 'Countdown').replace(/[\\;,]/g, function (c) { return '\\' + c; }).replace(/\n/g, ' ');
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//itsmefaijas//countdown-maker//EN', 'BEGIN:VEVENT', 'UID:' + d + '-countdown@itsmefaijas.github.io', 'DTSTAMP:' + now, 'DTSTART:' + d, 'DURATION:PT1H', 'SUMMARY:' + name, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n') + '\r\n';
  }
  return { THEMES: THEMES, offset: offset, zonedToUtc: zonedToUtc, parts: parts, encode: encode, decode: decode, validTz: validTz, ics: ics };
});
