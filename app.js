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
  var MK = 'countdown-mine', mine = (function () { try { return JSON.parse(localStorage.getItem(MK)) || []; } catch (e) { return []; } })(), fired = false, embedMode = /[?&]embed=1/.test(location.search);
  if (embedMode) document.body.classList.add('embed');
  function saveMine() { try { localStorage.setItem(MK, JSON.stringify(mine.slice(-30))); } catch (e) {} }
  function renderMine() { var ul = $('mineList'); ul.textContent = ''; if (!mine.length) { ul.appendChild(Object.assign(document.createElement('li'), { textContent: 'None yet.' })); return; } mine.slice().reverse().forEach(function (m) { var o = C.decode(m.hash); if (!o) return; var li = document.createElement('li'), a = document.createElement('a'), left = C.parts(C.nextOccurrence(o, Date.now()) - Date.now()); a.href = m.hash; a.textContent = (o.name || 'Countdown') + ' · ' + (left.past ? 'passed' : left.days + ' days left'); var x = document.createElement('button'); x.type = 'button'; x.textContent = '✕'; x.setAttribute('aria-label', 'Remove ' + (o.name || 'countdown')); x.onclick = function () { mine = mine.filter(function (y) { return y !== m; }); saveMine(); renderMine(); }; li.appendChild(a); li.appendChild(x); ul.appendChild(li); }); }
  function confetti() { var cv = $('confetti'), cx = cv.getContext && cv.getContext('2d'); if (!cx) return; cv.width = innerWidth; cv.height = innerHeight; cv.style.display = 'block'; var ps = []; for (var i = 0; i < 160; i++) ps.push({ x: Math.random() * cv.width, y: -20 - Math.random() * cv.height, v: 2 + Math.random() * 3, r: 3 + Math.random() * 4, c: ['#1E9FE6', '#F39C12', '#2ECC71', '#E74C3C', '#9B59B6', '#fff'][i % 6], s: Math.random() * 6 }); var n = 0; (function fr() { cx.clearRect(0, 0, cv.width, cv.height); ps.forEach(function (p) { p.y += p.v; p.x += Math.sin((p.y + p.s * 50) / 30); cx.fillStyle = p.c; cx.fillRect(p.x, p.y, p.r, p.r * 1.6); }); if (++n < 300) requestAnimationFrame(fr); else cv.style.display = 'none'; })(); }
  function chime() { if (!$('sound').checked) return; try { var a = new (window.AudioContext || window.webkitAudioContext)(); [523, 659, 784, 1047].forEach(function (f, i) { var o = a.createOscillator(), g = a.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0.0001, a.currentTime + i * 0.18); g.gain.exponentialRampToValueAtTime(0.25, a.currentTime + i * 0.18 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + i * 0.18 + 0.5); o.connect(g); g.connect(a.destination); o.start(a.currentTime + i * 0.18); o.stop(a.currentTime + i * 0.18 + 0.55); }); } catch (e) {} }
  function update() {
    var now = Date.now(), target = C.nextOccurrence(cur, now), p = C.parts(target - now); $('d').textContent = p.days; $('h').textContent = p.hours; $('m').textContent = ('0' + p.minutes).slice(-2); $('s').textContent = ('0' + p.seconds).slice(-2);
    $('state').textContent = p.past ? (p.days === 0 && p.hours === 0 ? (cur.done || "It's here! 🎉") : 'This happened ' + p.days + ' days and ' + p.hours + ' hours ago.') : '';
    if (p.past && p.days === 0 && p.hours === 0 && !fired) { fired = true; confetti(); chime(); }
    if (!p.past && target - now < 1500 && !fired) { fired = true; setTimeout(function () { confetti(); chime(); }, target - now); }
    var tt = C.totals(target - now), wd = C.workdays(now, target, cur.tz || here); $('extra').textContent = p.past ? '' : tt.weeks + ' weeks · ' + tt.hours.toLocaleString() + ' hours · ' + tt.minutes.toLocaleString() + ' minutes · ' + wd + ' working days (Sun–Thu) · ' + tt.sleeps + ' sleeps';
    if (cur.repeat === 'y' && cur.t < now) { var k = C.yearsSince(cur, target); var ord = k + (k % 100 >= 11 && k % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][k % 10] || 'th'); $('state').textContent = 'Comes round every year. This will be the ' + ord + ' time.'; }
    var pr = C.progress(cur.start, target, now); $('pbar').hidden = pr == null; if (pr != null) { $('pfill').style.width = (pr * 100).toFixed(2) + '%'; $('ptxt').textContent = Math.floor(pr * 100) + '% of the wait is done'; } else $('ptxt').textContent = '';
    document.title = (p.past ? 'Now: ' : p.days + 'd ' + p.hours + 'h · ') + (cur.name || 'Countdown');
  }
  function show(o) {
    cur = o; $('mine').hidden = true; $('make').hidden = true; $('hdr').hidden = true; $('show').hidden = false; $('show').className = 'th-' + o.theme;
    $('title').textContent = o.name || 'Countdown'; $('msgOut').textContent = o.msg || ''; fired = false; $('show').style.setProperty('--accent', o.color || ''); if (o.color) $('show').classList.add('acc');
    var tNext = C.nextOccurrence(o, Date.now()); $('when').textContent = fmtWhen(Object.assign({}, o, { t: tNext })); $('gcal').href = C.gcal(o, tNext); $('wa').href = 'https://wa.me/?text=' + encodeURIComponent((o.name || 'Countdown') + ' ⏳ ' + location.href); $('cmsg').textContent = ''; update(); clearInterval(tick); tick = setInterval(update, 1000);
  }
  function route() { var o = C.decode(location.hash); if (o) show(o); else { renderMine(); $('mine').hidden = false; clearInterval(tick); $('show').hidden = true; $('make').hidden = false; $('hdr').hidden = false; document.title = 'Countdown Maker — make a countdown link for any event'; } }
  $('create').onclick = function () {
    var t = C.zonedToUtc($('date').value, $('time').value, $('tz').value); if (isNaN(t)) { $('err').textContent = 'Pick a date and a time.'; return; }
    if (t < Date.now() && !$('rep').value && !window.confirm('That time has already passed. Make a "time since" counter instead?')) return;
    $('err').textContent = ''; var h = C.encode({ t: t, name: $('name').value.trim(), tz: $('tz').value, theme: $('theme').value, msg: $('msg').value.trim(), repeat: $('rep').value, start: $('prog').checked && t > Date.now() ? Date.now() : null, color: $('col').value.toLowerCase() !== '#1e9fe6' ? $('col').value : '', done: $('doneMsg').value.trim() });
    mine = mine.filter(function (m) { return m.hash !== h; }); mine.push({ hash: h }); saveMine(); location.hash = h; route();
  };
  $('copy').onclick = function () { var url = location.href; (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () { $('cmsg').textContent = 'Link copied. Anyone who opens it sees the time left in their own time zone.'; }, function () { $('cmsg').textContent = 'Copy this link: ' + url; }); };
  $('ics').onclick = function () { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([C.ics(cur)], { type: 'text/calendar' })); a.download = (cur.name || 'countdown').replace(/[^\w-]+/g, '-').toLowerCase() + '.ics'; document.body.appendChild(a); a.click(); a.remove(); };
  $('full').onclick = function () { var el = $('show'); if (document.fullscreenElement) document.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen(); };
  $('emb').onclick = function () { var code = C.embed(location.href); (navigator.clipboard ? navigator.clipboard.writeText(code) : Promise.reject()).then(function () { $('cmsg').textContent = 'Embed code copied. Paste it into your website.'; }, function () { $('cmsg').textContent = code; }); };
  C.PRESETS.forEach(function (p) { var b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = p.n; b.onclick = function () { var d = new Date(), td = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); $('name').value = p.n; $('date').value = C.presetDate(p, td); $('time').value = p.tm; if (p.z && Array.prototype.some.call($('tz').options, function (o) { return o.value === p.z; })) $('tz').value = p.z; $('rep').value = 'y'; }; $('presets').appendChild(b); });
  $('edit').onclick = function () { $('name').value = cur.name; $('msg').value = cur.msg || ''; $('rep').value = cur.repeat || ''; $('doneMsg').value = cur.done || ''; location.hash = ''; route(); };
  window.addEventListener('hashchange', route);
  route();
})();
