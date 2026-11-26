/* 聲音模擬：Web Audio 合成器 */
(function () {
  let ctx = null;
  let noiseBuf = null;
  let waveTimer = null;
  const state = { category: 'all' };

  function categoryInfo(id) {
    return App.data.soundCategories.find(c => c.id === id) || App.data.soundCategories[0];
  }

  function visibleSounds() {
    return App.data.sounds.filter(s => state.category === 'all' || s.species === state.category);
  }

  function audio() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) { App.toast('此瀏覽器不支援 Web Audio'); return null; }
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function noise(c) {
    if (!noiseBuf) {
      noiseBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const src = c.createBufferSource();
    src.buffer = noiseBuf; src.loop = true;
    return src;
  }

  function tone(c, opt) {
    const t = opt.start;
    const osc = c.createOscillator();
    osc.type = opt.type || 'sine';
    osc.frequency.setValueAtTime(Math.max(30, opt.freq), t);
    if (opt.end) osc.frequency.exponentialRampToValueAtTime(Math.max(30, opt.end), t + opt.dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.001, opt.gain), t + (opt.attack || 0.02));
    g.gain.exponentialRampToValueAtTime(0.0001, t + opt.dur);
    let node = osc;
    if (opt.filter) {
      const f = c.createBiquadFilter();
      f.type = opt.filter; f.frequency.value = opt.filterFreq || 800;
      osc.connect(f); node = f;
    }
    node.connect(g); g.connect(c.destination);
    if (opt.vibrato) {
      const lfo = c.createOscillator(); lfo.frequency.value = opt.vibrato;
      const amt = c.createGain(); amt.gain.value = opt.vibratoDepth || 20;
      lfo.connect(amt); amt.connect(osc.frequency);
      lfo.start(t); lfo.stop(t + opt.dur + 0.05);
    }
    osc.start(t); osc.stop(t + opt.dur + 0.05);
  }

  function noiseBurst(c, opt) {
    const n = noise(c);
    const f = c.createBiquadFilter();
    f.type = opt.filter || 'bandpass'; f.frequency.value = opt.freq || 1000; f.Q.value = opt.q || 1;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, opt.start);
    g.gain.exponentialRampToValueAtTime(Math.max(0.001, opt.gain), opt.start + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, opt.start + opt.dur);
    n.connect(f); f.connect(g); g.connect(c.destination);
    n.start(opt.start); n.stop(opt.start + opt.dur + 0.05);
  }

  function play(id, options) {
    const c = audio();
    if (!c) return;
    const st = App.store.state.settings;
    const p = (options && options.pitch) || st.pitch || 1;
    const v = (options && options.volume != null) ? options.volume : st.volume;
    const now = c.currentTime + 0.03;
    const sound = App.data.sounds.find(s => s.id === id) || App.data.sounds[0];

    switch (sound.type) {
      case 'bark': {
        const count = id === 'excited' ? 4 : 2;
        for (let i = 0; i < count; i++) {
          const t = now + i * (id === 'excited' ? 0.24 : 0.34);
          tone(c, { start: t, dur: 0.17, freq: 480 * p, end: 180 * p, type: 'sawtooth', gain: 0.28 * v, filter: 'lowpass', filterFreq: 2400 });
          noiseBurst(c, { start: t, dur: 0.09, freq: 1400 * p, gain: 0.11 * v });
        }
        break;
      }
      case 'meow':
        tone(c, { start: now, dur: 0.72, freq: 560 * p, end: 880 * p, type: 'triangle', gain: 0.24 * v, vibrato: 6, vibratoDepth: 22 * p });
        tone(c, { start: now + 0.42, dur: 0.38, freq: 880 * p, end: 380 * p, type: 'sine', gain: 0.18 * v, vibrato: 6, vibratoDepth: 16 * p });
        break;
      case 'purr': {
        const n = noise(c);
        const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420 * p;
        const g = c.createGain(); g.gain.value = 0.1 * v;
        n.connect(f); f.connect(g); g.connect(c.destination);
        const lfo = c.createOscillator(); lfo.type = 'sine'; lfo.frequency.value = 26;
        const amt = c.createGain(); amt.gain.value = 0.09 * v;
        lfo.connect(amt); amt.connect(g.gain);
        tone(c, { start: now, dur: 1.6, freq: 85 * p, type: 'sine', gain: 0.08 * v });
        n.start(now); n.stop(now + 1.65); lfo.start(now); lfo.stop(now + 1.65);
        break;
      }
      case 'whine':
        tone(c, { start: now, dur: 0.85, freq: 920 * p, end: 520 * p, type: 'sine', gain: 0.2 * v, vibrato: 9, vibratoDepth: 28 * p });
        break;
      case 'growl':
        tone(c, { start: now, dur: 0.85, freq: 125 * p, end: 95 * p, type: 'sawtooth', gain: 0.3 * v, filter: 'lowpass', filterFreq: 520 * p, vibrato: 22, vibratoDepth: 12 });
        noiseBurst(c, { start: now, dur: 0.8, freq: 260 * p, filter: 'lowpass', gain: 0.14 * v, q: 0.7 });
        break;
      case 'howl':
        tone(c, { start: now, dur: 1.5, freq: 360 * p, end: 620 * p, type: 'sine', gain: 0.22 * v, vibrato: 5, vibratoDepth: 25 * p });
        tone(c, { start: now + 0.7, dur: 0.9, freq: 620 * p, end: 280 * p, type: 'triangle', gain: 0.13 * v, vibrato: 5, vibratoDepth: 18 });
        break;
      case 'bird': {
        // 小鳥啾啾：輕快短促的上揚啾啾（每個音節都是快速滑上去的高音）
        const notes = [0, 0.15, 0.3, 0.52, 0.67];
        notes.forEach((t, i) => {
          tone(c, { start: now + t, dur: 0.09, freq: (2050 + i * 130) * p, end: (2950 + i * 150) * p, type: 'sine', gain: 0.15 * v });
          tone(c, { start: now + t + 0.02, dur: 0.06, freq: (3400 + i * 110) * p, type: 'sine', gain: 0.06 * v });
        });
        break;
      }
      case 'parrot': {
        // 鸚鵡尖叫：刺耳沙啞的高音尖叫，三聲連叫帶粗糙感
        for (let i = 0; i < 3; i++) {
          const t = now + i * 0.32;
          tone(c, { start: t, dur: 0.26, freq: 1950 * p, end: 1050 * p, type: 'sawtooth', gain: 0.22 * v, filter: 'bandpass', filterFreq: 2300 * p, vibrato: 42, vibratoDepth: 85 * p });
          tone(c, { start: t + 0.03, dur: 0.2, freq: 2900 * p, end: 2100 * p, type: 'square', gain: 0.1 * v, filter: 'highpass', filterFreq: 1800 * p });
          noiseBurst(c, { start: t, dur: 0.24, freq: 2600 * p, filter: 'bandpass', gain: 0.13 * v, q: 0.8 });
        }
        break;
      }
      case 'bunny':
        tone(c, { start: now, dur: 0.7, freq: 150 * p, type: 'sine', gain: 0.05 * v });
        for (let i = 0; i < 14; i++) {
          noiseBurst(c, { start: now + i * 0.05, dur: 0.025, freq: 1100 * p, filter: 'bandpass', gain: 0.09 * v, q: 3 });
        }
        break;
      case 'squeak':
        for (let i = 0; i < 4; i++) {
          tone(c, { start: now + i * 0.19, dur: 0.11, freq: 1400 * p, end: 2200 * p, type: 'sine', gain: 0.15 * v });
          tone(c, { start: now + i * 0.19 + 0.08, dur: 0.08, freq: 2100 * p, end: 1500 * p, type: 'triangle', gain: 0.09 * v });
        }
        break;
    }
    animateWave(sound.type);
  }

  function drawWave(active, phase) {
    const canvas = document.getElementById('wave-canvas');
    if (!canvas) return;
    const c = canvas.getContext('2d');
    const w = canvas.width = canvas.clientWidth * 2;
    const h = canvas.height = canvas.clientHeight * 2;
    c.clearRect(0, 0, w, h);
    c.fillStyle = '#1d1a19'; c.fillRect(0, 0, w, h);
    const bars = 64;
    const bw = w / bars;
    c.fillStyle = active ? '#ff8a5c' : '#4f4540';
    for (let i = 0; i < bars; i++) {
      const seed = Math.abs(Math.sin(i * 1.73 + (active ? phase : 0)) * Math.cos(i * 0.41));
      const shape = active ? 0.3 + seed * 0.7 : 0.08 + seed * 0.2;
      const bh = h * shape * 0.9;
      c.fillRect(i * bw + 2, (h - bh) / 2, bw - 4, bh);
    }
  }

  function animateWave(type) {
    let phase = 0;
    clearInterval(waveTimer);
    waveTimer = setInterval(() => { phase += 0.4; drawWave(true, phase); }, 55);
    setTimeout(() => { clearInterval(waveTimer); drawWave(false, 0); }, 1700);
  }

  function render(root) {
    const settings = App.store.state.settings;
    const favorites = settings.favoriteSounds || [];
    const sounds = visibleSounds();
    root.innerHTML =
      '<div class="page-head"><div><div class="eyebrow">Sound Simulator</div><h1>聲音模擬</h1>' +
      '<div class="subtitle">用合成音調模仿叫聲，試試看 ' + App.esc(App.store.activePet.name) + ' 的反應。</div></div></div>' +
      '<div class="card">' +
        '<div class="card-head"><h2>選擇叫聲</h2><span class="grow"></span>' +
          '<span class="tag">' + sounds.length + ' 種</span>' +
          '<button class="btn ghost sm" id="play-all">▶ 試聽此分類</button></div>' +
        '<div class="chip-row" style="margin-bottom:14px">' + App.data.soundCategories.map(c => {
          const count = c.id === 'all' ? App.data.sounds.length : App.data.sounds.filter(s => s.species === c.id).length;
          return '<button class="chip ' + (state.category === c.id ? 'active' : '') + '" data-category="' + c.id + '">' +
            c.emoji + ' ' + c.label + ' <span style="opacity:.65">' + count + '</span></button>';
        }).join('') + '</div>' +
        (sounds.length ?
          '<div class="grid cols-4">' + sounds.map(s => {
            const cat = categoryInfo(s.species);
            return '<div class="card sound-card" style="box-shadow:none;background:var(--surface-2)">' +
              '<span class="big-emoji">' + s.emoji + '</span>' +
              '<div class="strong small">' + s.name + '</div>' +
              '<div class="tiny muted">' + s.desc + '</div>' +
              '<div class="tiny" style="margin-top:5px"><span class="tag">' + cat.emoji + ' ' + cat.label + '</span></div>' +
              '<button class="btn primary sm" data-play="' + s.id + '">▶ 播放</button>' +
              '<button class="btn ghost sm" data-fav="' + s.id + '">' + (favorites.includes(s.id) ? '★ 已收藏' : '☆ 收藏') + '</button>' +
            '</div>';
          }).join('') + '</div>' :
          '<div class="empty"><span class="big">🔊</span>這個分類還沒有叫聲。</div>') +
      '</div>' +
      '<div class="grid cols-2" style="margin-top:16px">' +
        '<div class="card">' +
          '<div class="card-head"><h2>聲音調整</h2></div>' +
          '<div class="slider-row"><label>音調</label><input class="range" id="pitch" type="range" min="0.5" max="1.8" step="0.05" value="' + settings.pitch + '"><output id="pitch-out">' + Number(settings.pitch).toFixed(2) + 'x</output></div>' +
          '<div class="slider-row"><label>音量</label><input class="range" id="volume" type="range" min="0" max="1" step="0.05" value="' + settings.volume + '"><output id="volume-out">' + Math.round(settings.volume * 100) + '%</output></div>' +
          '<div class="tiny muted">調整後再播放就會套用新設定。避免長時間近距離對著毛孩播放。</div>' +
        '</div>' +
        '<div class="card">' +
          '<div class="card-head"><h2>波形</h2><span class="grow"></span><span class="tag teal">即時</span></div>' +
          '<canvas id="wave-canvas" class="wave"></canvas>' +
          '<div class="tiny muted" style="margin-top:8px">顯示最近一次播放的聲音能量。</div>' +
        '</div>' +
      '</div>';

    root.querySelectorAll('[data-category]').forEach(b => b.onclick = () => { state.category = b.dataset.category; App.render(); });
    root.querySelectorAll('[data-play]').forEach(b => b.onclick = () => play(b.dataset.play));
    root.querySelectorAll('[data-fav]').forEach(b => b.onclick = () => {
      const id = b.dataset.fav;
      const favs = App.store.state.settings.favoriteSounds || [];
      const i = favs.indexOf(id);
      if (i >= 0) favs.splice(i, 1); else favs.push(id);
      App.store.state.settings.favoriteSounds = favs; App.store.save(); App.render();
    });
    const pitch = document.getElementById('pitch');
    const volume = document.getElementById('volume');
    pitch.oninput = () => {
      document.getElementById('pitch-out').textContent = Number(pitch.value).toFixed(2) + 'x';
      App.store.state.settings.pitch = Number(pitch.value); App.store.save();
    };
    volume.oninput = () => {
      document.getElementById('volume-out').textContent = Math.round(volume.value * 100) + '%';
      App.store.state.settings.volume = Number(volume.value); App.store.save();
    };
    document.getElementById('play-all').onclick = () => {
      const list = visibleSounds();
      if (!list.length) return;
      list.forEach((s, i) => setTimeout(() => play(s.id), i * 900));
      App.toast('依序播放 ' + list.length + ' 種叫聲（' + categoryInfo(state.category).label + '）…');
    };
    drawWave(false, 0);
  }

  App.soundEngine = { play };
  App.registerFeature('sound', { title: '聲音模擬', emoji: '🔊', render });
})();
