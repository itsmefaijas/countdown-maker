const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../countdown.js');
test('time zones', () => {
  assert.equal(C.offset('Asia/Dubai', Date.UTC(2027, 0, 1)), 240); assert.equal(C.offset('Asia/Kolkata', Date.UTC(2027, 0, 1)), 330);
  assert.equal(C.zonedToUtc('2027-01-01', '00:00', 'Asia/Muscat'), Date.UTC(2026, 11, 31, 20, 0));
  assert.equal(C.zonedToUtc('2027-07-01', '12:00', 'Europe/London'), Date.UTC(2027, 6, 1, 11, 0), 'summer time');
  assert.equal(C.zonedToUtc('2027-01-15', '12:00', 'Europe/London'), Date.UTC(2027, 0, 15, 12, 0));
  assert.ok(isNaN(C.zonedToUtc('bad', '12:00', 'UTC'))); assert.ok(!C.validTz('Mars/Base'));
});
test('parts', () => {
  assert.deepEqual(C.parts(((2 * 24 + 3) * 3600 + 4 * 60 + 5) * 1000 + 999), { past: false, days: 2, hours: 3, minutes: 4, seconds: 5 });
  assert.equal(C.parts(-61000).past, true); assert.equal(C.parts(-61000).minutes, 1);
});
test('link round trip and safety', () => {
  const o = { t: Date.UTC(2027, 0, 3, 16, 0), name: 'Launch & party 🎉', tz: 'Asia/Dubai', theme: 'sea' };
  const h = C.encode(o); assert.match(h, /^#t=2027-01-03T16:00:00Z&n=/); assert.deepEqual(C.decode(h), o);
  assert.equal(C.decode('#t=nope'), null); assert.equal(C.decode('#t=2027-01-01T00:00:00Z&th=<x>&z=Evil/Zone').theme, 'night');
  assert.equal(C.decode('#t=2027-01-01T00:00:00Z&z=Evil/Zone').tz, '');
  assert.match(C.ics(o), /DTSTART:20270103T160000Z\r\n.*SUMMARY:Launch & party 🎉\r\n/s);
});
test('extra link fields', () => {
  const o = { t: Date.UTC(2027, 0, 3, 16, 0), name: 'Birthday', tz: 'Asia/Muscat', theme: 'sunrise', msg: 'Bring cake!', repeat: 'y', start: Date.UTC(2026, 11, 1), color: '#ff8800', done: 'Happy birthday!' };
  assert.deepEqual(C.decode(C.encode(o)), o);
  const bad = C.decode('#t=2027-01-01T00:00:00Z&r=x&c=zzz&s=2028-01-01T00:00:00Z'); assert.equal(bad.repeat, undefined); assert.equal(bad.color, undefined); assert.equal(bad.start, undefined);
});
test('repeating events', () => {
  const o = { t: C.zonedToUtc('1990-03-15', '00:00', 'Asia/Kolkata'), tz: 'Asia/Kolkata', repeat: 'y' };
  const n = C.nextOccurrence(o, Date.UTC(2026, 11, 27)); assert.equal(n, C.zonedToUtc('2027-03-15', '00:00', 'Asia/Kolkata')); assert.equal(C.yearsSince(o, n), 37);
  const m = { t: Date.UTC(2026, 0, 31, 9), tz: 'UTC', repeat: 'm' }; assert.equal(C.nextOccurrence(m, Date.UTC(2027, 1, 2)), Date.UTC(2027, 1, 28, 9), 'clamped to Feb 28');
  assert.equal(C.nextOccurrence({ t: 5, repeat: '' }, 10), 5);
});
test('totals, workdays, progress, links, presets', () => {
  assert.deepEqual(C.totals(8 * 864e5 + 3600e3), { weeks: 1, daysLeft: 8, hours: 193, minutes: 11580, sleeps: 9 });
  // Sun Dec 27 2026 -> Sun Jan 3 2027: Mon..Sat between = 28,29,30,31,1,2 -> minus Fri Jan 1, Sat Jan 2 = 4
  assert.equal(C.workdays(Date.UTC(2026, 11, 27, 8), Date.UTC(2027, 0, 3, 8), 'UTC'), 4); assert.equal(C.workdays(Date.UTC(2026, 11, 27, 8), Date.UTC(2027, 0, 3, 8), 'UTC', [0, 6]), 5);
  assert.equal(C.progress(100, 200, 125), 0.25); assert.equal(C.progress(null, 100, 25), null);
  assert.match(C.gcal({ t: Date.UTC(2027, 0, 3, 16), name: 'A&B' }), /text=A%26B&dates=20270103T160000Z\/20270103T170000Z/);
  assert.match(C.embed('https://x.io/c/#t=1'), /src="https:\/\/x.io\/c\/\?embed=1#t=1"/);
  assert.equal(C.presetDate(C.PRESETS[3], '2026-12-27'), '2027-12-02'); assert.equal(C.presetDate(C.PRESETS[5], '2026-12-01'), '2026-12-18');
});
