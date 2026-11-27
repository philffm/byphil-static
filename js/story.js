// byphil.eu, products screen: the coverflow, driven by scrolling. On Kaivo, the book and the case the card stays,
// grows and tells its story; a click plays that story by itself. Without scripts or with reduced motion: a plain grid.
// Pictures: img/story/ (Kaivo from the extension's demo, the case rendered from its CAD model).
(function () {
const LANG = document.documentElement.lang === 'de' ? 'de' : 'en';
const ASSETS = (document.currentScript.src || '').replace(/js\/story\.js.*$/, '') + 'img/story/';
const t = key => (window.I18N && window.I18N[key]) || key;
const STORY_TEXT = { summary: 'js.story.kaivo.', book: 'js.story.book.', case: 'js.story.case.' };
const PARTS = { summary: 8, book: 4, case: 5 };
const N = 6;
// cards with their own story: Kaivo, book, case
const STORY = { 0: true, 1: true, 2: true };
// where each step of a story begins, as shares of its hold; before the first one the card introduces itself
const STEPS = { 0: [0.03, 0.11, 0.215, 0.33, 0.495, 0.655, 0.81], 1: [0.16, 0.54, 0.72], 2: [0.22, 0.44, 0.62, 0.76] };
const clamp = x => Math.min(1, Math.max(0, x));
const ease = x => { const c = clamp(x); return c * c * (3 - 2 * c); };
const mix = (a, b, t) => a + (b - a) * t;
// scroll distance: one hold per card (long for stories, short for the others), then the ride to the next one
const HOLD = i => i === 0 ? 4800 : i === 1 ? 2200 : i === 2 ? 1900 : 150;
// playing by click: how long a story takes at its normal pace (milliseconds)
const PLAY = { 0: 26000, 1: 15000, 2: 9500 };
// arrow, swipe, click: how long the new card takes to ride to the middle; then its story plays from the start
const RIDE = 520;
const TRAVEL = 280;
const SEG = (() => { let at = 0; return Array.from({ length: N }, (_, i) => { const s = { from: at, to: at + HOLD(i) }; at = s.to + TRAVEL; return s; }); })();
const RUN = SEG[N - 1].to;
// click targets as shares of the extension window, measured while capturing
const MARK = {
  de: { sum: [0.645, 0.88], chip: [0.653, 0.74], src: [0.275, 0.639], tab: [0.61, 0.964], graph: [0.804, 0.115], menu: [0.898, 0.261], kindle: [0.6, 0.523], passage: [0.723, 0.891] },
  en: { sum: [0.688, 0.88], chip: [0.623, 0.74], src: [0.195, 0.639], tab: [0.61, 0.964], graph: [0.804, 0.115], menu: [0.898, 0.261], kindle: [0.6, 0.523], passage: [0.662, 0.752] }
};
// key passages in the article: [passage, x, y, width, height] as shares of the browser window
const GHOST = {"de": [[0, 0.3432, 0.4495, 0.5831, 0.035], [1, 0.524, 0.6622, 0.374, 0.035], [2, 0.622, 0.7546, 0.3202, 0.035], [2, 0.0478, 0.8008, 0.2987, 0.035], [3, 0.4055, 0.8748, 0.4737, 0.035]], "en": [[0, 0.361, 0.4033, 0.5561, 0.035], [1, 0.3871, 0.616, 0.3388, 0.035], [2, 0.8131, 0.6622, 0.1188, 0.035], [2, 0.0478, 0.7084, 0.423, 0.035], [3, 0.3855, 0.7826, 0.3656, 0.035]]};
// targets in the large graph window
const GPOINT = { ki: [0.601, 0.567], brief: [0.5, 0.697] };
// script of the Kaivo story, times as shares of its hold
const SHOTS = [[0, 0], [0.128, 1], [0.15, 2], [0.17, 3], [0.19, 4], [0.365, 5], [0.513, 6], [0.848, 8]];
const FRAMES = [[0.548, 0], [0.566, 1], [0.582, 2], [0.598, 3], [0.62, 4], [0.668, 5], [0.725, 6]];
const CURSOR = [[0.028, 'start'], [0.06, 'icon'], [0.12, 'sum'], [0.2, 'sum'], [0.345, 'chip'], [0.4, 'src'], [0.505, 'tab'], [0.54, 'graph'], [0.66, 'ki'], [0.71, 'brief'], [0.84, 'menu'], [0.885, 'kindle']];
const CLICKS = [[0.063, 'icon'], [0.125, 'sum'], [0.35, 'chip'], [0.405, 'src'], [0.51, 'tab'], [0.545, 'graph'], [0.665, 'ki'], [0.715, 'brief'], [0.845, 'menu'], [0.89, 'kindle']];
// camera: [time, target, zoom wide, zoom narrow]
const CAM = [[0, 'all', 1, 1], [0.03, 'all', 1, 1], [0.052, 'icon', 1.1, 1.5], [0.075, 'icon', 1.1, 1.5], [0.105, 'all', 1, 1.12], [0.135, 'stream', 1.07, 1.75], [0.195, 'stream', 1.07, 1.75], [0.228, 'article', 1.28, 1.45], [0.31, 'article', 1.28, 1.45], [0.34, 'chat', 1.07, 1.8], [0.398, 'chat', 1.07, 1.8], [0.428, 'passage', 1.35, 1.7], [0.468, 'passage', 1.35, 1.7], [0.502, 'all', 1, 1], [0.516, 'all', 1, 1], [0.534, 'tools', 1.05, 1.5], [0.548, 'tools', 1.05, 1.5], [0.592, 'cluster', 1.5, 1.8], [0.65, 'cluster', 1.5, 1.8], [0.69, 'topic', 1.12, 1.3], [0.718, 'topic', 1.12, 1.3], [0.745, 'brief', 1.35, 1.65], [0.79, 'brief', 1.35, 1.65], [0.822, 'all', 1, 1], [0.838, 'menu', 1.06, 1.55], [0.89, 'menu', 1.06, 1.55], [0.935, 'all', 1, 1], [1, 'all', 1, 1]];
const CASE_AT = [20, 23, 26, 29, 32, 35, 38, 41, 44, 47, 50, 53, 56, 59, 62, 65, 68, 71, 74, 77, 80, 83, 86, 87];
// case: share of the hold -> film frame (click, turn, notebook, pen, band)
const CASE_MAP = [[0.22, 20], [0.3, 34], [0.44, 56], [0.62, 69], [0.76, 79], [0.9, 87], [1, 87]];
class Story {
  constructor(root) { this.root = root; this.state = {}; }
  setState(patch) { this.state = { ...this.state, ...patch }; this.render(); this.apply(); }
  lang() { return LANG; }
  start() {
    this._on = () => this.scrub();
    this._size = () => { this.setup(); this.scrub(); this.apply(); };
    this._size();
    this._ts = e => { const p = e.touches[0]; this._swipe = this._list && this._list.contains(e.target) && e.touches.length === 1 ? [p.clientX, p.clientY] : null; };
    this._te = e => {
      if (!this._swipe) return;
      const p = e.changedTouches[0], dx = p.clientX - this._swipe[0], dy = p.clientY - this._swipe[1];
      this._swipe = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) { this._swiped = Date.now(); this.go(this.sel() + (dx < 0 ? 1 : -1)); }
    };
    // the visitor's own input ends playing; a tap on the playing card pauses through its click
    this._take = e => {
      if (!this._ride && (this._playing === null || this._playing === undefined)) return;
      if (e.type === 'keydown' ? e.key === 'ArrowLeft' || e.key === 'ArrowRight' : e.type === 'pointerdown' && e.target.closest && e.target.closest('.cf-btn')) return;
      if (e.type === 'keydown' && (e.key === 'Enter' || e.key === ' ' || e.key === 'Tab' || e.key === 'Shift')) return;
      const card = (this._items || [])[this._playing];
      if (e.type !== 'wheel' && e.type !== 'keydown' && card && card.contains(e.target)) return;
      this.halt();
    };
    ['wheel', 'pointerdown', 'keydown'].forEach(type => document.addEventListener(type, this._take, { capture: true, passive: true }));
    document.addEventListener('scroll', this._on, { capture: true, passive: true });
    document.addEventListener('touchstart', this._ts, { passive: true });
    document.addEventListener('touchend', this._te, { passive: true });
    window.addEventListener('resize', this._size);
    this._t = setTimeout(this._size, 60);
    if (document.fonts) document.fonts.ready.then(() => { this._size(); });
  }
  // the story needs the fixed one-screen layout; it then applies on flatter phones as well
  setup() {
    const scr = this._screen, st = this.state;
    if (!scr) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const live = !still && window.innerHeight >= 480, active = scr.classList.contains('is-active');
    document.documentElement.classList.toggle('story-lock', live && active);
    if (!active) { this.halt(); return; }
    const stage = scr.clientHeight, vw = scr.clientWidth;
    if (live !== st.live || stage !== st.stage || vw !== st.vw) this.setState({ live, stage, vw });
  }
  // progress from the rectangles, whatever element is scrolling
  progress() {
    const scr = this._screen, tr = this._track;
    return scr && tr ? Math.min(RUN, Math.max(0, scr.getBoundingClientRect().top - tr.getBoundingClientRect().top)) : 0;
  }
  scrub() {
    if (!(this.state).live) return;
    this._to = this.progress();
    if (!this._running) { this._running = true; this._raf = requestAnimationFrame(() => this.tick()); }
  }
  tick() {
    const to = this._to || 0;
    let c = this._cur === undefined ? to : this._cur + (to - this._cur) * 0.2;
    const moving = Math.abs(to - c) >= 0.5;
    if (!moving) c = to;
    this._cur = c;
    this.apply();
    if (moving) this._raf = requestAnimationFrame(() => this.tick()); else this._running = false;
  }
  // position in the coverflow (also between two cards) from the scroll position
  at(p) {
    for (let i = 0; i < N; i++) {
      if (p <= SEG[i].to) return i === 0 || p >= SEG[i].from ? i : i - 1 + ease((p - SEG[i - 1].to) / TRAVEL);
    }
    return N - 1;
  }
  sel() { return Math.round(this.at(this._to === undefined ? this.progress() : this._to)); }
  // going somewhere without scrolling: nothing is spooled through. The new card starts at its beginning, the others stay as they are while it rides in.
  go(i, play = !!STORY[i]) {
    const scr = this._screen;
    if (!scr || !this.state.live || i < 0 || i >= N) return;
    const before = this._ride, from = before ? before.pos : this.at(this._cur || 0), held = before ? before.held : this._told, room = this._room || 0, begun = this._begun || 0;
    cancelAnimationFrame(this._playRaf);
    const goal = STORY[i] ? SEG[i].from : mix(SEG[i].from, SEG[i].to, 0.5);
    const ride = this._ride = { i, from, pos: from, u: 0, held, room, begun };
    scr.scrollTo({ top: goal, behavior: 'instant' });
    this._cur = this._to = this.progress();
    const top = scr.scrollTop;
    this._playing = play ? i : null;
    this.setState({ playing: this._playing, sel: Math.round(from) });
    let t0 = null;
    const step = ts => {
      if (this._ride !== ride) return;
      // if the visitor scrolled, the page is theirs again
      if (Math.abs(scr.scrollTop - top) > 6) { this.halt(); return; }
      if (t0 === null) t0 = ts;
      const share = clamp((ts - t0) / RIDE);
      ride.u = ease(share); ride.pos = mix(from, i, ride.u);
      if (share < 1) { this.apply(); this._playRaf = requestAnimationFrame(step); return; }
      this._ride = null; this.apply();
      if (play) this.run(i);
    };
    this._playRaf = requestAnimationFrame(step);
  }
  apply() {
    const st = this.state, live = !!st.live, items = this._items, list = this._list;
    if (!list || !this._screen.classList.contains('is-active')) return;
    this.root.classList.toggle('is-live', live);
    if (this._fold) {
      this._fold.style.position = live ? 'sticky' : 'static';
      this._fold.style.top = '0px';
      this._fold.style.height = live ? st.stage + 'px' : 'auto';
    }
    if (this._track) this._track.style.height = live ? (st.stage + RUN) + 'px' : 'auto';
    const p = live ? (this._cur || 0) : 0, ride = live ? this._ride : null, pos = ride ? ride.pos : live ? this.at(p) : 0;
    // during the three stories the headline makes room and the card fills the screen
    const roomAt = (at, b) => !live ? 0 : at <= 2 ? b : ease(3 - at), now = ease(p / 160);
    const begun = ride ? mix(ride.begun, now, ride.u) : now, room = ride ? mix(ride.room, roomAt(ride.i, now), ride.u) : roomAt(pos, now), head = this._head;
    this._room = room; this._begun = begun;
    // how far each story has got
    const kept = k => ride && ride.i !== k && ride.held;
    const tell = i => !live ? 0 : kept(i) ? ride.held.t[i] : clamp((p - SEG[i].from) / HOLD(i));
    const tk = tell(0), tb = tell(1), tc = live ? tell(2) : 1, kb = !live ? 0 : kept(0) ? ride.held.kb : clamp(p / 170);
    this._told = { t: [tk, tb, tc], kb };
    if (head) {
      head.style.maxHeight = room > 0 ? (head.scrollHeight * (1 - room)).toFixed(1) + 'px' : 'none';
      head.style.opacity = Math.max(0, 1 - room * 1.5).toFixed(3);
      head.style.visibility = room > 0.9 ? 'hidden' : 'visible';
    }
    // while a story runs its words stand inside the card, and the row below keeps only the link
    const roomy = window.innerHeight >= 540;
    this.root.classList.toggle('has-room', live && roomy);
    items.forEach((it, i) => it.classList.toggle('is-telling', roomy && live && !!STORY[i] && i === Math.round(pos) && room > 0.5));
    if (this._cap) this._cap.style.setProperty('--tell', (roomy ? clamp(room) : 0).toFixed(3));
    const H = list.clientHeight, W = list.clientWidth;
    const baseH = Math.min(H - 8, 340), baseW = Math.min(baseH * 0.8, W * 0.62);
    const bigH = Math.min(H - 8, 640), bigW = Math.min(bigH * (W > 860 ? 1.2 : 0.95), W * 0.86);
    const deskW = W > 860 ? Math.min(bigH * 1.55, W * 0.86) : bigW;
    const selW = mix(baseW, pos <= 0 ? deskW : pos < 1 ? mix(deskW, bigW, pos) : bigW, room);
    items.forEach((it, i) => {
      if (!it) return;
      if (!live) { it.style.cssText = ''; return; }
      const d = i - pos, ad = Math.abs(d), sg = Math.sign(d), one = Math.min(ad, 1);
      const grow = STORY[i] ? ease(1 - one) * (i === 0 ? begun : 1) : 0;
      const w = mix(baseW, i === 0 ? deskW : bigW, grow), h = mix(baseH, bigH, grow);
      // a fractional selection: the first neighbour stays well visible, further ones tuck in behind it
      const near = Math.min(selW * 0.5 + baseW * 0.28, W / 2 - baseW * 0.1), far = baseW * 0.3;
      const x = sg * (ad <= 1 ? ad * near : near + (ad - 1) * far), z = -one * 140 - Math.max(0, ad - 1) * 60;
      it.style.width = w.toFixed(1) + 'px';
      it.style.height = h.toFixed(1) + 'px';
      // depth is calculated as a smaller scale: real negative z values leave dead spots on side cards
      const depth = 1400 / (1400 - z);
      it.style.transform = 'translate(-50%,-50%) translateX(' + (x * depth).toFixed(1) + 'px) scale(' + depth.toFixed(4) + ') perspective(1400px) rotateY(' + (-sg * 38 * one).toFixed(2) + 'deg)';
      it.style.zIndex = String(20 - Math.round(ad * 2));
      it.style.opacity = (ad <= 2 ? 1 - ad * 0.25 : Math.max(0, (3 - ad) * 0.5)).toFixed(3);
      it.style.cursor = ad > 0.5 ? 'pointer' : 'auto';
      it.classList.toggle('is-sel', ad < 0.5);
      const bar = it.querySelector('.st-prog');
      if (bar) bar.style.width = ((STORY[i] && live ? tell(i) : clamp((p - SEG[i].from) / HOLD(i))) * 100).toFixed(1) + '%';
      it.querySelectorAll('a').forEach(link => { link.tabIndex = ad < 0.5 ? 0 : -1; });
      it.setAttribute('aria-hidden', ad < 0.5 ? 'false' : 'true');
    });
    this.kaivo(tk, kb);
    // book: the cover opens, the spread centres, then a sentence writes itself
    const open = ease((tb - 0.1) / 0.12), turn = ease((tb - 0.5) / 0.12);
    if (this._leaf && this._front && this._back && this._bk) {
      this._leaf.style.transform = 'perspective(900px) rotateY(' + (-180 * open).toFixed(2) + 'deg)';
      this._front.style.display = open < 0.5 ? 'flex' : 'none';
      this._back.style.display = open >= 0.5 ? 'block' : 'none';
      this._bk.style.transform = 'translate(-50%,-50%) translateX(' + (open * 50).toFixed(2) + '%)';
    }
    // the second leaf: a graph on the front, the next one on the back; it comes to the top only while it turns
    if (this._turn && this._front2 && this._back2) {
      this._turn.style.transform = 'perspective(900px) rotateY(' + (-180 * turn).toFixed(2) + 'deg)';
      this._turn.style.zIndex = turn > 0 ? '3' : '1';
      this._front2.style.display = turn < 0.5 ? 'block' : 'none';
      this._back2.style.display = turn >= 0.5 ? 'block' : 'none';
    }
    if (this._ink) {
      const text = t('js.story.ink');
      const n = Math.round(clamp((tb - 0.74) / 0.21) * text.length);
      if (this._ink.textContent !== text.slice(0, n)) this._ink.textContent = text.slice(0, n);
    }
    // case: reader and case drift together and click, then the rendered frames
    const come = ease((tc - 0.04) / 0.18), seated = tc >= 0.22;
    if (this._seat && this._reader && this._hull) {
      this._seat.style.opacity = seated ? '1' : '0';
      this._reader.style.opacity = this._hull.style.opacity = seated ? '0' : '1';
      this._reader.style.transform = 'translate(' + (come * 27.5).toFixed(2) + '%,' + (come * 14).toFixed(2) + '%) scale(' + mix(1, 1.22, come).toFixed(3) + ')';
      this._reader.style.transformOrigin = '19% 36%';
      this._hull.style.transform = 'translate(' + (-come * 28.6).toFixed(2) + '%,' + (-come * 9).toFixed(2) + '%) scale(' + mix(1, 1.1, come).toFixed(3) + ')';
      this._hull.style.transformOrigin = '75% 59%';
      if (live && seated && this._wasSeated === false && this._box && this._box.animate) this._box.animate([{ scale: '1' }, { scale: '1.045', offset: 0.35 }, { scale: '0.99', offset: 0.7 }, { scale: '1' }], { duration: 420, easing: 'ease-out' });
      this._wasSeated = seated;
      this.film(tc, seated);
    }
    const sel = Math.round(pos);
    if (this._prev && this._next) { this._prev.disabled = sel === 0; this._next.disabled = sel === N - 1; }
    // the caption changes at thresholds only
    const told = [tk, tb, tc][sel], part = STEPS[sel] ? STEPS[sel].filter(at => told >= at).length : 0;
    // the bar of the running step fills with the story
    const say = this._says[sel];
    if (say) Array.from(say.steps.children).forEach((seg, k) => { const from = STEPS[sel][k], to = STEPS[sel][k + 1] || 1; seg.firstChild.style.width = (clamp((told - from) / (to - from)) * 100).toFixed(1) + '%'; });
    if (live && (sel !== st.sel || part !== st.part)) this.setState({ sel, part });
  }
  // Kaivo: window, floating extension, pointer and camera from progress t; begun 0 shows the poster
  kaivo(t, begun) {
    const art = this._kArt;
    if (!art || !this._kScene || !this._kWin || !this._kPanel || !this._kBtn || !this._kRead || !this._kCur || !this._kRing || !this._kFly || !this._kGraph) return;
    const aw = art.clientWidth, ah = art.clientHeight;
    if (!aw || !ah) return;
    const wide = aw / ah > 1.25, mark = MARK[this.lang()];
    const box = (el, x, y, w, h) => { el.style.left = x.toFixed(1) + 'px'; el.style.top = y.toFixed(1) + 'px'; el.style.width = w.toFixed(1) + 'px'; el.style.height = h.toFixed(1) + 'px'; };
    const ww = wide ? Math.min(aw * 0.82, ah * 0.94 * 1.6176) : aw - 2, wh = ww / 1.6176;
    const wx = wide ? (aw - ww) * 0.12 : 1, wy = wide ? (ah - wh) / 2 : ah * 0.03;
    const ph = ah * (wide ? 0.9 : 0.88), pw = ph * 0.557;
    const px = wide ? Math.min(aw - pw - 3, wx + ww - pw * 0.5) : aw - pw - 3, py = wide ? (ah - ph) / 2 : ah - ph - 3;
    const ib = Math.max(12, ww * 0.034), ix = wx + ww - ib * 1.5, iy = wy + ww * 0.021 - ib / 2;
    box(this._kWin, wx, wy, ww, wh);
    box(this._kBtn, ix, iy, ib, ib);
    box(this._kPanel, px, py, pw, ph);
    const inPanel = k => [px + mark[k][0] * pw, py + mark[k][1] * ph];
    // the large graph window grows out of the extension and fills almost the whole card
    const gw = wide ? Math.min(aw * 0.95, ah * 0.97 * 1.4286) : aw - 2, gh = gw / 1.4286, gx = (aw - gw) / 2, gy = (ah - gh) / 2;
    const inGraph = k => [gx + GPOINT[k][0] * gw, gy + GPOINT[k][1] * gh];
    const POINT = { start: [wx + ww * 0.42, wy + wh * 0.62], icon: [ix + ib / 2, iy + ib / 2], sum: inPanel('sum'), chip: inPanel('chip'), src: inPanel('src'), tab: inPanel('tab'), graph: inPanel('graph'), menu: inPanel('menu'), kindle: inPanel('kindle'), ki: inGraph('ki'), brief: inGraph('brief') };
    const story = begun >= 1;
    // panel: open in the poster; the first scroll closes it into the icon, a click brings it out
    const pop = story ? ease((t - 0.065) / 0.038) : 1 - begun;
    // for the key passages and the source the extension moves aside
    const aside = (from, to) => ease((t - from) / 0.025) * (1 - ease((t - to) / 0.025));
    const away = story ? Math.max(aside(0.205, 0.312), aside(0.408, 0.47)) : 0;
    const dx = (1 - pop) * (ix + ib / 2 - px - pw / 2) + away * (wide ? pw * 0.42 : pw * 0.5);
    const dy = (1 - pop) * (iy + ib / 2 - py - ph / 2) + away * (wide ? 0 : ph * 0.5);
    this._kPanel.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px) scale(' + mix(0.04, 1, pop).toFixed(3) + ')';
    this._kPanel.style.opacity = (clamp(pop * 2.2) * (1 - away * 0.45)).toFixed(3);
    this._kBtn.style.boxShadow = story && t > 0.03 && t < 0.066 ? '0 0 0 ' + (3 + 3 * Math.sin(t * 400)).toFixed(1) + 'px rgba(45,212,238,.55)' : 'none';
    // which state of the interface shows; the new one fades in over the old
    let shot = 4, before = 4, fade = 1;
    if (story && t >= 0.064) SHOTS.forEach(([at, n], i) => { if (t >= Math.max(at, 0.064)) { shot = n; before = i ? SHOTS[i - 1][1] : n; fade = i ? clamp((t - at) / 0.008) : 1; } });
    Array.from(this._kPanel.querySelectorAll('img')).forEach((im, n) => {
      im.style.opacity = n === shot ? fade.toFixed(3) : n === before ? '1' : '0';
      im.style.zIndex = n === shot ? '2' : n === before ? '1' : '0';
    });
    const marked = this._kWin.querySelectorAll('img')[1];
    if (marked) marked.style.opacity = (story ? clamp((t - 0.41) / 0.022) : 0).toFixed(3);
    // the key passages are marked one after another; the poster has them already
    const lines = GHOST[this.lang()];
    this._kWin.querySelectorAll('.kmark').forEach((el, n) => {
      const line = lines[n];
      if (!line) { el.style.display = 'none'; return; }
      const [which, x, y, w, h] = line, second = n && lines[n - 1][0] === which ? 0.011 : 0;
      const g = story ? clamp((t - 0.222 - which * 0.022 - second) / 0.014) : 1;
      el.style.display = 'block';
      box(el, x * ww - 1, y * wh, w * ww + 2, h * wh);
      el.style.opacity = g > 0 ? '1' : '0';
      el.style.transform = 'scaleX(' + g.toFixed(3) + ')';
    });
    // knowledge graph: grows from the extension, forms, topic tapped, briefing, closes
    const open = story ? ease((t - 0.548) / 0.034) * (1 - ease((t - 0.8) / 0.03)) : 0;
    box(this._kGraph, gx, gy, gw, gh);
    this._kGraph.style.opacity = clamp(open * 1.8).toFixed(3);
    this._kGraph.style.transform = 'translate(' + ((1 - open) * (px + pw / 2 - gx - gw / 2)).toFixed(1) + 'px,' + ((1 - open) * (py + ph * 0.45 - gy - gh / 2)).toFixed(1) + 'px) scale(' + mix(0.3, 1, open).toFixed(3) + ')';
    let frame = 0, blend = 1;
    FRAMES.forEach(([at, n]) => { if (t >= at) { frame = n; blend = n ? clamp((t - at) / 0.01) : 1; } });
    Array.from(this._kGraph.querySelectorAll('img')).forEach((im, n) => {
      im.style.opacity = n === frame ? blend.toFixed(3) : n === frame - 1 ? '1' : '0';
      im.style.zIndex = n === frame ? '2' : n === frame - 1 ? '1' : '0';
    });
    // e-reader for "take it with you"
    const arrive = story ? ease((t - 0.9) / 0.048) : 0;
    const rw = wide ? ah * 0.52 : aw * 0.44, rh = rw * 1.36, rx = wide ? wx + ww * 0.08 : aw * 0.04, ry = ah - rh - 4;
    box(this._kRead, rx, ry, rw, rh);
    this._kRead.style.padding = (rw * 0.07).toFixed(1) + 'px ' + (rw * 0.07).toFixed(1) + 'px ' + (rw * 0.13).toFixed(1) + 'px';
    this._kRead.style.fontSize = (rw * 0.075).toFixed(1) + 'px';
    this._kRead.style.opacity = arrive.toFixed(3);
    this._kRead.style.transform = 'translateY(' + ((1 - arrive) * rh * 0.5).toFixed(1) + 'px) rotate(' + (-4 * arrive).toFixed(2) + 'deg)';
    const fly = story ? clamp((t - 0.895) / 0.052) : 0, from = POINT.kindle, to = [rx + rw / 2, ry + rh * 0.4];
    this._kFly.style.opacity = fly > 0 && fly < 1 ? '1' : '0';
    this._kFly.style.transform = 'translate(' + (mix(from[0], to[0], ease(fly)) - 7).toFixed(1) + 'px,' + (mix(from[1], to[1], ease(fly)) - 9 - Math.sin(Math.PI * fly) * ah * 0.16).toFixed(1) + 'px) rotate(' + (fly * 24 - 12).toFixed(1) + 'deg)';
    // camera
    const FOCUS = { all: [aw / 2, ah / 2], icon: [POINT.icon[0] - aw * 0.12, POINT.icon[1] + ah * 0.18], stream: [px + pw * 0.5, py + ph * 0.7], chat: [px + pw * 0.5, py + ph * 0.66], passage: [wx + mark.passage[0] * ww, wy + mark.passage[1] * wh], tools: [px + pw * 0.62, py + ph * 0.2], menu: [px + pw * 0.55, py + ph * 0.42], article: [wx + ww * (wide ? 0.52 : 0.56), wy + wh * 0.66], cluster: [gx + gw * 0.55, gy + gh * 0.55], topic: [gx + gw * 0.5, gy + gh * 0.45], brief: [gx + gw * 0.42, gy + gh * 0.42] };
    // on wide cards the camera stays vertically centred, or the window would be cut at the top
    if (wide) ['stream', 'chat', 'tools', 'menu'].forEach(f => { FOCUS[f][1] = ah / 2; });
    let n = 1;
    while (n < CAM.length - 1 && t > CAM[n][0]) n++;
    const a = CAM[n - 1], b = CAM[n], u = ease((t - a[0]) / (b[0] - a[0] || 1)), z = wide ? 2 : 3;
    const zoom = story ? mix(a[z], b[z], u) : 1;
    const cx = story ? mix(FOCUS[a[1]][0], FOCUS[b[1]][0], u) : aw / 2, cy = story ? mix(FOCUS[a[1]][1], FOCUS[b[1]][1], u) : ah / 2;
    const tx = Math.min(0, Math.max(aw - zoom * aw, aw / 2 - zoom * cx)), ty = Math.min(0, Math.max(ah - zoom * ah, ah / 2 - zoom * cy));
    this._kScene.style.transform = 'translate(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px) scale(' + zoom.toFixed(4) + ')';
    // pointer: moves to each target just before it, ring on click; its size ignores the zoom
    let k = 0;
    while (k < CURSOR.length - 1 && t > CURSOR[k][0]) k++;
    const goal = CURSOR[k], prior = CURSOR[Math.max(0, k - 1)], start = Math.max(prior[0], goal[0] - 0.045);
    const m = ease((t - start) / (goal[0] - start || 1)), cur = [mix(POINT[prior[1]][0], POINT[goal[1]][0], m), mix(POINT[prior[1]][1], POINT[goal[1]][1], m)];
    // no pointer while its target is outside the view
    const sx = tx + zoom * cur[0], sy = ty + zoom * cur[1], seen = sx >= 0 && sy >= 0 && sx <= aw - 3 && sy <= ah - 3;
    // the pointer stays away while the key passages appear
    this._kCur.style.opacity = story && seen && t > 0.025 && t < 0.925 && !(t > 0.205 && t < 0.31) ? '1' : '0';
    this._kCur.style.transform = 'translate(' + cur[0].toFixed(1) + 'px,' + cur[1].toFixed(1) + 'px) scale(' + (1 / zoom).toFixed(3) + ')';
    const click = story && CLICKS.find(([at]) => t >= at && t < at + 0.022);
    this._kRing.style.opacity = click ? (1 - (t - click[0]) / 0.022).toFixed(3) : '0';
    if (click) this._kRing.style.transform = 'translate(' + POINT[click[1]][0].toFixed(1) + 'px,' + POINT[click[1]][1].toFixed(1) + 'px) scale(' + ((0.35 + (t - click[0]) / 0.022 * 1.1) / zoom).toFixed(3) + ')';
  }
  // load the case frames; draw as soon as the right one is there
  frames() {
    return this._film || (this._film = CASE_AT.map(at => { const im = new Image(); im.onload = () => this.apply(); im.src = ASSETS + 'case/' + LANG + '-' + at + '.webp'; return im; }));
  }
  film(tc, seated) {
    const cv = this._cvs;
    if (!cv || !cv.getContext) return;
    const list = this.frames();
    let i = 1;
    while (i < CASE_MAP.length - 1 && tc > CASE_MAP[i][0]) i++;
    const [p0, f0] = CASE_MAP[i - 1], [p1, f1] = CASE_MAP[i];
    const want = mix(f0, f1, clamp((tc - p0) / (p1 - p0 || 1)));
    let n = 0;
    CASE_AT.forEach((f, k) => { if (Math.abs(f - want) < Math.abs(CASE_AT[n] - want)) n = k; });
    const im = list[n], ready = seated && im.complete && im.naturalWidth;
    if (ready) {
      const g = cv.getContext('2d');
      g.clearRect(0, 0, cv.width, cv.height);
      g.drawImage(im, 0, 0, cv.width, cv.height);
      cv.dataset.frame = String(CASE_AT[n]);
    }
    // until the frame has loaded, the clicked-in reader stays
    cv.style.display = ready || (seated && cv.dataset.frame) ? 'block' : 'none';
    if (cv.style.display === 'block') this._seat.style.opacity = '0';
  }
  // click on a card: its story plays; a second click pauses
  play(i) {
    const scr = this._screen, seg = SEG[i];
    if (!scr) return;
    if (this._playing === i) { this.halt(); return; }
    const now = scr.scrollTop;
    // in the middle of the story it goes on from there, otherwise (another card, or told to the end) from the start
    if (!this._ride && this.sel() === i && now >= seg.from - 2 && now < seg.to - 6) { this.halt(); this.run(i); } else this.go(i, true);
  }
  // the story runs at an even pace to its end
  run(i) {
    const scr = this._screen, seg = SEG[i], start = Math.max(scr.scrollTop, seg.from), length = PLAY[i] * (seg.to - start) / (seg.to - seg.from);
    let t0 = null, expect = scr.scrollTop;
    this._playing = i; this.setState({ playing: i });
    const step = ts => {
      if (this._playing !== i) return;
      // if the visitor scrolled, the page is theirs again
      if (Math.abs(scr.scrollTop - expect) > 6) { this.halt(); return; }
      if (t0 === null) t0 = ts;
      const share = clamp((ts - t0) / length);
      scr.scrollTo({ top: mix(start, seg.to, share), behavior: 'instant' });
      expect = scr.scrollTop;
      if (share >= 1) { this.halt(); return; }
      this._playRaf = requestAnimationFrame(step);
    };
    this._playRaf = requestAnimationFrame(step);
  }
  halt() {
    cancelAnimationFrame(this._playRaf);
    const riding = this._ride; this._ride = null;
    if (this._playing !== undefined && this._playing !== null) { this._playing = null; this.setState({ playing: null }); } else if (riding) this.apply();
  }
  render() {
    const st = this.state, sel = st.sel || 0, part = st.part || 0, item = this._items[sel], app = item.dataset.app;
    const story = STORY_TEXT[app], desc = story ? t(story + Math.min(part, PARTS[app] - 1)) : item.querySelector('.cf-desc').textContent;
    const link = item.querySelector('a'), go = item.querySelector('.cf-go');
    this._cap.textContent = '';
    const text = document.createElement('span'); text.textContent = desc; this._cap.appendChild(text);
    if (link && window.innerHeight < 540) { const a = document.createElement('a'); a.href = link.href; a.textContent = go.textContent; this._cap.appendChild(a); }
    const say = this._says[sel];
    if (say && story) {
      // "3/7 · Key passages: …": the bars carry the number, the lead-in stands out
      const plain = desc.replace(/^\d+\/\d+\s*·\s*/, ''), colon = plain.indexOf(': '), lead = colon > 0 && colon < 24 ? plain.slice(0, colon + 1) : '';
      if (say.line.textContent !== plain) {
        say.line.textContent = '';
        if (lead) { const b = document.createElement('b'); b.textContent = lead; say.line.appendChild(b); }
        say.line.appendChild(document.createTextNode(plain.slice(lead.length)));
        if (st.live && say.line.animate) say.line.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 280, easing: 'ease-out' });
      }
    }
    Array.from(this._dots.children).forEach((d, i) => d.classList.toggle('on', i === sel));
    this._items.forEach((it, i) => {
      const chip = it.querySelector('.st-play');
      if (chip) { chip.firstElementChild.textContent = st.playing === i ? '❚❚' : '▶'; chip.lastElementChild.textContent = st.playing === i ? t('js.story.pause') : t('js.story.play'); }
    });
  }
  // the pictures of the Kaivo scene follow the language of the page and the colour theme
  pictures() {
    const theme = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    this.root.querySelectorAll('[data-kaivo]').forEach(im => { im.src = ASSETS + 'kaivo/' + LANG + '-' + theme + '-' + im.dataset.kaivo + '.webp'; });
  }
  init() {
    const q = s => this.root.querySelector(s);
    Object.assign(this, { _screen: this.root.closest('.screen'), _track: q('.story-track'), _fold: q('.story-stage'), _head: q('.fold-head'), _list: q('.cf-list'), _prev: q('.cf-prev'), _next: q('.cf-next'), _cap: q('.cf-cap'), _dots: q('.cf-dots'),
      _bk: q('.st-book'), _leaf: q('.st-lid'), _front: q('.st-front'), _back: q('.st-back'), _turn: q('.st-turn'), _front2: q('.st-front2'), _back2: q('.st-back2'), _ink: q('.st-ink'), _box: q('.st-box'), _hull: q('[data-case=hull]'), _reader: q('[data-case=reader]'), _seat: q('[data-case=seat]'), _cvs: q('.st-box canvas'),
      _kArt: q('.kart'), _kScene: q('.kv'), _kWin: q('.kwin'), _kBtn: q('.kbtn'), _kRead: q('.kread'), _kPanel: q('.kpanel'), _kFly: q('.kfly'), _kRing: q('.kring'), _kCur: q('.kcur'), _kGraph: q('.kgraph') });
    this._items = Array.from(this.root.querySelectorAll('.cf-item'));
    GHOST[LANG].forEach(() => { const m = document.createElement('i'); m.className = 'kmark'; this._kWin.appendChild(m); });
    this._items.forEach(() => this._dots.appendChild(document.createElement('i')));
    // the way to the product, as a button on the card. The card is a link itself, so the button lies next to it.
    this._items.forEach(it => {
      const card = it.querySelector('a.cf-card'), go = it.querySelector('.cf-go');
      if (!card || !go) return;
      const a = document.createElement('a');
      a.className = 'cf-cta'; a.href = card.href; a.textContent = go.textContent;
      it.appendChild(a); it.classList.add('has-cta');
    });
    // the words inside the story cards: for the eyes only, screen readers get them from the row below
    this._says = this._items.map((it, i) => {
      const name = it.querySelector('.cf-name');
      if (!STORY[i] || !name) return null;
      const el = (tag, cls, parent) => { const n = document.createElement(tag); if (cls) n.className = cls; parent.appendChild(n); return n; };
      const box = el('span', 'st-say', name.parentElement), steps = el('span', 'st-steps', box), line = el('span', 'st-line', box);
      box.setAttribute('aria-hidden', 'true');
      STEPS[i].forEach(() => el('i', '', el('span', '', steps)));
      return { steps, line };
    });
    this.root.classList.add('is-ready');
    this.pictures();
    new MutationObserver(() => this.pictures()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    // Click on a card with a story plays it (the link stands below; with a modifier key the click still opens it).
    // The others: from the side the click brings the card to the middle, in the middle it follows its link.
    this._items.forEach((it, i) => it.addEventListener('click', e => {
      if (!this.state.live || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.target.closest('.cf-cta')) return;
      const swiped = Date.now() - (this._swiped || 0) < 500;
      if (!swiped && !STORY[i] && i === this.sel()) return;
      e.preventDefault();
      if (swiped) return;
      if (STORY[i]) this.play(i); else this.go(i);
    }));
    this._prev.addEventListener('click', () => this.go(this.sel() - 1));
    this._next.addEventListener('click', () => this.go(this.sel() + 1));
    // byphil's deck asks the coverflow first before it changes the screen
    window.byphilCoverflow = { move: dir => { const n = this.sel() + dir; if (!this.state.live || n < 0 || n >= N) return false; this.go(n); return true; } };
    window.addEventListener('hashchange', () => requestAnimationFrame(() => this._size()));
    this.start();
    this.render();
  }
}
const root = document.getElementById('toolsGallery');
if (root) new Story(root.closest('.screen')).init();
})();
