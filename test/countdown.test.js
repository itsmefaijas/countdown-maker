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
