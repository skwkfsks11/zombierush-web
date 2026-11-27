/* =========================================================
   배경음악 (Web Audio 코드 합성 칩튠, 파일 없음)
   BGM.play("city" | "boss"), BGM.stop(), BGM.setLevel(0|1|2)
   level 0 조용(웨이브 시작) / 1 기본 / 2 긴장(정예·보스 예고)
   ========================================================= */
const BGM = (() => {
  const N = n => 440 * Math.pow(2, (n - 69) / 12);
  const NOTE = { C: 0, Db: 1, D: 2, Eb: 3, E: 4, F: 5, Gb: 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11 };
  // 화음 이름 → 근음(옥타브 2)과 구성음
  function chord(name, tr = 0) {
    const m = name.match(/^([A-G]b?)(m?)$/); let root = 36 + NOTE[m[1]] + tr; if (root > 47) root -= 12;
    return { root, tones: m[2] ? [0, 3, 7, 12] : [0, 4, 7, 12] };
  }

  /* ---------- 곡 데이터 ----------
     lead: 8분음표 칸, 숫자=MIDI 음, "-"=이어서, "."=쉼
     bass: 칸마다 r=근음, R=근음+옥타브, 5=5도, .=쉼
     drum: 16분음표 칸, k=킥 s=스네어 h=하이햇 o=열린햇 c=크래시 */
  const SONGS = {
    city: {   // 챕터 1 도시: D단조, 140 BPM, 16마디
      bpm: 140,
      chords: "Dm Bb C A Dm Bb C A Gm Dm Bb A Gm Dm Bb A",
      lead: [
        "74 - 72 74 77 - 76 74", "70 - - 72 74 - 72 70", "72 - 67 - 72 74 76 -", "73 - - - 69 - 73 76",
        "74 - 72 74 81 - 79 77", "77 - 74 - 70 - 74 77", "76 - 72 - 79 - 76 72", "73 - 76 - 81 - - -",
        "67 - 70 - . 74 - 72", "69 - - 65 . 69 74 -", "70 - 74 - 77 - 74 70", "69 - 73 - 76 - 73 .",
        "79 - 77 - 74 - 70 -", "77 - 74 - 69 - 65 -", "70 72 74 77 - 74 - 70", "73 - 76 - 79 - 76 73",
      ],
      leadRes: 2, leadWave: "p25", leadVol: .085, echo: 3,
      bass: "r R r R r R r R", bassRes: 2, bassVol: .26,
      arpVol: .028,
      drums: { a: "k.h.s.h.k.k.s.h.", f: "k.h.s.h.k.s.ssss" },
      drumBars: "aaafaaafaaafaaaf",
    },
    boss: {   // 보스전: E단조(화성단음계), 160 BPM, 16마디
      bpm: 160,
      chords: "Em Em C B Em Em F B Am Am Em Em C D B B",
      lead: [
        "76 - 79 - 78 - 76 75", "76 - - - 71 72 71 -", "72 - 76 - 79 - 76 72", "71 - 75 - 78 - 75 71",
        "88 - 87 - 84 - 83 -", "84 - 83 - 79 - 76 -", "77 - 81 - 84 - 81 77", "75 - 78 - 83 - - -",
        "81 - - 79 76 - 72 -", "74 - 76 - 72 - 69 -", "76 - - - 79 - 83 -", "81 - 79 - 76 - 74 -",
        "76 - 79 - 84 - 83 81", "78 - 81 - 86 - 84 81", "83 - - 81 - 78 - 75", "71 - 75 - 78 - 81 -",
      ],
      leadRes: 2, leadWave: "p25", leadVol: .08, echo: 3,
      bass: "r r R r r r R r r r R r r R r R", bassRes: 1, bassVol: .24, bassGrit: .035,
      arpVol: .022,
      drums: { a: "k.hsk.hsk.hsk.hs", f: "k.hsk.hsk.ssssss" },
      drumBars: "aaafaaafaaafaaaf",
    },
    lobby: {   // 로비: F장조, 118 BPM. 같은 짧은 후렴을 되풀이해서 귀에 남게
      bpm: 118,
      chords: "F C Dm Bb F C Dm C Bb F Gm C Bb C F F",
      lead: [
        "77 - 77 79 81 - 77 -", "79 - 76 - 72 - 76 79", "81 - 81 84 81 - 77 -", "79 - 77 - 74 - - -",
        "77 - 77 79 81 - 77 -", "79 - 76 - 72 - 76 79", "81 - 84 - 86 - 84 81", "79 - 76 - 79 - 84 -",
        "74 - 77 - 82 - 81 79", "81 - 77 - 72 - 77 -", "79 - 82 - 86 - 84 82", "84 - - - 79 - 76 -",
        "82 - 81 82 84 - 82 -", "84 - 79 - 76 - 79 84", "89 - 84 - 81 - 77 -", "77 - 72 - 69 - . .",
      ],
      leadRes: 2, leadWave: "p25", leadVol: .08, echo: 2,
      bass: "r . R r . R r R", bassRes: 2, bassVol: .24, arpVol: .022,
      drums: { a: "k.h.s.hkk.h.s.h.", f: "k.h.s.hkk.s.s.ss" }, drumBars: "aaafaaafaaafaaaf",
    },
    subway: {   // 챕터 2 지하철: A단조, 132 BPM. 어둡고 텅 빈 터널, 긴 울림, 덜컹덜컹 기차 박자
      bpm: 132,
      chords: "Am Am F E Am Am Dm E F G Am Am Dm E Am E",
      lead: [
        "69 - - 72 - 71 69 -", "64 - - - . 64 65 67", "69 - 72 - 77 - 76 72", "71 - - 68 - - 64 -",
        "69 - - 72 - 76 - 74", "72 - 71 - 69 - 64 -", "65 - 69 - 74 - 72 69", "68 - 71 - 76 - - -",
        "77 - 76 - 72 - 69 -", "74 - 71 - 67 - 71 74", "76 - - 72 - 69 - 72", "76 - 81 - - - 76 -",
        "74 - 72 - 69 - 65 -", "68 - 71 - 74 - 71 68", "69 - - - 64 - 69 72", "71 - - - 68 - 64 -",
      ],
      leadRes: 2, leadWave: "p50", leadVol: .075, echo: 4, echoVol: .45,
      bass: "r . r R r . r R", bassRes: 2, bassVol: .27, arpVol: .022,
      drums: { a: "k.hhs.hhk.hhs.hh", f: "k.hhs.hhk.hhssss" }, drumBars: "aaafaaafaaafaaaf",
    },
    campus: {   // 챕터 3 대학가: G장조, 152 BPM. 밝고 빠른 펑크 느낌, 도망치면서도 신나는
      bpm: 152,
      chords: "G D Em C G D C D Em C G D Em C D D",
      lead: [
        "79 - 78 79 81 - 79 -", "78 - 74 - 76 78 - 74", "76 - 79 - 83 - 81 79", "76 - - - 72 74 76 -",
        "79 - 81 - 83 - 86 -", "86 - 83 - 81 - 78 -", "79 - 76 - 72 - 76 79", "78 - - - 74 - - -",
        "71 - 74 - 76 - 74 71", "72 - 76 - 79 - 76 72", "74 - 79 - 83 - 79 74", "78 - 81 - 86 - 81 78",
        "83 - 81 - 79 - 76 -", "84 - 83 - 79 - 76 -", "78 79 81 - 78 - 74 -", "78 - 81 - 86 - - -",
      ],
      leadRes: 2, leadWave: "p125", leadVol: .085, echo: 2,
      bass: "r R 5 R r R 5 R", bassRes: 2, bassVol: .25, arpVol: .03,
      drums: { a: "k.h.s.hkk.h.s.hh", f: "k.h.s.hkk.s.ssss" }, drumBars: "aaafaaafaaafaaaf",
    },
    market: {   // 챕터 4 수산시장: E단조 5음계, 128 BPM 셔플. 왁자지껄 흥정하는 장터 가락
      bpm: 128, swing: .33,
      chords: "Em Em Am Am D D Em B Em Am D G C Am B B",
      lead: [
        "76 - 79 76 74 - 71 -", "74 76 - 79 76 - - -", "81 - 79 81 84 - 81 79", "76 - - - 79 - 76 74",
        "74 - 78 - 81 - 78 74", "76 - 74 - 71 - 69 -", "71 - 74 - 76 - 79 -", "78 - - - 75 - 71 -",
        "88 - 86 - 83 - 79 -", "81 - 84 - 81 - 76 -", "78 - 81 - 86 - 81 78", "79 - 83 - 86 - - -",
        "84 - 83 - 79 - 76 -", "81 - 79 - 76 - 72 -", "75 - 78 - 83 - 81 78", "75 - - - 71 - - -",
      ],
      leadRes: 2, leadWave: "p25", leadVol: .08, echo: 3,
      bass: "r . R r . R r R", bassRes: 2, bassVol: .26, arpVol: .026,
      drums: { a: "k.o.s.h.k.ohs.h.", f: "k.o.s.h.k.s.ss.s" }, drumBars: "aaafaaafaaafaaaf",
    },
    rooftop: {  // 챕터 5 방송국 옥상: C단조, 146 BPM. 마지막 무대, 영웅적이고 웅장하게
      bpm: 146, double: -12,
      chords: "Cm Ab Eb Bb Cm Ab Bb G Fm Cm Ab G Fm Ab G G",
      lead: [
        "72 - - 75 - 79 - 84", "80 - - - 79 - 75 -", "79 - 75 - 70 - 75 79", "77 - - - 74 - 70 -",
        "72 - 75 - 79 - 84 -", "84 - 82 - 80 - 77 -", "82 - 79 - 77 - 74 -", "79 - 83 - 86 - - -",
        "77 - 80 - 84 - 80 77", "79 - 84 - 87 - 84 79", "80 - 84 - 87 - 84 80", "83 - - - 79 - 74 -",
        "84 - 82 - 80 - 77 -", "80 - 82 - 84 - 87 -", "86 - - - 83 - 79 -", "74 - 77 - 79 - 83 -",
      ],
      leadRes: 2, leadWave: "p25", leadVol: .08, echo: 3,
      bass: "r r R r r r R R", bassRes: 2, bassVol: .25, bassGrit: .03, arpVol: .026,
      drums: { a: "k.hsk.h.kkhsk.hc", f: "kkhsk.hskks.ssss" }, drumBars: "aaafaaafaaafaaaf", crashEvery: 4,
    },
  };

  // 곡을 16분음표 칸 이벤트 목록으로 바꿔 둠
  function compile(s) {
    const tr = s.transpose || 0, chords = s.chords.split(" ").map(c => chord(c, tr)), bars = chords.length, steps = bars * 16;
    const ev = Array.from({ length: steps }, () => []);
    // 멜로디
    const tok = s.lead.join(" ").split(/\s+/);
    tok.forEach((t, i) => {
      if (t === "-" || t === ".") return;
      let len = 1; while (tok[i + len] === "-") len++;
      ev[i * s.leadRes].push({ k: "lead", n: +t + tr, len: len * s.leadRes });
    });
    // 베이스
    const bp = s.bass.split(" ");
    for (let b = 0; b < bars; b++) bp.forEach((t, j) => {
      if (t === ".") return;
      const r = chords[b].root, n = t === "r" ? r : t === "R" ? r + 12 : r + 7;
      ev[b * 16 + j * s.bassRes].push({ k: "bass", n, len: s.bassRes });
    });
    // 아르페지오(16분, 화음 구성음 돌기)
    for (let b = 0; b < bars; b++) for (let j = 0; j < 16; j++) {
      const c = chords[b]; ev[b * 16 + j].push({ k: "arp", n: c.root + 36 + c.tones[j % 4], len: 1 });
    }
    // 드럼
    [...s.drumBars].forEach((p, b) => [...s.drums[p]].forEach((d, j) => { if (d !== ".") ev[b * 16 + j].push({ k: "drum", d }); }));
    for (let b = 0; b < bars; b += s.crashEvery || 8) ev[b * 16].push({ k: "drum", d: "c" });
    return { ...s, steps, ev, stepDur: 60 / s.bpm / 4 };
  }
  const C = {}; for (const id in SONGS) C[id] = compile(SONGS[id]);

  /* ---------- 소리 ---------- */
  const waveCache = new WeakMap();
  function pulseWave(ac, duty) {
    let m = waveCache.get(ac); if (!m) waveCache.set(ac, m = {});
    if (m[duty]) return m[duty];
    const n = 40, re = new Float32Array(n), im = new Float32Array(n);
    for (let k = 1; k < n; k++) re[k] = 2 / (k * Math.PI) * Math.sin(k * Math.PI * duty);
    return (m[duty] = ac.createPeriodicWave(re, im));
  }
  function noiseBuf(ac) {
    let m = waveCache.get(ac); if (!m) waveCache.set(ac, m = {});
    if (m.noise) return m.noise;
    const b = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = b.getChannelData(0); let v = 0;
    for (let i = 0; i < d.length; i++) { if (i % 2 === 0) v = Math.random() * 2 - 1; d[i] = v; }
    return (m.noise = b);
  }
  function osc(ac, dest, wave, f, t, dur, vol, { a = .005, sus = .7, rel = .04 } = {}) {
    const o = ac.createOscillator(), g = ac.createGain();
    if (wave[0] === "p") o.setPeriodicWave(pulseWave(ac, wave === "p125" ? .125 : wave === "p25" ? .25 : .5));
    else o.type = wave;
    o.frequency.setValueAtTime(f, t);
    const end = t + Math.max(dur - rel, a + .01);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + a);
    g.gain.linearRampToValueAtTime(vol * sus, Math.min(end, t + a + .08));
    g.gain.setValueAtTime(vol * sus, end); g.gain.linearRampToValueAtTime(0, end + rel);
    o.connect(g).connect(dest); o.start(t); o.stop(end + rel + .02);
    return o;
  }
  function hit(ac, dest, t, dur, vol, ftype, freq, freq2) {
    const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf(ac); fl.type = ftype; fl.frequency.setValueAtTime(freq, t);
    if (freq2) fl.frequency.exponentialRampToValueAtTime(freq2, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    s.connect(fl).connect(g).connect(dest); s.start(t, Math.random() * .5); s.stop(t + dur + .02);
  }
  function drum(ac, dest, d, t, lv) {
    if (d === "k") {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = "triangle"; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(40, t + .12);
      g.gain.setValueAtTime(.5, t); g.gain.exponentialRampToValueAtTime(.001, t + .16);
      o.connect(g).connect(dest); o.start(t); o.stop(t + .18);
    } else if (d === "s") { if (lv > 0) { hit(ac, dest, t, .13, .2, "bandpass", 2200, 900); } }
    else if (d === "h") hit(ac, dest, t, .03, lv ? .07 : .04, "highpass", 7000);
    else if (d === "o") hit(ac, dest, t, .14, .06, "highpass", 6000);
    else if (d === "c") { if (lv > 0) hit(ac, dest, t, .9, .1, "highpass", 5000, 2500); }
  }
  // 한 칸 연주
  function playStep(ac, dest, song, i, t, lv) {
    const sd = song.stepDur;
    if (song.swing && i % 4 === 2) t += song.swing * sd;   // 셔플: 8분음표 뒷박을 늦춤
    for (const e of song.ev[i]) {
      if (e.k === "lead") {
        osc(ac, dest, song.leadWave, N(e.n), t, e.len * sd, song.leadVol);
        if (lv > 0 && song.echo) osc(ac, dest, song.leadWave, N(e.n), t + song.echo * sd, Math.min(e.len, 2) * sd, song.leadVol * (song.echoVol || .3));
        if (song.double && lv > 0) osc(ac, dest, "p50", N(e.n + song.double), t, e.len * sd, song.leadVol * .5);
      } else if (e.k === "bass") {
        osc(ac, dest, "triangle", N(e.n), t, e.len * sd * .9, song.bassVol, { sus: .85, rel: .02 });
        if (song.bassGrit && lv > 0) osc(ac, dest, "p125", N(e.n + 12), t, e.len * sd * .6, song.bassGrit, { sus: .5, rel: .02 });
      } else if (e.k === "arp") { if (lv > 0) osc(ac, dest, "p125", N(e.n), t, sd * .8, song.arpVol * (lv > 1 ? 1.5 : 1), { sus: .4, rel: .02 }); }
      else if (e.k === "drum") drum(ac, dest, e.d, t, lv);
    }
    if (lv > 1 && i % 2 === 1) drum(ac, dest, "h", t, lv);   // 긴장: 16분 하이햇 추가
  }

  /* ---------- 재생기 ---------- */
  let ac = null, outNode = null, bus = null, timer = null, cur = null, step = 0, nextT = 0, level = 1, vol = 0.5;
  function tick() {
    if (!cur || ac.state !== "running") return;
    if (nextT < ac.currentTime) nextT = ac.currentTime + .05;   // 탭이 쉬었다 돌아오면 다시 맞춤
    while (nextT < ac.currentTime + .15) {
      playStep(ac, bus, cur, step, nextT, level);
      nextT += cur.stepDur; step = (step + 1) % cur.steps;
    }
  }
  function play(id, ctx, out) {
    if (!C[id]) return;
    if (!ac) {
      ac = ctx || new (window.AudioContext || window.webkitAudioContext)();
      outNode = out || ac.destination; bus = ac.createGain(); bus.connect(outNode);
    }
    if (ac.state !== "running") ac.resume().catch(() => {});
    if (cur === C[id]) return;
    cur = C[id]; step = 0; nextT = ac.currentTime + .08;
    bus.gain.cancelScheduledValues(ac.currentTime); bus.gain.setValueAtTime(0, ac.currentTime);
    bus.gain.linearRampToValueAtTime(vol, ac.currentTime + .4);
    if (!timer) timer = setInterval(tick, 25);
  }
  function stop(fade = .5) {
    if (!ac || !cur) return;
    const t = ac.currentTime; bus.gain.cancelScheduledValues(t); bus.gain.setValueAtTime(bus.gain.value, t);
    bus.gain.linearRampToValueAtTime(0, t + fade);
    cur = null; clearInterval(timer); timer = null;
    // 이미 예약된 음은 페이드로 사라짐. 새 곡을 위해 버스를 새로 만듦
    const old = bus; bus = ac.createGain(); bus.connect(outNode);
    setTimeout(() => old.disconnect(), fade * 1000 + 300);
  }
  // 파일로 렌더 (확인용): 초 단위 길이, Float32Array 반환
  async function render(id, sec, lv = 1, sr = 22050) {
    const song = C[id], oc = new OfflineAudioContext(1, Math.ceil(sec * sr), sr), g = oc.createGain();
    g.gain.value = vol; g.connect(oc.destination);
    for (let i = 0, t = 0; t < sec; i++, t += song.stepDur) playStep(oc, g, song, i % song.steps, t, lv);
    return (await oc.startRendering()).getChannelData(0);
  }
  // 게임 연결: 0.25초마다 게임 상태를 보고 곡과 긴장도를 고름 (게임 코드 수정 최소화)
  function attachGame() {
    const SONG_BY_CH = { 2: "subway", 3: "campus", 4: "market", 5: "rooftop" };
    vol = 0.3;
    setInterval(() => {
      try {
        const s = typeof state !== "undefined" ? state : null;
        const inGame = s && (s.running || s.paused);
        const vis = id => { const e = document.getElementById(id); return e && !e.hidden; };
        const inLobby = !inGame && (vis("startScreen") || vis("readyScreen"));
        if (!sfx.on || (!inGame && !inLobby)) { if (cur) stop(1.2); return; }
        if (inLobby) {
          const ctx = sfx.ctx && sfx.ctx(); if (!ctx) return;   // 첫 터치 전엔 기다림
          if (cur !== C_.lobby) { if (cur) stop(.4); play("lobby", ctx); }
          level = 1; return;
        }
        const C = typeof chapterOf === "function" ? chapterOf(s.stage) : null;
        const id = s.bossWave ? "boss" : SONG_BY_CH[C && C.ch] || "city";
        const ctx = sfx.ctx && sfx.ctx(); if (!ctx) return;
        if (!cur || cur !== C_[id]) { if (cur) stop(.4); play(id, ctx); }
        const calm = s.toSpawn === 0 && s.zombies.length === 0;
        level = s.warnT > 0 || (s.bossWave && !calm) ? 2 : calm ? 0 : 1;
      } catch (e) {}
    }, 250);
  }
  const C_ = C;
  return {
    play, stop, render, attachGame,
    setLevel(l) { level = l; }, get level() { return level; },
    setVolume(v) { vol = v; if (bus && cur) bus.gain.setTargetAtTime(v, ac.currentTime, .1); },
    loopSeconds: id => C[id].steps * C[id].stepDur,
    get playing() { return cur ? Object.keys(C).find(k => C[k] === cur) : null; },
    songs: Object.keys(SONGS),
  };
})();
if (typeof module !== "undefined") module.exports = BGM;
