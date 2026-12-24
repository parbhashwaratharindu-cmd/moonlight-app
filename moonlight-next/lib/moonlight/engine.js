import { SEED, SEEDPOSTS, AV } from '../../data/seed';
import { SETS, META, SUBMAP, PSUB, MEDIA, MBY } from '../../data/categoriesMedia';
import { createBubbleOverlay } from './bubbleOverlay';

/* The Moonlight engine: the original imperative app (state, rendering, events), running inside one function so nothing touches window/document until it is called from the browser. */
export function initMoonlight() {
  if (typeof window === 'undefined' || window.__moonlightStarted) return; /* guards React Strict Mode's double effect */
  window.__moonlightStarted = true;

  const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://moonlight-app-five.vercel.app';
  const $ = s => document.querySelector(s);
  window.$ = $;

  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const CATS = [['films', '🎬 Films'], ['songs', '🎵 Songs'], ['pictures', '🖼️ Pictures'], ['work', '💼 Work'], ['apps', '💻 App / Software'], ['sites', '🌐 Site'], ['people', '👥 People']];
  const EMO = { films: '🎬', songs: '🎵', pictures: '🖼️', work: '💼', apps: '💻', sites: '🌐' };
  const SEGN = ['Hook', 'Peak', 'Finale'];
  const TABN = ['1: Start', '2: Middle', '3: End'];
  const PRE = {
    films: [['▶ Watch Online', 'p'], ['⬇ Download HD/4K'], ['💬 Subtitles (SRT)'], ['🎬 Official Trailer']],
    songs: [['🎵 Download MP3 (320kbps)', 'p'], ['🎥 Download MP4 / 4K Video'], ['🎧 Stream Full Track']],
    work: [['💬 WhatsApp Direct', 'wa'], ['📄 Apply Now', 'p'], ['🔗 Project Details']],
    pictures: [['⬇ Download Original', 'p'], ['🎨 Creator Portfolio']],
    apps: [['⬇ Download Installer / APK', 'p'], ['💻 GitHub / Docs'], ['🌐 Open Site'], ['🔔 Join Beta']],
    sites: [['🌐 Open Site', 'p'], ['💻 GitHub / Docs'], ['📄 About / Pricing'], ['🔔 Get Launch Link']]
  };
  const RAIL = [['home', 'Home'], ['reels', 'Reels'], ['messages', 'Messages'], ['search', 'Search'], ['notifs', 'Notifications'], ['create', 'Create'], ['profile', 'Profile']];
  const ICON = {
    home: '<path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z"/>',
    reels: '<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M3 9h18M9 3l3 6M15 3l3 6"/><path d="M10 13l5 3-5 3z"/>',
    messages: '<path d="M21 4L3 11l7 3 3 7z"/><path d="M10 14l11-10"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-5-5"/>',
    notifs: '<path d="M6 17v-6a6 6 0 0112 0v6l2 2H4z"/><path d="M10 21h4"/>',
    create: '<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M12 8v8M8 12h8"/>',
    profile: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/>'
  };
  const emb = (id, z) => `<svg viewBox="0 0 100 100" width="${z}" height="${z}" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" x2="1" spreadMethod="reflect"><stop offset="0" stop-color="#fde68a"/><stop offset=".5" stop-color="#7dd3fc"/><stop offset="1" stop-color="#e879f9"/><animateTransform attributeName="gradientTransform" type="translate" from="-1 0" to="1 0" dur="1.1s" repeatCount="indefinite"/></linearGradient></defs><path fill="url(#${id})" d="M60 8A42 42 0 1 0 92 64 34 34 0 0 1 60 8z"/><path fill="url(#${id})" d="M74 22l3.2 6.6 7.3 1-5.3 5.1 1.3 7.2-6.5-3.5-6.5 3.5 1.3-7.2-5.3-5.1 7.3-1z"/></svg>`;

  function hideSplash() {
    const s = $('#splash');
    if (!s) return;
    s.classList.add('out');
    s.style.display = 'none';
  }
  function splash(ms) {
    const s = $('#splash');
    if (!s) return;
    s.innerHTML = emb('sp', 120);
    s.style.display = 'grid';
    s.classList.remove('out');
    setTimeout(() => s.classList.add('out'), ms);
    setTimeout(() => { s.style.display = 'none'; }, ms + 450);
  }
  hideSplash();

  let st = {};
  const LS = 'moonlight.v2';
  try { st = JSON.parse(localStorage.getItem(LS) || '{}'); } catch (e) {}
  const DEFME = { n: 'You', h: '@you', r: 'Creator', b: 'Tap Edit Profile to add your bio and links.', s: {} };
  const S = {
    view: 'home',
    time: new Set(['now']),
    cat: 'films',
    q: '',
    prof: null,
    ptab: 'posts',
    subs: st.subs || {},
    me: st.me || DEFME,
    stars: new Set(st.stars || []),
    notify: new Set(st.notify || []),
    follow: new Set(st.follow || ['@nova.reel', '@kavi.beats']),
    dms: st.dms || {
      '@nova.reel': { unread: true, ts: 1, msgs: [{ m: 0, t: 'Loved your last post. Want to collab on a teaser?' }] },
      '@studio.mira': { unread: true, ts: 2, msgs: [{ m: 0, t: 'The motion gig is still open. Send me your reel!' }] }
    },
    notifs: st.notifs || [
      { i: '★', t: '@kavi.beats and 24 others starred “Glass Hours”', w: '2h ago', r: false },
      { i: '⏳', t: '“Meadow Mischief” drops in 4 days. Tap Notify me for a reminder.', w: '5h ago', r: false },
      { i: '🎬', t: '@nova.reel posted a new film: “Dream Machines”', w: 'Yesterday', r: false }
    ]
  };
  S.prof = S.me.h;

  function parseMaybeJson(val, fallback) {
    if (Array.isArray(val) || (val && typeof val === 'object')) return val;
    if (typeof val === 'string') {
      try { return JSON.parse(val); } catch (e) { return fallback; }
    }
    return fallback;
  }

  async function uploadMediaFile(file, folder = 'uploads') {
    const fd = new FormData();
    fd.append('folder', folder);
    fd.append('file', file);

    const res = await fetch(`${API_BASE}/api/upload`, {
      method: 'POST',
      body: fd
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok || !data.url) {
      throw new Error(data.error || data.detail || 'Upload failed');
    }

    return {
      url: data.url,
      mime: data.mime || file.type || 'application/octet-stream',
      name: data.name || file.name || 'file',
      size: data.size || file.size || 0
    };
  }

  function mapDbCreator(row, idx = 0) {
    const handle = row.handle || row.h || `@creator${idx + 1}`;
    const name = row.name || row.n || handle.replace(/^@/, '');
    const role = row.role || row.r || 'Creator';
    return {
      h: handle,
      n: name,
      r: role,
      b: row.bio || row.b || '',
      i: row.img_key || row.i || '',
      f: Number(row.followers ?? row.f ?? 0),
      s: row.socials && typeof row.socials === 'object' ? row.socials : (row.s || {})
    };
  }

  function mapDbPost(row, idx = 0) {
    const rawHue = parseMaybeJson(row.hue, null);
    const hue = Array.isArray(rawHue) && rawHue.length >= 2
      ? [Number(rawHue[0]) || 210, Number(rawHue[1]) || 260]
      : [(idx * 47) % 360, ((idx * 47) + 60) % 360];

    const rawSeg = parseMaybeJson(row.segments ?? row.seg, null);
    const seg = Array.isArray(rawSeg) && rawSeg.length
      ? rawSeg.map((item, i) => Array.isArray(item)
        ? [String(item[0] ?? SEGN[i] ?? `Part ${i + 1}`), String(item[1] ?? '—')]
        : [String(item?.title ?? SEGN[i] ?? `Part ${i + 1}`), String(item?.time ?? '—')])
      : [['Hook', '0:00'], ['Peak', '0:45'], ['Finale', '1:30']];

    const rawLinks = parseMaybeJson(row.links, []);
    const links = Array.isArray(rawLinks)
      ? rawLinks.map(l => ({
        l: l.l || l.label || 'Open',
        u: l.u || l.url || '#',
        k: l.k || l.kind || ''
      }))
      : [];

    const media = parseMaybeJson(row.media, null);
    const vid = media?.kind === 'video'
      ? media.vid
      : parseMaybeJson(row.vid ?? row.video, null);
    const imgs = media?.kind === 'images'
      ? media.urls
      : parseMaybeJson(row.imgs ?? row.images, null);
    const audio = media?.kind === 'audio' ? media.url : null;
    const fileDoc = media?.kind === 'file' ? media : null;

    return {
      id: row.id ?? `db-${idx + 1}`,
      cat: row.cat || row.category || 'films',
      h: Number(row.time_offset ?? row.h ?? 0),
      title: row.title || 'Untitled',
      by: row.author_handle || row.by || '@you',
      desc: row.description || row.desc || '',
      hue,
      seg,
      links,
      media,
      vid: vid && typeof vid === 'object' ? vid : null,
      imgs: Array.isArray(imgs) && imgs.length ? imgs : null,
      audio,
      fileDoc,
      stars: Number(row.stars ?? 0),
      mine: (row.author_handle || row.by) === S.me.h
    };
  }

  let posts = [...(st.mine || []).map(p => ({ ...p, vid: null })), ...SEEDPOSTS];
  let DR = null;
  let dbCreators = null;

  function save() {
    try {
      localStorage.setItem(LS, JSON.stringify({
        me: S.me,
        subs: S.subs,
        mine: posts.filter(p => p.mine).map(p => ({ ...p, vid: null })),
        stars: [...S.stars],
        notify: [...S.notify],
        follow: [...S.follow],
        dms: S.dms,
        notifs: S.notifs
      }));
    } catch (e) {}
  }

  const ps = {};
  const bucket = h => h > 24 ? 'soon' : h >= -24 ? 'now' : 'past';
  const roster = () => Array.isArray(dbCreators) && dbCreators.length ? dbCreators : SEED;
  const people = () => [S.me, ...roster().filter(p => p.h !== S.me.h)];
  const person = h => people().find(p => p.h === h);
  const starN = p => p.stars + (S.stars.has(p.id) ? 1 : 0);
  const when = h => {
    if (h > 24) { const d = Math.floor(h / 24); return `Drops in ${d}d ${Math.round(h % 24)}h`; }
    if (h >= -24) return h > 0 ? `In ${Math.round(h)}h` : h > -12 ? 'Today' : 'Yesterday';
    return `${Math.round(-h / 24)}d ago`;
  };
  function toast(t) { const e = $('#toast'); if (!e) return; e.textContent = t; e.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('show'), 2200); }
  const av = (u, z = 34) => `<div class="av" style="width:${z}px;height:${z}px;font-size:${z / 2.4}px"><span>${esc((u ? u.n : '?')[0]).toUpperCase()}</span>${u && u.i ? `<img src="${AV(u.i)}" alt="" loading="lazy" onerror="this.remove()">` : ''}</div>`;
  const unreadDm = () => Object.values(S.dms).filter(c => c.unread).length;
  const subOK = () => true, subOKP = () => true;

  function chrome() {
    const t = S.time, b = (k, l, c = '') => `<button class="tbtn ${c} ${t.has(k) ? 'on' : ''}" data-t="${k}" aria-pressed="${t.has(k)}">${l}</button>`;
    if ($('#times')) $('#times').innerHTML = b('past', 'PAST') + b('now', 'NOW') + b('soon', 'SOON', 'soon') + `<button class="tbtn combo ${t.has('past') && t.has('now') ? 'on' : ''}" data-t="both">Past + Now</button>`;
    if ($('#cats')) $('#cats').innerHTML = CATS.map(c => `<button class="pill ${S.cat === c[0] ? 'on' : ''}" data-c="${c[0]}">${c[1]}</button>`).join('');
    if ($('#times')) $('#times').style.display = S.view === 'profile' ? 'none' : '';
    if ($('#cats')) $('#cats').style.display = S.view === 'home' ? '' : 'none';
    if ($('#rail')) $('#rail').innerHTML = `<button class="logo" data-nav="logo">${emb('lg', 32)}<span>Moonlight</span></button>` + RAIL.map(([k, l]) => {
      const on = (k === 'home' && S.view === 'home' && !DR) || (k === 'reels' && S.view === 'reels' && !DR) || (k === 'profile' && S.view === 'profile' && S.prof === S.me.h && !DR) || (DR && ((k === 'messages' && DR.k === 'msg') || (k === 'notifs' && DR.k === 'notif')));
      const n = k === 'messages' ? unreadDm() : k === 'notifs' ? S.notifs.filter(x => !x.r).length : 0;
      return `<button class="nv ${on ? 'on' : ''}" data-nav="${k}" aria-label="${l}"><svg viewBox="0 0 24 24">${ICON[k]}</svg><span>${l}</span>${n ? `<b class="badge">${n}</b>` : ''}</button>`;
    }).join('');
  }

  const match = p => { const q = (S.q || '').toLowerCase().replace(/^@/, ''); return !q || (p.title + p.by + p.desc).toLowerCase().includes(q); };
  const list = c => posts.filter(p => (c === 'all' ? true : p.cat === c) && S.time.has(bucket(p.h)) && match(p) && subOK(p)).sort((a, b) => S.time.has('soon') ? a.h - b.h : b.h - a.h);
  const tlab = () => { const t = S.time; return t.has('soon') ? 'Soon' : t.has('past') && t.has('now') ? 'Past + Now, newest first' : t.has('past') ? 'Past' : 'Now'; };

  function feed(L, h, sub, emp) {
    if ($('#h1')) $('#h1').textContent = h;
    if ($('#sub')) $('#sub').textContent = sub;
    if ($('#out')) {
      $('#out').innerHTML = L.length ? `<div class="grid">${L.map(card).join('')}</div>` : `<div class="empty">${emp || 'Nothing here yet.<br>Try another time or category, or tap Create to post something.'}</div>`;
      $('#out').querySelectorAll('.card').forEach(c => io.observe(c));
    }
  }

  function render() {
    chrome();
    Object.values(ps).forEach(s => s.playing = false);
    document.body.classList.toggle('reels-mode', S.view === 'reels');
    if ($('#hd')) $('#hd').style.display = S.view === 'profile' ? 'none' : '';
    if (S.view === 'profile') return profileView();
    if (S.view === 'reels') return feed(list('all'), 'Reels · ' + tlab(), 'Full-screen teasers. Scroll for the next one.');
    if (S.cat === 'people') {
      const q = (S.q || '').toLowerCase().replace(/^@/, ''), L = people().filter(p => (!q || (p.h + p.n).toLowerCase().includes(q)) && subOKP(p));
      if ($('#h1')) $('#h1').textContent = 'People';
      if ($('#sub')) $('#sub').textContent = 'Creators and explorers. Search by @handle.';
      if ($('#out')) $('#out').innerHTML = L.length ? `<div class="grid">${L.map(pcard).join('')}</div>` : `<div class="empty">No one matches “${esc(S.q)}”. Try a different @handle.</div>`;
      return;
    }
    feed(list(S.cat), `${CATS.find(c => c[0] === S.cat)[1]} · ${tlab()}`, S.time.has('soon') ? 'Upcoming drops, soonest first. Tap Notify me for a reminder.' : 'You choose the time window. No algorithm in between.');
  }

  function extraMediaHtml(p) {
    let out = '';
    if (p.audio) {
      out += `<div class="media-extra" style="padding:8px 12px"><audio controls preload="metadata" src="${esc(p.audio)}" style="width:100%"></audio></div>`;
    }
    if (p.fileDoc && p.fileDoc.url) {
      const name = esc(p.fileDoc.name || 'Download file');
      out += `<div class="media-extra" style="padding:6px 12px"><a class="lk" target="_blank" rel="noopener noreferrer" download="${name}" href="${esc(p.fileDoc.url)}">📎 ${name}</a></div>`;
    }
    return out;
  }

  function card(p) {
    const s = ps[p.id] || (ps[p.id] = { seg: 0, t: 0, playing: false, muted: true, real: !!p.vid, step: p.cat === 'pictures' ? 2 : 1 });
    const u = person(p.by), soon = bucket(p.h) === 'soon', media = p.vid || p.imgs, on = S.stars.has(p.id);
    return `<article class="card" data-id="${p.id}"><div class="chd"><button data-prof="${esc(p.by)}" aria-label="Open profile">${av(u)}</button><div><button class="hand" data-prof="${esc(p.by)}">${esc(p.by)}</button>${u && u.r === 'Creator' ? '<span class="ver" title="Verified creator">✓</span>' : ''}<div class="mut">${CATS.find(c => c[0] === p.cat)[1]}</div></div><div class="when">${when(p.h)}</div></div>
 <div class="stage paused${media ? ' hasv' : ''}" data-stage style="background:linear-gradient(160deg,hsl(${p.hue[0]} 75% 40%),hsl(${p.hue[1]} 70% 10%))">${p.vid ? `<video playsinline preload="metadata" muted data-cur="${esc(segSrc(p, 0))}" src="${esc(segSrc(p, 0))}"></video>` : ''}${p.imgs ? `<img class="pimg" data-img data-cur="${esc(p.imgs[0])}" src="${esc(p.imgs[0])}" alt="" onerror="this.remove()">` : ''}<span class="glyph">${EMO[p.cat]}</span><div class="ctl">${p.vid ? '<button data-mute aria-label="Mute">🔇</button>' : ''}</div><span class="state">▶</span><h3>${esc(p.title)}</h3><div class="seglab" data-lab></div>${p.cat === 'songs' ? '<div class="eq"><i></i><i></i><i></i><i></i></div>' : ''}</div>
 ${extraMediaHtml(p)}
 <div class="bars">${[0, 1, 2].map(i => `<div class="bar"><i data-b="${i}"></i></div>`).join('')}</div>
 <div class="tabs">${TABN.map((n, i) => `<button class="tab" data-seg="${i}">${n}</button>`).join('')}</div>
 <div class="acts2"><button class="star ${on ? 'on' : ''}" data-star aria-label="Star"><b>${on ? '★' : '☆'}</b> ${starN(p)}</button>${p.by !== S.me.h ? `<button class="mbtn" data-msg="${esc(p.by)}">💬 Message</button>` : ''}</div>
 <p class="desc">${esc(p.desc)}</p>${soon ? `<div class="cd"><span>⏳ ${when(p.h)}</span><button class="notif ${S.notify.has(p.id) ? 'on' : ''}" data-notify>${S.notify.has(p.id) ? '✓ Reminder set' : 'Notify me'}</button></div>` : ''}
 <div class="dock">${p.links.map(l => `<a class="lk ${l.k}" target="_blank" rel="noopener noreferrer" href="${esc(l.u)}">${esc(l.l)}</a>`).join('')}</div></article>`;
  }

  function paint(el, p) {
    const s = ps[p.id]; if (!el || !s) return;
    el.querySelectorAll('[data-b]').forEach(b => { const i = +b.dataset.b; b.style.width = (i < s.seg ? 100 : i === s.seg ? s.t : 0) + '%'; });
    el.querySelectorAll('[data-seg]').forEach(b => b.classList.toggle('on', +b.dataset.seg === s.seg));
    const sg = p.seg[s.seg] || ['', '']; const lab = el.querySelector('[data-lab]'); if (lab) lab.textContent = `Part ${s.seg + 1}: ${SEGN[s.seg]} · ${sg[0]} (${sg[1]})`;
    const stg = el.querySelector('[data-stage]'); if (stg) { stg.classList.toggle('playing', s.playing); stg.classList.toggle('paused', !s.playing); }
    const m = el.querySelector('[data-mute]'); if (m) m.textContent = s.muted ? '🔇' : '🔊';
    const im = el.querySelector('[data-img]'); if (im && p.imgs && im.dataset.cur !== p.imgs[s.seg]) { im.dataset.cur = p.imgs[s.seg]; im.src = p.imgs[s.seg]; }
  }
  function paintAll() { document.querySelectorAll('.card').forEach(el => { const p = posts.find(x => x.id == el.dataset.id); if (p) paint(el, p); }); }
  setInterval(() => { let any = 0; for (const id in ps) { const s = ps[id]; if (!s.playing || s.real) continue; any = 1; s.t += s.step; if (s.t >= 100) { s.t = 0; s.seg = (s.seg + 1) % 3; } } if (any) { document.querySelectorAll('video:not(.smv)').forEach(v => v.pause()); paintAll(); } }, 100);
  const io = new IntersectionObserver(es => es.forEach(e => {
    const s = ps[e.target.dataset.id]; if (!s) return;
    if (s.real) { const v = e.target.querySelector('video'); if (!v) return; if (e.isIntersecting && e.intersectionRatio > .7) v.play().catch(() => {}); else v.pause(); return; }
    if (e.isIntersecting && e.intersectionRatio > .7) { Object.values(ps).forEach(x => x.playing = false); s.playing = true; } else s.playing = false; paintAll();
  }), { threshold: [.7] });

  /* video engine */
  const segSrc = (p, i) => p.vid.mode === 'clips' ? p.vid.srcs[i] : p.vid.src;
  function startOf(p, i, v) { if (p.vid.mode === 'clips') return 0; const d = v.duration || 0, t = p.vid.starts[i]; return t != null ? Math.min(t, Math.max(d - 1, 0)) : Math.max(0, [0, (d - 10) / 2, d - 10][i]); }
  function endOf(p, i, v) { const d = v.duration || 0; return p.vid.mode === 'clips' ? d : Math.min(startOf(p, i, v) + 10, d); }
  function goSeg(p, i, play) {
    const c = document.querySelector(`.card[data-id="${p.id}"]`); if (!c) return;
    const v = c.querySelector('video'), s = ps[p.id], src = segSrc(p, i); s.seg = i; s.t = 0; s.adv = performance.now();
    const seek = () => { v.currentTime = startOf(p, i, v); if (play) v.play().catch(() => {}); };
    if (v.dataset.cur !== src) { v.dataset.cur = src; v.src = src; v.addEventListener('loadedmetadata', seek, { once: true }); }
    else if (v.readyState > 0) seek(); else v.addEventListener('loadedmetadata', seek, { once: true });
    paint(c, p);
  }
  const vctx = e => { const v = e.target; if (!(v instanceof HTMLVideoElement)) return null; const c = v.closest('.card'), p = c && posts.find(x => x.id == c.dataset.id); return p && p.vid ? { v, c, p, s: ps[p.id] } : null; };
  document.addEventListener('timeupdate', e => { const x = vctx(e); if (!x) return; const { v, p, s } = x, a = startOf(p, s.seg, v), b = endOf(p, s.seg, v); s.t = Math.max(0, Math.min(100, 100 * (v.currentTime - a) / Math.max(b - a, .1))); if (!v.paused && v.currentTime >= b - .08) goSeg(p, (s.seg + 1) % 3, true); else paint(x.c, p); }, true);
  document.addEventListener('ended', e => { const x = vctx(e); if (x && performance.now() - (x.s.adv || 0) > 600) goSeg(x.p, (x.s.seg + 1) % 3, true); }, true);
  document.addEventListener('play', e => { const x = vctx(e); if (!x) return; document.querySelectorAll('video:not(.smv)').forEach(o => { if (o !== x.v) o.pause(); }); Object.values(ps).forEach(q => { if (!q.real) q.playing = false; }); x.s.playing = true; paintAll(); }, true);
  document.addEventListener('pause', e => { const x = vctx(e); if (!x) return; x.s.playing = false; paint(x.c, x.p); }, true);
  document.addEventListener('loadedmetadata', e => { const x = vctx(e); if (x && x.v.paused && x.v.dataset.init !== x.v.dataset.cur) { x.v.dataset.init = x.v.dataset.cur; x.v.currentTime = startOf(x.p, x.s.seg, x.v); } }, true);
  let errT;
  document.addEventListener('error', e => { const x = vctx(e); if (!x) return; x.p.vid = null; x.s.real = false; x.s.playing = false; clearTimeout(errT); errT = setTimeout(render, 60); }, true);

  /* stars */
  function paintStar(c, p) { const b = c.querySelector('[data-star]'), on = S.stars.has(p.id); if (!b) return; b.classList.toggle('on', on); b.innerHTML = `<b>${on ? '★' : '☆'}</b> ${starN(p)}`; if (on) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); } }
  function burst(c, big) {
    if (big) { const e = document.createElement('span'); e.className = 'sb'; e.textContent = '★'; const stg = c.querySelector('.stage'); if (stg) stg.appendChild(e); setTimeout(() => e.remove(), 900); }
    else { const b = c.querySelector('[data-star]'); if (!b) return; for (let k = 0; k < 8; k++) { const e = document.createElement('i'); e.className = 'pt'; const a = k * Math.PI / 4; e.style.cssText = `--dx:${Math.cos(a) * 34}px;--dy:${Math.sin(a) * 34}px;background:${k % 2 ? '#FACC15' : '#25D3EE'}`; b.appendChild(e); setTimeout(() => e.remove(), 600); } }
  }
  function toggleStar(p, card, only) {
    const on = S.stars.has(p.id); if (on && only) { burst(card, 1); return; }
    on ? S.stars.delete(p.id) : S.stars.add(p.id); save();
    const numericId = Number(p.id);
    const canSyncDb = Number.isInteger(numericId) && numericId > 0 && numericId <= 2147483647;
    if (canSyncDb) {
      fetch(`${API_BASE}/api/moonlight`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: numericId, delta: on ? -1 : 1 })
      }).catch(() => {});
    }
    document.querySelectorAll(`.card[data-id="${p.id}"]`).forEach(c => paintStar(c, p));
    if (!on) burst(card, only);
  }
  function stageTog(card, p, s) { if (s.real) { const v = card.querySelector('video'); if (v) v.paused ? v.play().catch(() => {}) : v.pause(); } else { const w = s.playing; Object.values(ps).forEach(x => x.playing = false); s.playing = !w; paintAll(); } }

  /* people + profile */
  function socs(u) {
    const m = { fb: ['f', '#1877F2', 'https://facebook.com/'], wa: ['WA', '#25D366', 'https://wa.me/'], yt: ['▶', '#FF0000', 'https://youtube.com/@'], ig: ['IG', 'linear-gradient(45deg,#feda75,#d62976,#962fbf)', 'https://instagram.com/'], tt: ['TT', '#111;border:1px solid #25D3EE;box-shadow:2px 2px 0 #FE2C55', 'https://tiktok.com/@'] };
    return `<div class="soc">${Object.keys(m).filter(k => u.s[k]).map(k => `<a target="_blank" rel="noopener noreferrer" style="background:${m[k][1]}" title="${k}" href="${m[k][2]}${encodeURIComponent(k === 'wa' ? u.s[k].replace(/[^\d]/g, '') : u.s[k])}">${m[k][0]}</a>`).join('')}</div>`;
  }
  const pcard = u => { const n = posts.filter(p => p.by === u.h).length; return `<div class="pc"><div class="chd" style="padding:0">${av(u, 46)}<div><b>${esc(u.n)}</b>${u.r === 'Creator' ? '<span class="ver">✓</span>' : ''}<div class="mut" style="font-size:14px">${esc(u.h)}<span class="role ${u.r === 'Creator' ? 'c' : ''}">${u.r}</span></div></div></div><p class="desc" style="padding:0">${esc(u.b)}</p>${socs(u)}<button class="btn g" data-prof="${esc(u.h)}">View profile · ${n} post${n === 1 ? '' : 's'}</button></div>`; };
  function profileView() {
    const u = person(S.prof) || S.me, me = u.h === S.me.h, mine = posts.filter(p => p.by === u.h);
    const stars = me ? S.stars.size : mine.reduce((a, p) => a + p.stars, 0), fol = me ? S.follow.size : u.f;
    let L = mine; if (me && S.ptab === 'starred') L = posts.filter(p => S.stars.has(p.id));
    if ($('#out')) {
      $('#out').innerHTML = `<section class="ph">${av(u, 104)}<div class="pi"><div class="pn"><h2>${esc(u.n)}${u.r === 'Creator' ? '<span class="ver" style="width:20px;height:20px;font-size:12px" title="Verified creator">✓</span>' : ''}</h2><span class="role ${u.r === 'Creator' ? 'c' : ''}" style="margin:0">${u.r}</span></div><div class="mut" style="font-size:15px">${esc(u.h)}</div>
 <div class="stats"><div><b>${mine.length}</b><span class="mut">Posts</span></div><div><b>${stars}</b><span class="mut">Starred</span></div><div><b>${fol}</b><span class="mut">Following</span></div></div><p class="desc" style="padding:0">${esc(u.b)}</p>${socs(u)}
 <div class="chips" style="margin:0">${me ? '<button class="btn" data-edit>Edit Profile</button>' : `<button class="btn ${S.follow.has(u.h) ? 'g' : ''}" data-follow="${esc(u.h)}">${S.follow.has(u.h) ? 'Following' : 'Follow'}</button><button class="btn g" data-msg="${esc(u.h)}">Message</button>`}</div></div></section>
 <div class="ptabs">${me ? `<button class="ptab ${S.ptab === 'posts' ? 'on' : ''}" data-ptab="posts">My Posts</button><button class="ptab ${S.ptab === 'starred' ? 'on' : ''}" data-ptab="starred">Starred ★</button>` : '<button class="ptab on">Posts</button>'}</div>
 ${L.length ? `<div class="grid">${L.map(card).join('')}</div>` : `<div class="empty">${me && S.ptab === 'starred' ? 'Tap ☆ on any post and it lands here.' : me ? 'Tap Create to publish your first post.' : 'No posts yet.'}</div>`}`;
      $('#out').querySelectorAll('.card').forEach(c => io.observe(c));
    }
  }

  /* drawers: messages + notifications */
  const REPL = ['Thanks for reaching out! Tell me more.', 'Love it. Send me details and I’ll get back to you today.', 'Sounds good. Check my links for my latest work.', 'Interesting! Can you share a sample?'];
  function openDr(k, h) { DR = { k, h }; renderDr(); if (k === 'notif') { S.notifs.forEach(n => n.r = true); save(); } chrome(); }
  function openDm(h) { if (!S.dms[h]) S.dms[h] = { unread: false, ts: Date.now(), msgs: [] }; S.dms[h].unread = false; save(); openDr('msg', h); }
  function renderDr() {
    const d = $('#dr'); if (!d) return; if (!DR) { d.classList.remove('show'); return; } d.classList.add('show');
    const x = '<button class="ic" data-drc aria-label="Close">×</button>';
    if (DR.k === 'notif') { d.innerHTML = `<div class="dh"><b>Notifications</b>${x}</div>` + (S.notifs.length ? S.notifs.map(n => `<div class="nt ${n.r ? '' : 'un'}"><span>${n.i}</span><div>${esc(n.t)}<div class="mut">${esc(n.w)}</div></div></div>`).join('') : '<div class="empty">No notifications yet.</div>'); return; }
    if (DR.h) {
      const u = person(DR.h), c = S.dms[DR.h];
      d.innerHTML = `<div class="dh"><button class="ic" data-back aria-label="Back">←</button><div style="flex:1"><b style="font-size:16px">${esc(u ? u.n : DR.h)}</b><div class="mut">${esc(DR.h)}</div></div>${x}</div><div class="msgs">${c.msgs.length ? c.msgs.map(m => `<div class="bub ${m.m ? 'me' : ''}">${esc(m.t)}</div>`).join('') : '<div class="empty" style="padding:30px 0">Say hello to ' + esc(DR.h) + '.</div>'}</div><div class="dmf"><input class="f" id="dmi" placeholder="Message" maxlength="400" autocomplete="off"><button class="btn" data-send>Send</button></div>`;
      const m = d.querySelector('.msgs'); if (m) m.scrollTop = m.scrollHeight; if ($('#dmi')) $('#dmi').focus(); return;
    }
    const L = Object.entries(S.dms).sort((a, b) => b[1].ts - a[1].ts);
    d.innerHTML = `<div class="dh"><b>Messages</b>${x}</div>` + (L.length ? L.map(([h, c]) => { const u = person(h), l = c.msgs[c.msgs.length - 1]; return `<button class="row2" data-thread="${esc(h)}">${av(u, 44)}<div class="t"><b>${esc(u ? u.n : h)}</b><div class="mut t">${l ? esc(l.t) : 'No messages yet'}</div></div>${c.unread ? '<span class="dot"></span>' : ''}</button>`; }).join('') : '<div class="empty">Tap Message on any post or profile to start a chat.</div>');
  }
  function sendDm() {
    const i = $('#dmi'); if (!i) return; const v = i.value.trim(); if (!v) return; const h = DR.h, c = S.dms[h]; c.msgs.push({ m: 1, t: v }); c.ts = Date.now(); c.unread = false; save(); renderDr();
    setTimeout(() => { c.msgs.push({ m: 0, t: REPL[Math.random() * REPL.length | 0] }); c.ts = Date.now(); c.unread = !(DR && DR.h === h); save(); renderDr(); chrome(); }, 1100);
  }
  function nav(k) {
    if (k !== 'messages' && k !== 'notifs' && k !== 'search' && DR) { DR = null; renderDr(); }
    if (k === 'logo') { S.view = 'home'; S.q = ''; if ($('#q')) $('#q').value = ''; splash(600); }
    else if (k === 'home') { S.view = 'home'; }
    else if (k === 'reels') { S.view = 'reels'; }
    else if (k === 'profile') { S.view = 'profile'; S.prof = S.me.h; S.ptab = 'posts'; }
    else if (k === 'messages') { openDr('msg'); return; }
    else if (k === 'notifs') { openDr('notif'); return; }
    else if (k === 'search') { scrollTo(0, 0); if ($('#q')) $('#q').focus(); return; }
    else if (k === 'create') { addModal(); return; }
    render(); scrollTo(0, 0);
  }

  /* modals */
  function open(html) { if ($('#sh')) $('#sh').innerHTML = html; if ($('#md')) $('#md').classList.add('show'); }
  function close() { if ($('#md')) $('#md').classList.remove('show'); }
  function meModal() {
    const m = S.me, f = (k, l) => `<label>${l}</label><input class="f" id="m_${k}" value="${esc(m.s[k] || '')}">`;
    open(`<h2>Edit profile</h2><div class="row"><div style="flex:1"><label>Name</label><input class="f" id="m_n" value="${esc(m.n)}"></div><div style="flex:1"><label>@ID</label><input class="f" id="m_h" value="${esc(m.h)}"></div></div><label>Role</label><select class="f" id="m_r"><option ${m.r === 'Creator' ? 'selected' : ''}>Creator</option><option ${m.r === 'Explorer' ? 'selected' : ''}>Explorer</option></select><label>Bio</label><textarea class="f" id="m_b" rows="2">${esc(m.b || '')}</textarea>${f('fb', 'Facebook username')}${f('wa', 'WhatsApp number (with country code)')}${f('yt', 'YouTube handle')}${f('ig', 'Instagram username')}${f('tt', 'TikTok username')}<div class="acts"><button class="btn g" data-close>Cancel</button><button class="btn" data-saveme>Save profile</button></div>`);
  }
  function saveMe() {
    const old = S.me.h, h = '@' + $('#m_h').value.trim().replace(/^@+/, '').toLowerCase().replace(/\s+/g, '.'), n = $('#m_n').value.trim();
    if (!n || h.length < 3) { toast('Add a name and an @ID of 2+ characters'); return; }
    if (SEED.some(p => p.h === h)) { toast(h + ' is taken. Pick another @ID'); return; }
    const me = { n, h, r: $('#m_r').value, b: $('#m_b').value.trim() || 'New on Moonlight.', s: {} };
    ['fb', 'wa', 'yt', 'ig', 'tt'].forEach(k => { const v = $('#m_' + k).value.trim(); if (v) me.s[k] = v; });
    posts.forEach(p => { if (p.by === old && p.mine) p.by = h; }); S.me = me; S.prof = h; save(); close(); render(); toast('Profile saved');
  }

  let draft = [], vf = { mode: 'single' };
  function addModal() {
    draft = []; vf = { mode: 'single' };
    open(`<h2>Create post</h2><div class="row"><div style="flex:1"><label>Time</label><select class="f" id="c_t"><option value="-72">Past</option><option value="0" selected>Now</option><option value="72">Soon</option></select></div><div style="flex:1"><label>Category</label><select class="f" id="c_c">${CATS.filter(c => c[0] !== 'people').map(c => `<option value="${c[0]}">${c[1]}</option>`).join('')}</select></div></div><label>Title</label><input class="f" id="c_ti" maxlength="60"><label>Description (add #tags)</label><textarea class="f" id="c_d" rows="2" maxlength="160"></textarea>
 <label>3 teaser segments (title and timestamp)</label>${[0, 1, 2].map(i => `<div class="row" style="margin-bottom:6px"><input class="f" id="c_s${i}" placeholder="Part ${i + 1}: ${SEGN[i]}" style="flex:2"><input class="f" id="c_x${i}" placeholder="${['0:00', '0:45', '1:30'][i]}" style="flex:1"></div>`).join('')}
 <div id="vwrap"><label>Video from your computer (optional)</label><div class="chips"><button data-vm="single" class="on">One video + timestamps</button><button data-vm="clips">3 separate clips</button></div><div id="vsec"></div></div>
 <div id="mwrap" style="margin-top:8px"><label>Photo, Audio, or File upload (optional — saved to Supabase Storage)</label><input class="f" type="file" id="mf0" accept="image/*,audio/*,.pdf,.zip,.apk,.doc,.docx,.txt"></div>
 <label>Action buttons</label><div class="chips" id="pre"></div><div id="lrows"></div><div class="chips"><button data-addrow>+ Custom button</button></div><div class="acts"><button class="btn g" data-close>Cancel</button><button class="btn" data-publish>Publish</button></div>`);
    presets(); vsec();
  }
  const presets = () => { $('#pre').innerHTML = PRE[$('#c_c').value].map((p, i) => `<button data-pre="${i}">${esc(p[0])}</button>`).join(''); };
  const rows = () => { $('#lrows').innerHTML = draft.map((d, i) => `<div class="row" style="margin-top:6px"><input class="f" data-dl="${i}" value="${esc(d.l)}" placeholder="Label" style="flex:2"><input class="f" data-du="${i}" value="${esc(d.u)}" placeholder="https://…" style="flex:3"><button class="ic" data-rm="${i}" aria-label="Remove">×</button></div>`).join(''); };
  const parseT = s => { s = String(s).trim(); if (!s) return null; const a = s.split(':').map(Number); return a.some(isNaN) ? null : a.reduce((t, x) => t * 60 + x, 0); };
  function vsec() {
    const w = $('#vwrap'); if (!w) return;
    w.style.display = $('#c_c').value === 'pictures' ? 'none' : '';
    w.querySelectorAll('[data-vm]').forEach(b => b.classList.toggle('on', b.dataset.vm === vf.mode));
    $('#vsec').innerHTML = vf.mode === 'single'
      ? `<input class="f" type="file" accept="video/*" id="vf0"><p class="note">Segments start at the three timestamps above (seconds or m:ss) and play about 10 seconds each.</p>`
      : [0, 1, 2].map(i => `<label>Part ${i + 1}: ${SEGN[i]} clip</label><input class="f" type="file" accept="video/*" data-vc="${i}">`).join('') + `<p class="note">Pick up to three clips. A missing part reuses your first clip.</p>`;
  }

  async function publish() {
    const ti = $('#c_ti').value.trim(); if (!ti) { toast('Add a title first'); return; }
    const c = $('#c_c').value, h = +$('#c_t').value;
    const seg = [0, 1, 2].map(i => [$('#c_s' + i).value.trim() || SEGN[i], $('#c_x' + i).value.trim() || '—']);
    const links = draft.filter(d => d.l.trim() && d.u.trim()).map(d => ({ l: d.l.trim(), u: /^(https?:|mailto:)/i.test(d.u.trim()) ? d.u.trim() : 'https://' + d.u.trim(), k: d.k || '' }));

    let vid = null, imgs = null, audio = null, fileDoc = null, media = null;
    const starts = [0, 1, 2].map(i => parseT($('#c_x' + i).value));

    try {
      if (c !== 'pictures') {
        const bad = f => f && !/^video\//.test(f.type);
        if (vf.mode === 'single') {
          const f = $('#vf0')?.files?.[0];
          if (bad(f)) { toast('Choose a video file'); return; }
          if (f) {
            toast('Uploading video...');
            const up = await uploadMediaFile(f, 'videos');
            vid = { mode: 'single', src: up.url, starts };
            media = { kind: 'video', vid };
          }
        } else {
          const fs = [...document.querySelectorAll('[data-vc]')].map(i => i.files[0]);
          if (fs.some(bad)) { toast('Choose video files only'); return; }
          const chosen = fs.filter(Boolean);
          if (chosen.length) {
            toast('Uploading clips...');
            const uploaded = [];
            for (const f of fs) {
              if (f) {
                const up = await uploadMediaFile(f, 'videos');
                uploaded.push(up.url);
              } else {
                uploaded.push(null);
              }
            }
            const first = uploaded.find(Boolean);
            vid = { mode: 'clips', srcs: uploaded.map(x => x || first) };
            media = { kind: 'video', vid };
          }
        }
      }

      const mf = $('#mf0')?.files?.[0];
      if (mf) {
        toast('Uploading file...');
        if (mf.type.startsWith('image/')) {
          const up = await uploadMediaFile(mf, 'images');
          imgs = [up.url];
          media = { kind: 'images', urls: imgs };
        } else if (mf.type.startsWith('audio/')) {
          const up = await uploadMediaFile(mf, 'audio');
          audio = up.url;
          media = { kind: 'audio', url: up.url, name: up.name, mime: up.mime };
        } else {
          const up = await uploadMediaFile(mf, 'files');
          fileDoc = up;
          media = { kind: 'file', url: up.url, name: up.name, mime: up.mime, size: up.size };
        }
      }
    } catch (err) {
      toast('Upload failed: ' + (err.message || 'Check backend'));
      return;
    }

    const localId = Date.now();
    const p = {
      id: localId,
      cat: c,
      h,
      title: ti,
      by: S.me.h,
      desc: $('#c_d').value.trim() || 'New drop.',
      hue: [Math.random() * 360 | 0, Math.random() * 360 | 0],
      seg,
      links,
      media,
      vid,
      imgs,
      audio,
      fileDoc,
      mine: true,
      stars: 0
    };
    posts.unshift(p);
    save();

    fetch(`${API_BASE}/api/moonlight`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        cat: p.cat,
        h: p.h,
        title: p.title,
        by: p.by,
        desc: p.desc,
        hue: p.hue,
        seg: p.seg,
        links: p.links,
        stars: p.stars,
        media: p.media
      })
    })
      .then(r => r.ok ? r.json() : null)
      .then(d => {
        if (d && d.ok && d.post && d.post.id !== undefined) {
          const oldId = p.id;
          p.id = d.post.id;
          if (ps[oldId]) { ps[p.id] = ps[oldId]; delete ps[oldId]; }
          const el = document.querySelector(`.card[data-id="${oldId}"]`);
          if (el) el.dataset.id = String(d.post.id);
        }
      })
      .catch(() => {});

    S.view = 'home'; S.cat = c; S.time = new Set([bucket(h)]); S.q = '';
    if ($('#q')) $('#q').value = '';
    DR = null; renderDr(); close(); render(); scrollTo(0, 0);
    toast('Published to ' + CATS.find(x => x[0] === c)[1]);
    setTimeout(() => {
      p.stars += 1;
      S.notifs.unshift({ i: '★', t: `@lens.lila starred “${ti}”`, w: 'Just now', r: false });
      save(); chrome();
      if (DR && DR.k === 'notif') renderDr();
      document.querySelectorAll(`.card[data-id="${p.id}"]`).forEach(c => paintStar(c, p));
    }, 3500);
  }

  /* events */
  document.addEventListener('click', e => {
    if (e.target === $('#md')) { close(); return; }
    const T = e.target.closest('button,a,.stage'); if (!T) return;
    const d = T.dataset || {};
    if (d.nav) { nav(d.nav); return; }
    if (d.drc !== undefined) { DR = null; renderDr(); chrome(); return; }
    if (d.back !== undefined) { openDr('msg'); return; }
    if (d.thread) { openDm(d.thread); chrome(); return; }
    if (d.send !== undefined) { sendDm(); return; }
    if (d.msg) { openDm(d.msg); return; }
    if (d.t) { const k = d.t, t = S.time; if (k === 'soon') S.time = new Set(['soon']); else if (k === 'both') S.time = new Set(['past', 'now']); else { if (t.has('soon')) S.time = new Set([k]); else { t.has(k) ? t.size > 1 && t.delete(k) : t.add(k); } } render(); return; }
    if (d.c) { S.cat = d.c; S.view = 'home'; render(); if (window.Films?.open) window.Films.open(d.c); return; }
    if (d.close !== undefined) { close(); return; }
    if (d.vm) { vf.mode = d.vm; vsec(); return; }
    if (d.prof) { S.prof = d.prof; S.ptab = 'posts'; S.view = 'profile'; DR = null; renderDr(); render(); scrollTo(0, 0); return; }
    if (d.edit !== undefined) { meModal(); return; }
    if (d.ptab) { S.ptab = d.ptab; render(); return; }
    if (d.follow) { S.follow.has(d.follow) ? S.follow.delete(d.follow) : S.follow.add(d.follow); save(); render(); return; }
    if (d.saveme !== undefined) { saveMe(); return; }
    if (d.addrow !== undefined) { draft.push({ l: '', u: '', k: '' }); rows(); return; }
    if (d.rm !== undefined) { draft.splice(+d.rm, 1); rows(); return; }
    if (d.pre !== undefined) { const x = PRE[$('#c_c').value][+d.pre]; if (x) { draft.push({ l: x[0], u: 'https://', k: x[1] || '' }); rows(); } return; }
    if (d.publish !== undefined) { publish(); return; }
    const cardEl = T.closest('.card');
    const postObj = cardEl && posts.find(x => String(x.id) === String(cardEl.dataset.id));
    if (d.star !== undefined && postObj) { toggleStar(postObj, cardEl, false); return; }
    if (d.notify !== undefined && postObj) { S.notify.has(postObj.id) ? S.notify.delete(postObj.id) : S.notify.add(postObj.id); save(); render(); return; }
    if (d.mute !== undefined && postObj) { const s = ps[postObj.id]; if (s) { s.muted = !s.muted; const v = cardEl.querySelector('video'); if (v) v.muted = s.muted; paint(cardEl, postObj); } return; }
    if (T.classList.contains('stage') && postObj) { const s = ps[postObj.id]; if (s) stageTog(cardEl, postObj, s); return; }
    if (d.seg !== undefined && postObj) { const idx = +d.seg; const s = ps[postObj.id]; if (s) { s.seg = idx; s.t = 0; if (postObj.vid) goSeg(postObj, idx, true); else paint(cardEl, postObj); } return; }
  });

  document.addEventListener('change', e => {
    if (e.target && e.target.id === 'c_c') { presets(); vsec(); }
  });

  document.addEventListener('input', e => {
    const t = e.target;
    if (t && t.id === 'q') { S.q = t.value; render(); }
    if (t && t.dataset.dl !== undefined) draft[+t.dataset.dl].l = t.value;
    if (t && t.dataset.du !== undefined) draft[+t.dataset.du].u = t.value;
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') close();
    if (e.key === 'Enter' && e.target && e.target.id === 'dmi') sendDm();
  });

  const resetSamplePaging = () => {};
  const bubbleOverlay = createBubbleOverlay({
    $,
    S,
    render,
    toast,
    resetSamplePaging
  });
  window.Films = bubbleOverlay;

  render();

  fetch(`${API_BASE}/api/moonlight`)
    .then(r => r.ok ? r.json() : null)
    .then(d => {
      if (!d || !d.ok) return;
      if (Array.isArray(d.creators) && d.creators.length) dbCreators = d.creators.map(mapDbCreator);
      if (Array.isArray(d.posts) && d.posts.length) {
        const dbMapped = d.posts.map(mapDbPost);
        const dbIds = new Set(dbMapped.map(x => String(x.id)));
        const localOnly = posts.filter(x => x.mine && !dbIds.has(String(x.id)));
        posts = [...dbMapped, ...localOnly];
        render();
      }
    })
    .catch(() => {});
}
