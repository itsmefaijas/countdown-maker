(function () {
  'use strict';
  var C = window.Countdown, $ = function (id) { return document.getElementById(id); }, cur = null, tick = null;
  var here = (function () { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch (e) { return 'UTC'; } })();
  var ZONES = ['Asia/Muscat', 'Asia/Dubai', 'Asia/Riyadh', 'Asia/Qatar', 'Asia/Kuwait', 'Asia/Bahrain', 'Asia/Kolkata', 'Asia/Karachi', 'Asia/Dhaka', 'Asia/Manila', 'Asia/Singapore', 'Africa/Cairo', 'Europe/London', 'Europe/Paris', 'America/New_York', 'America/Los_Angeles', 'Australia/Sydney', 'UTC'];
  if (ZONES.indexOf(here) < 0) ZONES.unshift(here);
  ZONES.forEach(function (z) { var o = document.createElement('option'); o.value = z; o.textContent = z.replace(/_/g, ' ') + (z === here ? ' (yours)' : ''); $('tz').appendChild(o); }); $('tz').value = here;
  C.THEMES.forEach(function (t) { var o = document.createElement('option'); o.value = t; o.textContent = t[0].toUpperCase() + t.slice(1); $('theme').appendChild(o); });
  var d0 = new Date(Date.now() + 7 * 864e5); $('date').value = d0.getFullYear() + '-' + ('0' + (d0.getMonth() + 1)).slice(-2) + '-' + ('0' + d0.getDate()).slice(-2);
  function fmtWhen(o) {
    var opts = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }, mine = new Date(o.t).toLocaleString(undefined, opts), s = 'Your time: ' + mine;
    if (o.tz && o.tz !== here) { try { s += ' · ' + o.tz.replace(/_/g, ' ') + ': ' + new Date(o.t).toLocaleString(undefined, Object.assign({ timeZone: o.tz }, opts)); } catch (e) {} } return s;
  }
  function update() {
    var p = C.parts(cur.t - Date.now()); $('d').textContent = p.days; $('h').textContent = p.hours; $('m').textContent = ('0' + p.minutes).slice(-2); $('s').textContent = ('0' + p.seconds).slice(-2);
    $('state').textContent = p.past ? (p.days === 0 && p.hours === 0 ? "It's here! 🎉" : 'This happened ' + p.days + ' days and ' + p.hours + ' hours ago.') : '';
    document.title = (p.past ? 'Now: ' : p.days + 'd ' + p.hours + 'h · ') + (cur.name || 'Countdown');
  }
  function show(o) {
    cur = o; $('make').hidden = true; $('hdr').hidden = true; $('show').hidden = false; $('show').className = 'th-' + o.theme;
    $('title').textContent = o.name || 'Countdown'; $('when').textContent = fmtWhen(o); $('cmsg').textContent = ''; update(); clearInterval(tick); tick = setInterval(update, 1000);
  }
  function route() { var o = C.decode(location.hash); if (o) show(o); else { clearInterval(tick); $('show').hidden = true; $('make').hidden = false; $('hdr').hidden = false; document.title = 'Countdown Maker — make a countdown link for any event'; } }
  $('create').onclick = function () {
    var t = C.zonedToUtc($('date').value, $('time').value, $('tz').value); if (isNaN(t)) { $('err').textContent = 'Pick a date and a time.'; return; }
    $('err').textContent = ''; location.hash = C.encode({ t: t, name: $('name').value.trim(), tz: $('tz').value, theme: $('theme').value }); route();
  };
  $('copy').onclick = function () { var url = location.href; (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () { $('cmsg').textContent = 'Link copied. Anyone who opens it sees the time left in their own time zone.'; }, function () { $('cmsg').textContent = 'Copy this link: ' + url; }); };
  $('ics').onclick = function () { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([C.ics(cur)], { type: 'text/calendar' })); a.download = (cur.name || 'countdown').replace(/[^\w-]+/g, '-').toLowerCase() + '.ics'; document.body.appendChild(a); a.click(); a.remove(); };
  $('edit').onclick = function () { $('name').value = cur.name; location.hash = ''; route(); };
  window.addEventListener('hashchange', route);
  route();
})();
