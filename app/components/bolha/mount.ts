/* Imperative logic for the bubble map: scene, camera, canvas, panels and events.
   Ported 1:1 from the prototype in prototype/index.html, wrapped in a mount
   function that returns a cleanup (for React's useEffect). */
import { NI, NEWS as ALL_NEWS, TYC, PC, H, fmt, esc, ago, wpos, spiral, inf, infsCount, realInfluencersInCell, allRealInfluencers, setRealInfluencers, resolveRealNews, resolveRealPolls, reachScale, BUBBLE_FILL, type Influencer, type NewsItem, type RealInfluencerInput, type RealNewsInput, type RealPollInput, type ResolvedPoll } from './data';
import { ST, PREV, NOW, pub, isF, pk, keyLabel, followsNews, save } from './state';

type Scene = { t: 'root' } | { t: 'niche'; ni: number } | { t: 'sub'; ni: number; si: number };
interface MapItem { i: number; x: number; y: number; label: string; sub: string; c: string; tint: number }
interface Anim { s: { x: number; y: number; z: number }; x: number; y: number; z: number; t0: number; dur: number; done: (() => void) | null; fa: number | null; fb: number | null }
interface AlertItem { t: number; k?: number; txt: string; m: number; bet?: 1 }

export function mountBolha(
  realInfluencers: RealInfluencerInput[] = [],
  realNews: RealNewsInput[] = [],
  realPolls: RealPollInput[] = []
): () => void {
  let stopped = false;
  setRealInfluencers(realInfluencers);
  /* Sample news are fictional; never let them attribute invented facts
     (headlines, growth %) to a real influencer. Real, source-confirmed news
     (scripts/collect-news.ts) is mixed in on top. */
  const NEWS = [
    ...ALL_NEWS.filter((n) => !n.who.some((i) => inf(n.ni, n.si, i).isReal)),
    ...resolveRealNews(realNews),
  ];
  /* Real polls ("Palpites"), curated manually in the database — see
     CLAUDE.md. Vote counts are mutated in place as POST responses to
     /api/polls/[id]/vote come back, so the UI updates without a refetch. */
  const POLLS: ResolvedPoll[] = resolveRealPolls(realPolls);

  const cv = document.getElementById('cv') as HTMLCanvasElement;
  const ctx = cv.getContext('2d') as CanvasRenderingContext2D;
  const cardEl = document.getElementById('card') as HTMLElement;
  const feedEl = document.getElementById('feed') as HTMLElement;
  const flistEl = document.getElementById('flist') as HTMLElement;
  const pillEl = document.getElementById('pill') as HTMLButtonElement;
  const ftitleEl = document.getElementById('ftitle') as HTMLElement;
  const fscopeEl = document.getElementById('fscope') as HTMLElement;
  const fxBtn = document.getElementById('fx') as HTMLButtonElement;
  const tabsEl = document.getElementById('tabs') as HTMLElement;
  const alertsEl = document.getElementById('alerts') as HTMLElement;
  const bellBtn = document.getElementById('bell') as HTMLButtonElement;
  const feedbackBtn = document.getElementById('feedback') as HTMLButtonElement;
  const bellNEl = document.getElementById('bellN') as HTMLElement;
  const modalEl = document.getElementById('modal') as HTMLElement;
  const sheetEl = document.getElementById('sheet') as HTMLElement;
  const followBtn = document.getElementById('follow') as HTMLButtonElement;
  const crumbsEl = document.getElementById('crumbs') as HTMLElement;
  const backBtn = document.getElementById('back') as HTMLButtonElement;
  const hintEl = document.getElementById('hint') as HTMLElement;
  const ziBtn = document.getElementById('zi') as HTMLButtonElement;
  const zoBtn = document.getElementById('zo') as HTMLButtonElement;
  const toastEl = document.getElementById('toast') as HTMLElement;
  const cntEl = document.getElementById('cnt') as HTMLElement;
  const lvlEl = document.getElementById('lvl') as HTMLElement;
  const stepEls = Array.from(document.querySelectorAll('#steps i'));

  let scene: Scene = { t: 'root' };

  function items(): MapItem[] {
    if (scene.t === 'root') {
      const ord = NI.map((_, i) => i).sort((a, b) => Number(isF('n' + b)) - Number(isF('n' + a)));
      return ord.map((i, k) => {
        const N = NI[i];
        const [x, y] = wpos(...spiral(k));
        return { i, x, y, label: N.n, sub: N.s.map((s) => s[0]).join(' · '), c: N.c, tint: 0 };
      });
    }
    if (scene.t === 'niche') {
      const N = NI[scene.ni];
      const ni = scene.ni;
      return N.s.map((S, i) => {
        const [x, y] = wpos(...spiral(i));
        const reals = realInfluencersInCell(ni, i);
        const sub = reals.length ? 'Maior: ' + reals[0].name + ' · ' + fmt(reals[0].total) : 'Ainda sem gente real aqui';
        return { i, x, y, label: S[0], sub, c: N.c, tint: i };
      });
    }
    if (scene.t === 'sub') {
      return realInfluencersInCell(scene.ni, scene.si).map((c) => ({
        i: c.i, x: c.x, y: c.y, label: c.name, sub: fmt(c.total) + ' · ' + c.tier, c: c.N.c, tint: 0,
      }));
    }
    return [];
  }
  function centroid(): { x: number; y: number } {
    const it = items();
    if (!it.length) return { x: 0, y: 0 };
    return { x: it.reduce((a, b) => a + b.x, 0) / it.length, y: it.reduce((a, b) => a + b.y, 0) / it.length };
  }

  let W = 0, Hh = 0, dpr = 1, LX = 0, LY = 0, AL = 0, AR = 0, AB = 0;
  const cam = { x: 0, y: 0, z: 100 };

  const zDef = () => (scene.t === 'sub' ? Math.max(62, Math.min(W, Hh) / 10) : Math.min(W, Hh) * 0.21);
  const zEnter = () => zDef() * 2;
  const zExit = () => zDef() * (scene.t === 'sub' ? 0.55 : 0.72);
  const zMin = () => (scene.t === 'root' ? zDef() * 0.8 : zExit() * 0.95);
  const zMax = () => (scene.t === 'sub' ? zDef() * 3.4 : zEnter() * 1.05);

  function resize() {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = innerWidth;
    Hh = innerHeight;
    cv.width = W * dpr;
    cv.height = Hh * dpr;
    AR = W;
    AB = Hh;
    LX = W / 2;
    LY = Hh / 2;
    dirty = true;
  }
  let dirty = true, focus: Influencer | null = null, SA = 1, busy = false;

  function level(): number {
    if (scene.t === 'root') return 0;
    if (scene.t === 'niche') return 1;
    const d = zDef();
    return cam.z < d * 1.5 ? 2 : cam.z < d * 2.6 ? 3 : 4;
  }
  const LVN = ['Nichos', 'Sub-nichos', 'Rostos', 'Perfis', 'Ficha completa'];

  /* lens: flat in the middle, fisheye only at the screen edges */
  const M = () => Math.max(70, Math.min(W, Hh) * 0.15);
  const toS = (x: number, y: number): [number, number] => [(x - cam.x) * cam.z + LX, (y - cam.y) * cam.z + LY];
  const linW = (sx: number, sy: number): [number, number] => [(sx - LX) / cam.z + cam.x, (sy - LY) / cam.z + cam.y];
  function ax(d: number, h: number): [number, number, number] {
    const m = M(), f = h - m, a = Math.abs(d);
    if (a <= f) return [d, 1, 0];
    const e = (a - f) / m, t = Math.tanh(e);
    return [Math.sign(d) * (f + m * t), 1 - t * t, e];
  }
  function ux(d: number, h: number): number {
    const m = M(), f = h - m, a = Math.abs(d);
    if (a <= f) return d;
    return Math.sign(d) * (f + m * Math.atanh(Math.min(0.995, (a - f) / m)));
  }
  function fish(sx: number, sy: number): [number, number, number, number] {
    const [mx, fx, ex] = ax(sx - LX, (AR - AL) / 2);
    const [my, fy, ey] = ax(sy - LY, AB / 2);
    return [LX + mx, LY + my, Math.min(fx, fy), Math.max(ex, ey)];
  }
  function unfish(px: number, py: number): [number, number] {
    return [LX + ux(px - LX, (AR - AL) / 2), LY + ux(py - LY, AB / 2)];
  }
  const toW = (px: number, py: number): [number, number] => linW(...unfish(px, py));
  function nearestItem(x: number, y: number): MapItem | null {
    let b: MapItem | null = null, bd = 1e9;
    for (const it of items()) {
      const d = Math.hypot(it.x - x, it.y - y);
      if (d < bd) { bd = d; b = it; }
    }
    return b;
  }

  /* Real photos (Wikimedia Commons, free-licensed) are drawn clipped to the
     bubble circle once loaded. Loading is async, so the colored bubble +
     initials stay as the fallback until the image is ready. */
  const imgCache = new Map<string, HTMLImageElement>();
  function getImage(url: string): HTMLImageElement {
    let img = imgCache.get(url);
    if (!img) {
      img = new Image();
      img.onload = () => {
        dirty = true;
      };
      img.src = url;
      imgCache.set(url, img);
    }
    return img;
  }
  function bubbleImage(sx: number, sy: number, rad: number, url: string): boolean {
    const img = getImage(url);
    if (!img.complete || !img.naturalWidth) return false;
    ctx.save();
    ctx.beginPath();
    ctx.arc(sx, sy, rad, 0, 6.2832);
    ctx.closePath();
    ctx.clip();
    const scale = Math.max((rad * 2) / img.naturalWidth, (rad * 2) / img.naturalHeight);
    const dw = img.naturalWidth * scale, dh = img.naturalHeight * scale;
    ctx.drawImage(img, sx - dw / 2, sy - dh / 2, dw, dh);
    const g = ctx.createRadialGradient(sx - rad * 0.35, sy - rad * 0.4, rad * 0.1, sx, sy, rad);
    g.addColorStop(0, 'rgba(255,255,255,.16)');
    g.addColorStop(1, 'rgba(0,0,0,.3)');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.restore();
    return true;
  }
  function bubbleCaptionShade(sx: number, sy: number, rad: number) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(sx, sy, rad, 0, 6.2832);
    ctx.closePath();
    ctx.clip();
    const g = ctx.createLinearGradient(sx, sy - rad * 0.15, sx, sy + rad);
    g.addColorStop(0, 'rgba(5,7,10,0)');
    g.addColorStop(1, 'rgba(5,7,10,.82)');
    ctx.fillStyle = g;
    ctx.fillRect(sx - rad, sy - rad, rad * 2, rad * 2);
    ctx.restore();
  }
  function bubble(sx: number, sy: number, rad: number, col: string, alpha: number, tint: number) {
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(sx, sy, rad, 0, 6.2832);
    ctx.fillStyle = col;
    ctx.fill();
    if (tint) {
      ctx.fillStyle = ['', 'rgba(0,0,0,.18)', 'rgba(255,255,255,.14)', 'rgba(0,0,0,.32)'][tint % 4];
      ctx.fill();
    }
    const g = ctx.createRadialGradient(sx - rad * 0.35, sy - rad * 0.4, rad * 0.1, sx, sy, rad);
    g.addColorStop(0, 'rgba(255,255,255,.35)');
    g.addColorStop(1, 'rgba(0,0,0,.22)');
    ctx.fillStyle = g;
    ctx.fill();
  }
  function lines(t: string, max: number): string[] {
    if (ctx.measureText(t).width <= max) return [t];
    const w = t.split(' ');
    if (w.length < 2) return [t];
    const a = w.slice(0, Math.ceil(w.length / 2)).join(' ');
    const b = w.slice(Math.ceil(w.length / 2)).join(' ');
    return [a, b];
  }

  /* entrance animation: bubbles rise from the bottom, bottom row first, with a slight bounce */
  let intro: number | null = null;
  const INTRO = 1300;
  function introAt(sx: number, sy: number, i: number) {
    if (intro == null) return { dy: 0, s: 1, a: 1 };
    const t = performance.now() - intro;
    const delay = Math.max(0, 1 - sy / Hh) * 380 + H(i, 7, 99) * 90;
    const k = Math.min(1, Math.max(0, (t - delay) / 800));
    const c = 1.45;
    const e = k ? 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2 : 0;
    return { dy: (1 - e) * Hh * 0.8, s: 0.6 + 0.4 * Math.min(1, k * 1.5), a: Math.min(1, k * 3) };
  }

  function draw() {
    const z = cam.z, lv = level();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#05070a';
    ctx.fillRect(0, 0, W, Hh);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    let fc: Influencer | null = null;
    const tmax = 2.4;
    if (scene.t !== 'sub') {
      const ci = nearestItem(cam.x, cam.y);
      for (const it of items()) {
        const [sx0, sy0, sz] = fish(...toS(it.x, it.y));
        const rad0 = z * 0.47 * sz;
        if (rad0 < 1) continue;
        const io = introAt(sx0, sy0, it.i);
        const sx = sx0, sy = sy0 + io.dy, rad = rad0 * io.s;
        const fade = Math.min(1, Math.max(0, (sz - 0.04) / 0.22)) * SA * io.a;
        bubble(sx, sy, rad, it.c, fade, it.tint);
        ctx.fillStyle = '#05070a';
        const fs = Math.max(10, Math.min(40, rad * 0.2));
        if (rad > 26) {
          ctx.font = `800 ${fs}px Sora,sans-serif`;
          const L = lines(it.label, rad * 1.6);
          const lh = fs * 1.08;
          const y0 = sy - ((L.length - 1) * lh) / 2 - (rad > 88 ? rad * 0.1 : 0);
          L.forEach((t, j) => ctx.fillText(t, sx, y0 + j * lh, rad * 1.75));
          if (rad > 88) {
            ctx.font = `400 ${Math.max(10, Math.min(16, rad * 0.075))}px Sora,sans-serif`;
            ctx.fillText(it.sub, sx, y0 + L.length * lh + rad * 0.08, rad * 1.5);
            if (it === ci && rad > 110 && !newCount(it)) {
              ctx.font = `600 ${Math.max(11, Math.min(15, rad * 0.07))}px Sora,sans-serif`;
              ctx.globalAlpha = fade * 0.65;
              ctx.fillText('Dê zoom ou toque para entrar', sx, sy + rad * 0.62, rad * 1.4);
            }
          }
        }
        const nc = newCount(it);
        if (nc && rad > 18) {
          const ph = (performance.now() % 1800) / 1800;
          ctx.globalAlpha = fade * (1 - ph) * 0.75;
          ctx.beginPath();
          ctx.arc(sx, sy, rad * (1 + 0.16 * ph) + 2, 0, 6.2832);
          ctx.lineWidth = 3;
          ctx.strokeStyle = it.c;
          ctx.stroke();
          ctx.globalAlpha = fade;
          const br = Math.max(11, Math.min(18, rad * 0.12)), bx = sx + rad * 0.7, by = sy - rad * 0.7;
          ctx.beginPath();
          ctx.arc(bx, by, br, 0, 6.2832);
          ctx.fillStyle = '#ff3b30';
          ctx.fill();
          ctx.lineWidth = 3;
          ctx.strokeStyle = '#05070a';
          ctx.stroke();
          ctx.fillStyle = '#fff';
          ctx.font = `800 ${br * 1.05}px Sora,sans-serif`;
          ctx.fillText(String(nc), bx, by + 1);
        }
        if (isF(scene.t === 'root' ? 'n' + it.i : 's' + scene.ni + '.' + it.i) && rad > 18) {
          ctx.globalAlpha = fade;
          ctx.lineWidth = 2;
          ctx.strokeStyle = '#fff';
          ctx.beginPath();
          ctx.arc(sx, sy, rad + 5, 0, 6.2832);
          ctx.stroke();
          ctx.fillStyle = '#fff';
          ctx.font = `700 ${Math.max(12, Math.min(18, rad * 0.12))}px Sora,sans-serif`;
          ctx.fillText('★', sx - rad * 0.7, sy - rad * 0.7);
        }
      }
    } else {
      const s = scene;
      const nearest = nearestItem(cam.x, cam.y);
      if (lv === 4 && nearest) fc = inf(s.ni, s.si, nearest.i);
      const ment = new Set(NEWS.filter((n) => n.ni === s.ni && n.si === s.si).flatMap((n) => n.who));
      for (const c of realInfluencersInCell(s.ni, s.si)) {
        const [sx, sy, sz, t] = fish(...toS(c.x, c.y));
        if (t > tmax) continue;
        const rad = z * 0.47 * sz * reachScale(c.total) * BUBBLE_FILL;
        if (rad < 0.6 || sx < -rad || sy < -rad || sx > W + rad || sy > Hh + rad) continue;
        const fade = Math.min(1, Math.max(0, (sz - 0.04) / 0.22)) * SA;
        bubble(sx, sy, rad, c.N.c, fade, 0);
        const hasPhoto = !!c.imageUrl && bubbleImage(sx, sy, rad, c.imageUrl);
        if (c === fc) {
          ctx.beginPath();
          ctx.arc(sx, sy, rad, 0, 6.2832);
          ctx.lineWidth = 4;
          ctx.strokeStyle = '#fff';
          ctx.stroke();
        } else if (isF(pk(c))) {
          ctx.beginPath();
          ctx.arc(sx, sy, rad, 0, 6.2832);
          ctx.lineWidth = 2.5;
          ctx.strokeStyle = '#fff';
          ctx.stroke();
        }
        if (rad > 46) {
          if (hasPhoto) {
            bubbleCaptionShade(sx, sy, rad);
          } else {
            ctx.fillStyle = '#05070a';
            ctx.font = `800 ${Math.min(rad * 0.4, 60)}px Sora,sans-serif`;
            ctx.fillText(c.ini, sx, sy - rad * 0.2);
          }
          ctx.fillStyle = hasPhoto ? '#fff' : '#05070a';
          ctx.font = `600 ${Math.min(Math.max(rad * 0.13, 10), 20)}px Sora,sans-serif`;
          ctx.fillText(c.name, sx, sy + rad * 0.26, rad * 1.7);
          ctx.font = `400 ${Math.min(Math.max(rad * 0.11, 9), 16)}px Sora,sans-serif`;
          ctx.fillText(fmt(c.total) + ' · ' + c.tier, sx, sy + rad * 0.48, rad * 1.45);
        } else if (rad > 9 && !hasPhoto) {
          ctx.fillStyle = '#05070a';
          ctx.font = `800 ${rad * 0.62}px Sora,sans-serif`;
          ctx.fillText(c.ini, sx, sy + 1);
        }
        if (ment.has(c.i) && rad > 10) {
          const br = Math.max(6, Math.min(14, rad * 0.13)), bx = sx + rad * 0.7, by = sy - rad * 0.7;
          ctx.beginPath();
          ctx.arc(bx, by, br, 0, 6.2832);
          ctx.fillStyle = '#ff3b30';
          ctx.fill();
          ctx.lineWidth = 2.5;
          ctx.strokeStyle = '#05070a';
          ctx.stroke();
        }
      }
    }
    ctx.globalAlpha = 1;
    cntEl.textContent = infsCount().toLocaleString('pt-BR');
    lvlEl.textContent = LVN[lv];
    stepEls.forEach((e, i) => e.classList.toggle('on', i <= lv));
    showCard(busy ? null : fc);
  }

  /* profile card */
  function showCard(c: Influencer | null) {
    if (c === focus) return;
    focus = c;
    document.body.classList.toggle('ficha', !!c);
    if (!c) {
      cardEl.classList.remove('on');
      return;
    }
    if (W <= 600 && feedOpen) {
      feedOpen = false;
      renderFeed();
    }
    const mine = NEWS.filter((n) => n.ni === c.ni && n.si === c.si && n.who.includes(c.i));
    const mx = Math.max(...c.nets.map((n) => n.v));
    const nb = realInfluencersInCell(c.ni, c.si).filter((n) => n.i !== c.i).sort((a, b) => b.total - a.total).slice(0, 3);
    const av = c.imageUrl
      ? `<div class="av" style="background-image:url('${esc(c.imageUrl)}');background-size:cover;background-position:center"></div>`
      : `<div class="av" style="background:${c.N.c}">${esc(c.ini)}</div>`;
    const credit = c.imageUrl && c.imageCredit
      ? `<a class="credit" href="${esc(c.imageSourceUrl ?? '#')}" target="_blank" rel="noopener">Foto: ${esc(c.imageCredit)}</a>`
      : '';
    cardEl.innerHTML = `<div class="hd">${av}<div><h2>${esc(c.name)}</h2><p>${esc(c.handle)} · ${esc(c.city)}</p>${credit}</div></div>
    <div class="nact" style="margin:12px 0 0"><button class="btn${isF(pk(c)) ? ' ghost' : ''}" data-fp="1">${isF(pk(c)) ? '✓ Seguindo' : '+ Seguir'}</button><button class="btn ghost" data-sp="1">Compartilhar</button></div>
    <div class="tags"><span style="color:${c.N.c}">${esc(c.N.n)}</span><span>${esc(c.S[0])}</span><span>${c.tier}</span><span>#${c.i + 1} da bolha</span></div>
    <div class="why"><small>Por que ficou famoso</small><p>${esc(c.why)}</p></div>
    ${mine.map((n) => `<div class="why"><small><i class="live" style="width:7px;height:7px;margin-right:6px;vertical-align:1px"></i>Nas notícias · ${ago(n.m)}</small><p>${esc(fill(n, n.title))}</p></div>`).join('')}
    <div class="big"><div><small>Alcance total</small><b>${fmt(c.total)}</b></div><div><small>Engajamento</small><b>${c.eng}%</b></div></div>
    ${c.nets.map((n) => `<div class="net"><span>${n.p}</span><div class="bar"><i style="width:${((n.v / mx) * 100).toFixed(1)}%;background:${PC[n.p]}"></i></div><b>${fmt(n.v)}</b></div>`).join('')}
    <div class="sim"><small>Vizinhos na bolha</small>${nb.map((n) => `<button data-q="${n.q}" data-r="${n.r}"><i style="background:${n.N.c}">${esc(n.ini)}</i>${esc(n.name)} · ${fmt(n.total)}</button>`).join('')}</div>
    <p class="note">${c.isReal ? 'Pessoa real · dados de alcance pesquisados manualmente, ainda sem coleta automática.' : 'Dados fictícios, gerados para o protótipo.'}</p>`;
    cardEl.classList.add('on');
  }
  function onCardClick(e: MouseEvent) {
    const target = e.target as HTMLElement;
    if (target.closest('[data-fp]') && focus) {
      toggleF(pk(focus), focus.name);
      const f = focus;
      focus = null;
      showCard(f);
      return;
    }
    if (target.closest('[data-sp]') && focus) {
      shareInf(focus);
      return;
    }
    const b = target.closest('button[data-q]') as HTMLElement | null;
    if (b) {
      const [x, y] = wpos(Number(b.dataset.q), Number(b.dataset.r));
      fly(x, y, cam.z, 500);
    }
  }

  function toggleF(k: string, label: string) {
    if (isF(k)) {
      ST.f = ST.f.filter((x) => x !== k);
      toast('Você deixou de seguir ' + label);
    } else {
      ST.f.push(k);
      toast('Seguindo ' + label + ' · você vai receber avisos');
    }
    save();
    renderFollow();
    renderFeed();
    renderBell();
    dirty = true;
  }

  let tt: ReturnType<typeof setTimeout>;
  function toast(m: string) {
    toastEl.textContent = m;
    toastEl.classList.add('on');
    clearTimeout(tt);
    tt = setTimeout(() => toastEl.classList.remove('on'), 1800);
  }

  /* panel: news feed / for you / trending / polls */
  let feedOpen = innerWidth > 900;
  let tab: 'news' | 'you' | 'up' | 'bet' = 'news';
  function fill(n: NewsItem, t: string): string {
    const w = n.who.map((i) => inf(n.ni, n.si, i).name);
    return t.replace('{a}', w[0] || '').replace('{b}', w[1] || '');
  }
  function newCount(it: MapItem): number {
    if (scene.t === 'root') return NEWS.filter((n) => n.ni === it.i && pub(n) > (ST.seen['n' + it.i] || 0)).length;
    const ni = scene.ni;
    return NEWS.filter((n) => n.ni === ni && n.si === it.i && pub(n) > (ST.seen['s' + ni + '.' + it.i] || 0)).length;
  }
  const isNewN = (n: NewsItem) => pub(n) > (PREV['s' + n.ni + '.' + n.si] || 0);
  function newsCard(n: NewsItem): string {
    const N = NI[n.ni];
    return `<article class="news"><button class="nmain" data-k="${NEWS.indexOf(n)}"><div class="nt">${isNewN(n) ? '<span class="new">Novo</span>' : ''}<span class="ty" style="background:${TYC[n.ty]}">${esc(n.ty)}</span><span>${esc(N.n)} › ${esc(N.s[n.si][0])}</span><span>· ${ago(n.m)}</span></div>
  <h4>${esc(fill(n, n.title))}</h4><p>${esc(fill(n, n.body))}</p>
  <div class="nf"><span class="avs">${n.who.map((i) => `<i style="background:${N.c}">${esc(inf(n.ni, n.si, i).ini)}</i>`).join('')}</span><span class="ok">✓ ${n.src.length} fontes</span><span>${esc(n.src.join(' · '))}</span></div></button>
  <div class="nact"><button class="sh" data-sn="${NEWS.indexOf(n)}">Compartilhar</button></div></article>`;
  }
  function tabNews(): [string, string] {
    let list: NewsItem[], scope: string;
    if (scene.t === 'root') {
      list = NEWS;
      scope = 'Em todas as bolhas · as que você segue primeiro';
    } else if (scene.t === 'niche') {
      const ni = scene.ni;
      list = NEWS.filter((n) => n.ni === ni);
      scope = 'Em ' + NI[ni].n;
    } else {
      const ni = scene.ni, si = scene.si;
      list = NEWS.filter((n) => n.ni === ni && n.si === si);
      scope = 'Em ' + NI[ni].n + ' › ' + NI[ni].s[si][0];
      if (!list.length) {
        list = NEWS.filter((n) => n.ni === ni);
        scope = 'Nada novo aqui · veja ' + NI[ni].n;
      }
    }
    list = [...list].sort((a, b) => Number(followsNews(b)) - Number(followsNews(a)) || a.m - b.m);
    return [scope, list.map(newsCard).join('') + '<p class="fnote">Notícias de exemplo, inventadas para o protótipo.</p>'];
  }
  function weekly(): [number, number] {
    const all: [number, number][] = [];
    NI.forEach((N, ni) => N.s.forEach((_, si) => all.push([ni, si])));

    /* Prefer whichever bolha has the most actual activity in the last 7
       days (real news collected by scripts/collect-news.ts), so "Bolha da
       semana" reflects something that's actually happening right now. */
    const counts = new Map<string, number>();
    for (const n of NEWS) {
      if (n.m > 10080) continue;
      const key = n.ni + '.' + n.si;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    const busiest = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
    if (busiest && busiest[1] > 0) {
      const [ni, si] = busiest[0].split('.').map(Number);
      return [ni, si];
    }

    const st = Math.floor(NOW / 6048e5) % all.length;
    for (let k = 0; k < all.length; k++) {
      const [ni, si] = all[(st + k) % all.length];
      if (!ST.visited.includes('s' + ni + '.' + si)) return [ni, si];
    }
    return all[st];
  }
  function tabYou(): [string, string] {
    const mine = NEWS.filter(followsNews).sort((a, b) => a.m - b.m);
    const fl = ST.f;
    let h = '<div class="sec"><h4>Hoje nas suas bolhas</h4>';
    if (!fl.length) {
      const sug = [...NI.keys()].sort((a, b) => NEWS.filter((n) => n.ni === b).length - NEWS.filter((n) => n.ni === a).length).slice(0, 4);
      h += `<p>Siga bolhas ou pessoas para montar o seu resumo do dia e receber avisos.</p>${sug.map((i) => `<button class="chip" data-fk="n${i}"><i style="background:${NI[i].c}"></i>+ ${esc(NI[i].n)}</button>`).join('')}`;
    } else {
      const nw = mine.filter(isNewN).length;
      h +=
        `<p>${nw ? `<b>${nw} novidade${nw > 1 ? 's' : ''}</b> desde a sua última visita` : 'Nada novo desde a sua última visita'} · você segue ${fl.length}.</p>` +
        fl.map((k) => `<button class="chip" data-go-k="${k}"><i style="background:${NI[+k.slice(1).split('.')[0]].c}"></i>✓ ${esc(keyLabel(k))}</button>`).join('') +
        (mine.length ? '</div>' + mine.slice(0, 3).map(newsCard).join('') + '<div class="sec">' : '');
    }
    h += '</div>';
    const [wn, ws] = weekly();
    const W0 = NI[wn], top = inf(wn, ws, 0);
    h += `<div class="sec"><h4>Bolha da semana</h4><div class="wk" style="background:${W0.c}"><small>${esc(W0.n)}</small><h5>${esc(W0.s[ws][0])}</h5><p>${ST.visited.includes('s' + wn + '.' + ws) ? 'Você já passou por aqui' : 'Você nunca entrou aqui'} · maior: ${esc(top.name)}, ${fmt(top.total)}</p><button class="btn" data-sub="${wn}.${ws}">Explorar</button></div></div>`;
    const tot = NI.reduce((a, N) => a + 1 + N.s.length, 0), vis = ST.visited.length;
    h += `<div class="sec"><h4>Seu passaporte</h4><p>Você explorou <b>${vis} de ${tot}</b> bolhas.</p><div class="prog"><i style="width:${(vis / tot) * 100}%"></i></div>
    <div class="pass">${NI.map((N, ni) => `<span title="${esc(N.n)}"><i style="${ST.visited.includes('n' + ni) ? 'background:' + N.c : ''}"></i>${N.s.map((_, si) => `<i style="height:6px;${ST.visited.includes('s' + ni + '.' + si) ? 'background:' + N.c : ''}"></i>`).join('')}</span>`).join('')}</div></div>`;
    h += `<div class="sec"><h4>Leve para outros aparelhos</h4><p>Por enquanto tudo fica salvo neste navegador. Com uma conta, você recebe avisos no celular e não perde nada ao trocar de aparelho.</p><button class="btn" disabled>Entrar com Google · no site real</button></div>`;
    return ['Seguindo, novidades e descobertas', h];
  }
  const row = (c: Influencer, k: number) =>
    `<button class="row" data-inf="${c.ni}.${c.si}.${c.i}"><span class="rk">${k + 1}</span><i class="av2" style="background:${c.N.c}">${esc(c.ini)}</i><span><b>${esc(c.name)}</b><small>${esc(c.N.n)} › ${esc(c.S[0])} · ${c.tier}</small></span><span class="g">${fmt(c.total)}</span></button>`;
  function tabUp(): [string, string] {
    const all = allRealInfluencers().sort((a, b) => b.total - a.total);
    const top10 = all.slice(0, 10);
    /* A deterministic daily sample (not random growth %, which we have no
       real data for) of smaller real accounts worth discovering. */
    const day = Math.floor(NOW / 86400000);
    const smaller = all.filter((c) => c.tier === 'Micro' || c.tier === 'Médio');
    const discover = smaller
      .map((c, idx) => ({ c, r: H(day, idx, 51) }))
      .sort((a, b) => b.r - a.r)
      .slice(0, 5)
      .map((x) => x.c);
    return [
      'Os maiores agora, e perfis menores que vale conhecer',
      `<div class="sec"><h4>Top 10 agora</h4>${top10.map((c, k) => row(c, k)).join('')}</div>
  <div class="sec"><h4>Descubra</h4><p>Perfis reais fora do topo — muda todo dia.</p>${discover.map((c, k) => row(c, k)).join('')}</div>`,
    ];
  }
  function tabBet(): [string, string] {
    if (!POLLS.length) {
      return ['Palpite em situações reais', '<p class="fnote" style="padding:14px 10px">Nenhuma enquete aberta agora. Novas aparecem quando tiver uma situação real pra palpitar.</p>'];
    }
    const html = POLLS.map((p) => {
      const mine = ST.palp[p.id];
      const total = p.options.reduce((a, o) => a + o.votes, 0);
      return `<div class="bet"><div class="nt"><span class="ty" style="background:${NI[p.ni].c}">${esc(NI[p.ni].n)}</span><span>${esc(NI[p.ni].s[p.si][0])}</span></div><h4>${esc(p.question)}</h4>
    ${p.options.map((o) => {
      const pc = total ? Math.round((o.votes / total) * 100) : 0;
      const isMine = mine === o.id;
      return `<button class="opt${isMine ? ' me' : ''}" data-bet="${p.id}" data-o="${o.id}">${mine != null ? `<i class="fillb" style="width:${pc}%"></i>` : ''}<span>${isMine ? '✓ ' : ''}${esc(o.label)}</span><span>${mine != null ? pc + '%' : ''}</span></button>`;
    }).join('')}
    <small style="color:var(--mut);font-size:12px">${total.toLocaleString('pt-BR')} palpite${total === 1 ? '' : 's'}</small></div>`;
    }).join('');

    const voted = POLLS.filter((p) => ST.palp[p.id] != null);
    const winning = voted.filter((p) => p.options.reduce((a, b) => (b.votes > a.votes ? b : a), p.options[0]).id === ST.palp[p.id]);
    const stats = voted.length
      ? `<div class="sec"><h4>Seus palpites</h4><p>Você já palpitou em <b>${voted.length}</b> enquete${voted.length === 1 ? '' : 's'}. Em <b>${winning.length}</b> ${winning.length === 1 ? 'delas sua escolha está' : 'delas suas escolhas estão'} entre as mais votadas até agora.</p></div>`
      : '';
    return ['Palpite em situações reais', html + stats];
  }
  function renderFeed() {
    const T: Record<string, [string, () => [string, string]]> = {
      news: ['<i class="live"></i>Rolando agora', tabNews],
      you: ['Para você', tabYou],
      up: ['Em ascensão', tabUp],
      bet: ['Palpites', tabBet],
    };
    const [title, fn] = T[tab];
    const [scope, html] = fn();
    ftitleEl.innerHTML = title;
    fscopeEl.textContent = scope;
    flistEl.innerHTML = html;
    tabsEl.querySelectorAll('button').forEach((b) => b.classList.toggle('on', (b as HTMLElement).dataset.t === tab));
    feedEl.classList.toggle('off', !feedOpen);
    pillEl.hidden = feedOpen;
  }
  function onTabsClick(e: MouseEvent) {
    const b = (e.target as HTMLElement).closest('button') as HTMLElement | null;
    if (b) {
      tab = (b.dataset.t as typeof tab) || 'news';
      renderFeed();
      flistEl.scrollTop = 0;
    }
  }
  function openInf(ni: number, si: number, i: number, zf = 2.8) {
    if (busy) return;
    busy = true;
    hideHint();
    if (W <= 600) {
      feedOpen = false;
      renderFeed();
    }
    const c = inf(ni, si, i);
    fly(cam.x, cam.y, cam.z * 0.6, 220, () => {
      scene = { t: 'sub', ni, si };
      renderPath();
      cam.x = c.x;
      cam.y = c.y;
      cam.z = zDef() * 0.6;
      SA = 0;
      fly(c.x, c.y, zDef() * zf, 650, () => {
        busy = false;
        dirty = true;
      }, 0, 1);
    }, 1, 0);
  }
  const openNews = (n: NewsItem) => openInf(n.ni, n.si, n.who[0]);
  async function onFlistClick(e: MouseEvent) {
    const t = e.target as HTMLElement;
    let b: HTMLElement | null;
    if ((b = t.closest('[data-sn]'))) {
      shareNews(NEWS[Number(b.dataset.sn)]);
      return;
    }
    if ((b = t.closest('.nmain'))) {
      openNews(NEWS[Number(b.dataset.k)]);
      return;
    }
    if ((b = t.closest('[data-fk]'))) {
      const k = b.dataset.fk!;
      toggleF(k, keyLabel(k));
      return;
    }
    if ((b = t.closest('[data-go-k]'))) {
      const goK = b.dataset.goK!;
      const p = goK.slice(1).split('.').map(Number);
      const kind = goK[0];
      if (kind === 'p') openInf(p[0], p[1], p[2]);
      else openInf(p[0], kind === 's' ? p[1] : 0, 0, 1);
      return;
    }
    if ((b = t.closest('[data-sub]'))) {
      const [ni, si] = b.dataset.sub!.split('.').map(Number);
      openInf(ni, si, 0, 1);
      return;
    }
    if ((b = t.closest('[data-inf]'))) {
      const [ni, si, i] = b.dataset.inf!.split('.').map(Number);
      openInf(ni, si, i);
      return;
    }
    if ((b = t.closest('[data-bet]'))) {
      const pollId = b.dataset.bet!;
      const optionId = b.dataset.o!;
      if (ST.palp[pollId] == null) {
        ST.palp[pollId] = optionId;
        save();
        renderFeed();
        renderBell();
        try {
          const res = await fetch(`/api/polls/${pollId}/vote`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ optionId, voterId: ST.voterId }),
          });
          if (!res.ok) throw new Error('vote failed');
          const { counts } = (await res.json()) as { counts: Record<string, number> };
          const poll = POLLS.find((p) => p.id === pollId);
          if (poll) for (const o of poll.options) o.votes = counts[o.id] ?? o.votes;
          toast('Palpite registrado');
          renderFeed();
        } catch {
          toast('Não deu pra registrar seu palpite, tenta de novo');
        }
      }
    }
  }

  /* alerts */
  let alertsOpen = false;
  function alertList(): AlertItem[] {
    const L: AlertItem[] = NEWS.filter(followsNews).map((n) => ({
      t: pub(n),
      k: NEWS.indexOf(n),
      txt: (n.ty === 'Ao vivo' ? 'Começou agora: ' : 'Novo em ' + NI[n.ni].s[n.si][0] + ': ') + fill(n, n.title),
      m: n.m,
    }));
    POLLS.forEach((p) => {
      if (ST.palp[p.id] != null) L.push({ t: NOW - 60000, bet: 1, txt: 'Palpite registrado: ' + p.question, m: 1 });
    });
    return L.sort((a, b) => b.t - a.t);
  }
  function renderBell() {
    const n = alertList().filter((a) => a.t > ST.alertsSeen).length;
    bellNEl.textContent = n ? String(n) : '';
  }
  function renderAlerts() {
    const L = alertList();
    alertsEl.innerHTML =
      '<h3>Avisos</h3>' +
      (L.length
        ? L.map((a) => `<button class="al${a.t > ST.alertsSeen ? '' : ' read'}" ${a.k != null ? `data-k="${a.k}"` : ''}><i></i><span>${esc(a.txt)}<small>${ago(a.m)}</small></span></button>`).join('')
        : '<p class="fnote" style="padding:4px 10px 10px">Siga bolhas ou pessoas e os avisos aparecem aqui.</p>') +
      '<p class="fnote" style="padding:8px 10px">No site real, chegam como notificação no celular, e-mail ou WhatsApp.</p>';
  }
  function onBellClick(e: MouseEvent) {
    e.stopPropagation();
    alertsOpen = !alertsOpen;
    if (alertsOpen) {
      renderAlerts();
      ST.alertsSeen = Date.now();
      save();
      renderBell();
    }
    alertsEl.classList.toggle('off', !alertsOpen);
  }
  function onAlertsClick(e: MouseEvent) {
    const b = (e.target as HTMLElement).closest('[data-k]') as HTMLElement | null;
    if (b) {
      alertsOpen = false;
      alertsEl.classList.add('off');
      openNews(NEWS[Number(b.dataset.k)]);
    }
  }
  function onDocPointerDown(e: PointerEvent) {
    if (alertsOpen && !alertsEl.contains(e.target as Node) && !bellBtn.contains(e.target as Node)) {
      alertsOpen = false;
      alertsEl.classList.add('off');
    }
  }

  /* sharing */
  function openShare(col: string, top: string, title: string, body: string, text: string) {
    sheetEl.innerHTML = `<div class="story" style="background:linear-gradient(160deg,${col},#f3f5f7 140%)"><small>${esc(top)}</small><div><h2>${esc(title)}</h2><p>${esc(body)}</p></div><footer>Bolha BR · veja o que rola em cada bolha</footer></div>
  <div class="nact" style="justify-content:center"><button class="btn" id="cp">Copiar texto</button><button class="btn ghost" id="cl">Fechar</button></div><p class="fnote">No site real, vira uma imagem pronta para o story, com o link.</p>`;
    modalEl.classList.remove('off');
    (sheetEl.querySelector('#cp') as HTMLButtonElement).onclick = async () => {
      try {
        await navigator.clipboard.writeText(text);
        toast('Texto copiado');
      } catch {
        toast('Não deu para copiar aqui');
      }
    };
    (sheetEl.querySelector('#cl') as HTMLButtonElement).onclick = () => modalEl.classList.add('off');
  }
  function onModalClick(e: MouseEvent) {
    if (e.target === modalEl) modalEl.classList.add('off');
  }

  /* suggestions / feedback */
  function openFeedbackForm() {
    let type: 'influencer' | 'feedback' = 'influencer';
    const render = () => {
      sheetEl.innerHTML = `<div class="sugg">
      <h3>Sugerir ou dar feedback</h3>
      <div class="segctl">
        <button type="button" class="seg${type === 'influencer' ? ' on' : ''}" data-seg="influencer">Sugerir influencer</button>
        <button type="button" class="seg${type === 'feedback' ? ' on' : ''}" data-seg="feedback">Feedback</button>
      </div>
      ${type === 'influencer' ? '<input id="suggName" placeholder="Nome do influencer" maxlength="200"><input id="suggLink" placeholder="@ ou link (opcional)" maxlength="200">' : ''}
      <textarea id="suggMsg" rows="4" maxlength="1000" placeholder="${type === 'influencer' ? 'Por que vale a pena incluir? (opcional)' : 'O que achou do Bolha BR?'}"></textarea>
      <div class="nact"><button class="btn" id="suggSend">Enviar</button><button class="btn ghost" id="suggClose">Fechar</button></div>
    </div>`;
      sheetEl.querySelectorAll<HTMLButtonElement>('[data-seg]').forEach((b) => {
        b.onclick = () => {
          type = b.dataset.seg as 'influencer' | 'feedback';
          render();
        };
      });
      (sheetEl.querySelector('#suggClose') as HTMLButtonElement).onclick = () => modalEl.classList.add('off');
      (sheetEl.querySelector('#suggSend') as HTMLButtonElement).onclick = async () => {
        const name = (sheetEl.querySelector('#suggName') as HTMLInputElement | null)?.value.trim() ?? '';
        const link = (sheetEl.querySelector('#suggLink') as HTMLInputElement | null)?.value.trim() ?? '';
        const message = (sheetEl.querySelector('#suggMsg') as HTMLTextAreaElement).value.trim();
        if (type === 'influencer' && !name) {
          toast('Escreve o nome do influencer');
          return;
        }
        if (type === 'feedback' && !message) {
          toast('Escreve seu feedback');
          return;
        }
        try {
          const res = await fetch('/api/suggestions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ type, name: name || null, link: link || null, message }),
          });
          if (!res.ok) throw new Error('failed');
          toast('Obrigado! Recebemos sua mensagem.');
          modalEl.classList.add('off');
        } catch {
          toast('Não deu pra enviar, tenta de novo');
        }
      };
    };
    render();
    modalEl.classList.remove('off');
  }
  function shareNews(n: NewsItem) {
    const N = NI[n.ni];
    openShare(N.c, N.n + ' › ' + N.s[n.si][0] + ' · ' + n.ty, fill(n, n.title), fill(n, n.body), fill(n, n.title) + ' — ' + fill(n, n.body) + ' (via Bolha BR)');
  }
  function shareInf(c: Influencer) {
    openShare(c.N.c, c.N.n + ' › ' + c.S[0] + ' · ' + c.tier, c.name, 'Ficou famoso por: ' + c.why + ' · ' + fmt(c.total) + ' seguidores', c.name + ' (' + c.handle + '): ' + c.why + ' — via Bolha BR');
  }

  /* follow current bubble */
  function curKey(): string | null {
    if (scene.t === 'niche') return 'n' + scene.ni;
    if (scene.t === 'sub') return 's' + scene.ni + '.' + scene.si;
    return null;
  }
  function renderFollow() {
    const k = curKey();
    followBtn.hidden = !k;
    if (k) {
      const on = isF(k);
      followBtn.textContent = on ? '✓ Seguindo' : '+ Seguir';
      followBtn.classList.toggle('on', on);
    }
  }
  function onFollowClick() {
    const k = curKey();
    if (k) toggleF(k, keyLabel(k));
  }
  function markSeen() {
    const k = curKey();
    if (!k) return;
    const t = Date.now();
    ST.seen[k] = t;
    if (!ST.visited.includes(k)) ST.visited.push(k);
    if (scene.t === 'sub') {
      const nk = 'n' + scene.ni;
      if (!ST.visited.includes(nk)) ST.visited.push(nk);
    }
    save();
  }

  /* breadcrumb path at the top */
  function renderPath() {
    const p = ['<button data-go="root" class="brand">Bolha <span>BR</span></button>'];
    if (scene.t !== 'root') {
      const N = NI[scene.ni];
      p.push('<span class="sep">›</span>', scene.t === 'sub' ? `<button data-go="niche">${esc(N.n)}</button>` : `<b>${esc(N.n)}</b>`);
    }
    if (scene.t === 'sub') p.push('<span class="sep">›</span>', `<b>${esc(NI[scene.ni].s[scene.si][0])}</b>`);
    crumbsEl.innerHTML = p.join('');
    backBtn.hidden = scene.t === 'root';
    markSeen();
    renderFollow();
    renderFeed();
    renderBell();
  }
  function onCrumbsClick(e: MouseEvent) {
    const b = (e.target as HTMLElement).closest('button[data-go]') as HTMLElement | null;
    if (!b || busy) return;
    if (b.dataset.go === 'root' && scene.t !== 'root') goTo({ t: 'root' }, scene.ni);
    if (b.dataset.go === 'niche' && scene.t === 'sub') goTo({ t: 'niche', ni: scene.ni }, scene.si);
  }

  /* animation and transitions */
  const pts = new Map<number, { x: number; y: number; t: number }>();
  let anim: Anim | null = null;
  let coast: { x: number; y: number } | null = null;
  let lt = 0;
  let wt: ReturnType<typeof setTimeout>;
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function fly(x: number, y: number, z: number, d = 700, done: (() => void) | null = null, fa: number | null = null, fb: number | null = null) {
    coast = null;
    anim = { s: { ...cam }, x, y, z, t0: performance.now(), dur: RM() ? 1 : d, done, fa, fb };
  }
  function landOn(pos: { x: number; y: number }, zFrom: number) {
    const d = zDef();
    cam.x = pos.x;
    cam.y = pos.y;
    cam.z = d * zFrom;
    SA = 0;
    fly(pos.x, pos.y, d, 460, () => {
      busy = false;
      dirty = true;
    }, 0, 1);
  }
  function enter(it: MapItem | null) {
    if (busy || !it) return;
    busy = true;
    hideHint();
    fly(it.x, it.y, cam.z * 2.3, 300, () => {
      scene = scene.t === 'root' ? { t: 'niche', ni: it.i } : { t: 'sub', ni: scene.ni, si: it.i };
      renderPath();
      landOn(scene.t === 'sub' ? { x: 0, y: 0 } : centroid(), 0.4);
    }, 1, 0);
  }
  function goTo(ns: Scene, childIdx: number) {
    if (busy) return;
    busy = true;
    fly(cam.x, cam.y, cam.z * 0.45, 260, () => {
      scene = ns;
      renderPath();
      const it = items().find((x) => x.i === childIdx) || centroid();
      landOn({ x: it.x, y: it.y }, 1.9);
    }, 1, 0);
  }
  function up1() {
    if (scene.t === 'sub') goTo({ t: 'niche', ni: scene.ni }, scene.si);
    else if (scene.t === 'niche') goTo({ t: 'root' }, scene.ni);
  }
  function snap() {
    if (busy || pts.size) return;
    const it = nearestItem(cam.x, cam.y);
    if (it) fly(it.x, it.y, cam.z, 380);
  }
  function clampCam() {
    const it = items();
    if (!it.length) return;
    const xs = it.map((i) => i.x), ys = it.map((i) => i.y);
    cam.x = Math.min(Math.max(...xs) + 0.3, Math.max(Math.min(...xs) - 0.3, cam.x));
    cam.y = Math.min(Math.max(...ys) + 0.3, Math.max(Math.min(...ys) - 0.3, cam.y));
  }

  let rafId = 0;
  function loop(t: number) {
    if (stopped) return;
    const dt = Math.min(48, t - (lt || t));
    lt = t;
    if (intro != null) {
      dirty = true;
      if (t - intro > INTRO) {
        intro = null;
        busy = false;
      }
    }
    if (anim) {
      const k = Math.min(1, (t - anim.t0) / anim.dur);
      const e = k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2;
      cam.z = Math.exp(Math.log(anim.s.z) + (Math.log(anim.z) - Math.log(anim.s.z)) * e);
      cam.x = anim.s.x + (anim.x - anim.s.x) * e;
      cam.y = anim.s.y + (anim.y - anim.s.y) * e;
      if (anim.fa != null) SA = anim.fa + (anim.fb! - anim.fa) * k;
      dirty = true;
      if (k >= 1) {
        const d = anim.done;
        anim = null;
        if (d) d();
      }
    }
    if (coast) {
      cam.x -= (coast.x * dt) / cam.z;
      cam.y -= (coast.y * dt) / cam.z;
      clampCam();
      const f = Math.pow(0.94, dt / 16);
      coast.x *= f;
      coast.y *= f;
      dirty = true;
      if (Math.hypot(coast.x, coast.y) < 0.03) {
        coast = null;
        snap();
      }
    }
    const cardOpen = scene.t === 'sub' && level() === 4 && !busy;
    const tr = cardOpen && W > 600 ? W - 386 : W;
    const tb = cardOpen && W <= 600 ? Hh * 0.5 : Hh;
    const tl = feedOpen && W > 900 ? 374 : 0;
    if (Math.abs(tr - AR) > 0.5 || Math.abs(tb - AB) > 0.5 || Math.abs(tl - AL) > 0.5) {
      const f = RM() ? 1 : Math.min(1, dt / 110);
      AR += (tr - AR) * f;
      AB += (tb - AB) * f;
      AL += (tl - AL) * f;
      dirty = true;
    } else {
      AR = tr;
      AB = tb;
      AL = tl;
    }
    LX = (AL + AR) / 2;
    LY = AB / 2;
    if (scene.t !== 'sub') dirty = true;
    if (dirty) {
      dirty = false;
      draw();
    }
    rafId = requestAnimationFrame(loop);
  }

  function zoomAt(f: number, sx = LX, sy = LY) {
    if (busy) return;
    anim = null;
    coast = null;
    clearTimeout(wt);
    wt = setTimeout(snap, 260);
    hideHint();
    const [ux_, uy_] = unfish(sx, sy);
    const [wx, wy] = linW(ux_, uy_);
    cam.z = Math.min(zMax(), Math.max(zMin(), cam.z * f));
    cam.x = wx - (ux_ - LX) / cam.z;
    cam.y = wy - (uy_ - LY) / cam.z;
    clampCam();
    dirty = true;
    if (scene.t !== 'sub' && cam.z >= zEnter()) enter(nearestItem(cam.x, cam.y));
    else if (scene.t !== 'root' && cam.z <= zExit() * 1.001 && f < 1) up1();
  }
  function onWheel(e: WheelEvent) {
    e.preventDefault();
    zoomAt(Math.exp(-e.deltaY * 0.0018), e.clientX, e.clientY);
  }

  let moved = 0;
  let pinch: number | null = null;
  let vel = { x: 0, y: 0 };
  function onCvPointerDown(e: PointerEvent) {
    if (busy) return;
    cv.setPointerCapture(e.pointerId);
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY, t: performance.now() });
    moved = 0;
    anim = null;
    coast = null;
    vel = { x: 0, y: 0 };
    clearTimeout(wt);
    cv.classList.add('drag');
    if (pts.size === 2) {
      const [a, b] = [...pts.values()];
      pinch = Math.hypot(a.x - b.x, a.y - b.y);
    }
  }
  function onCvPointerMove(e: PointerEvent) {
    const p = pts.get(e.pointerId);
    if (!p || busy) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    const now = performance.now(), dt = Math.max(1, now - p.t);
    if (pts.size === 1) {
      cam.x -= dx / cam.z;
      cam.y -= dy / cam.z;
      clampCam();
      moved += Math.abs(dx) + Math.abs(dy);
      dirty = true;
      if (moved > 8) hideHint();
      vel = { x: 0.7 * vel.x + 0.3 * (dx / dt), y: 0.7 * vel.y + 0.3 * (dy / dt) };
    }
    p.x = e.clientX;
    p.y = e.clientY;
    p.t = now;
    if (pts.size === 2 && pinch) {
      const [a, b] = [...pts.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      zoomAt(d / pinch, (a.x + b.x) / 2, (a.y + b.y) / 2);
      pinch = d;
      moved = 99;
    }
  }
  function onCvPointerUp(e: PointerEvent) {
    const p = pts.get(e.pointerId);
    if (!p) return;
    pts.delete(e.pointerId);
    if (pts.size < 2) pinch = null;
    cv.classList.remove('drag');
    if (busy) return;
    if (moved >= 6 && pts.size === 0) {
      const idle = performance.now() - p.t > 90;
      if (!idle && !RM() && Math.hypot(vel.x, vel.y) > 0.2) coast = { ...vel };
      else snap();
    }
    if (moved < 6 && pts.size === 0) {
      const [wx, wy] = toW(e.clientX, e.clientY);
      hideHint();
      const it = nearestItem(wx, wy);
      if (it && Math.hypot(it.x - wx, it.y - wy) < 0.6) {
        if (scene.t === 'sub') {
          const d = zDef();
          fly(it.x, it.y, Math.max(cam.z, d * 2.75), 650);
        } else {
          enter(it);
        }
      }
    }
  }
  function onKeydown(e: KeyboardEvent) {
    if (busy) return;
    const s = 0.8;
    if (e.key === '+' || e.key === '=') zoomAt(1.4);
    else if (e.key === '-') zoomAt(1 / 1.4);
    else if (e.key === 'Escape' || e.key === 'Backspace') up1();
    else if (e.key === 'Enter' && scene.t !== 'sub') enter(nearestItem(cam.x, cam.y));
    else if (e.key === 'ArrowLeft') cam.x -= s;
    else if (e.key === 'ArrowRight') cam.x += s;
    else if (e.key === 'ArrowUp') cam.y -= s;
    else if (e.key === 'ArrowDown') cam.y += s;
    else return;
    clampCam();
    dirty = true;
    clearTimeout(wt);
    wt = setTimeout(snap, 200);
  }

  let hid = false;
  function hideHint() {
    if (!hid) {
      hid = true;
      hintEl.style.opacity = '0';
    }
  }

  function onResize() {
    resize();
  }

  /* --- mount: wire everything up and start the loop --- */
  resize();
  {
    const c = centroid();
    cam.x = c.x;
    cam.y = c.y;
    cam.z = zDef();
  }
  addEventListener('resize', onResize);
  cardEl.addEventListener('click', onCardClick);
  tabsEl.addEventListener('click', onTabsClick);
  flistEl.addEventListener('click', onFlistClick);
  fxBtn.onclick = () => {
    feedOpen = false;
    renderFeed();
  };
  pillEl.onclick = () => {
    feedOpen = true;
    renderFeed();
  };
  bellBtn.onclick = onBellClick;
  feedbackBtn.onclick = openFeedbackForm;
  alertsEl.addEventListener('click', onAlertsClick);
  document.addEventListener('pointerdown', onDocPointerDown);
  modalEl.addEventListener('click', onModalClick);
  followBtn.onclick = onFollowClick;
  crumbsEl.addEventListener('click', onCrumbsClick);
  backBtn.onclick = () => up1();
  renderPath();

  if (!RM()) {
    busy = true;
    document.fonts.ready.then(() => {
      if (!stopped) intro = performance.now();
    });
  }
  rafId = requestAnimationFrame(loop);

  cv.addEventListener('wheel', onWheel, { passive: false });
  cv.addEventListener('pointerdown', onCvPointerDown);
  cv.addEventListener('pointermove', onCvPointerMove);
  cv.addEventListener('pointerup', onCvPointerUp);
  cv.addEventListener('pointercancel', onCvPointerUp);
  ziBtn.onclick = () => zoomAt(1.5);
  zoBtn.onclick = () => zoomAt(1 / 1.5);
  addEventListener('keydown', onKeydown);

  return function cleanup() {
    stopped = true;
    cancelAnimationFrame(rafId);
    clearTimeout(wt);
    clearTimeout(tt);
    removeEventListener('resize', onResize);
    removeEventListener('keydown', onKeydown);
    document.removeEventListener('pointerdown', onDocPointerDown);
    cardEl.removeEventListener('click', onCardClick);
    tabsEl.removeEventListener('click', onTabsClick);
    flistEl.removeEventListener('click', onFlistClick);
    alertsEl.removeEventListener('click', onAlertsClick);
    modalEl.removeEventListener('click', onModalClick);
    crumbsEl.removeEventListener('click', onCrumbsClick);
    cv.removeEventListener('wheel', onWheel);
    cv.removeEventListener('pointerdown', onCvPointerDown);
    cv.removeEventListener('pointermove', onCvPointerMove);
    cv.removeEventListener('pointerup', onCvPointerUp);
    cv.removeEventListener('pointercancel', onCvPointerUp);
    document.body.classList.remove('ficha');
  };
}
