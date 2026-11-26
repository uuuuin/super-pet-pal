/* 語音翻譯：主人 ↔ 寵物 */
(function () {
  const state = { mode: 'human', result: null, transcript: '', expression: 'excited' };
  let recognition = null;

  App.speak = function (text, opts) {
    if (!('speechSynthesis' in window)) { App.toast('此瀏覽器不支援語音合成'); return; }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = (opts && opts.lang) || 'zh-TW';
    u.pitch = opts && opts.pitch ? opts.pitch : 1.6;
    u.rate = opts && opts.rate ? opts.rate : 1.1;
    window.speechSynthesis.speak(u);
  };

  function translate(text) {
    const found = App.data.voiceRules.find(rule => rule.keys.some(k => text.includes(k)));
    return found || { thought: '嗯？你剛剛叫我嗎？我耳朵豎起來了，可是還沒聽懂意思～', emotion: '好奇', face: '👂', sound: 'bark', color: 'blue' };
  }

  function analyze(text) {
    const r = translate(text);
    state.transcript = text;
    state.result = { mode: 'human', text, thought: r.thought, emotion: r.emotion, face: r.face, sound: r.sound, color: r.color };
    App.store.addVoice({ mode: '主人 → 寵物', text, thought: r.thought, emotion: r.emotion });
    App.render();
  }

  function startListening() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      App.toast('瀏覽器不支援語音辨識，請用下方文字輸入');
      const input = document.getElementById('voice-text');
      if (input) input.focus();
      return;
    }
    recognition = new SR();
    recognition.lang = 'zh-TW';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    const btn = document.getElementById('mic-btn');
    const status = document.getElementById('mic-status');
    btn.classList.add('listening');
    btn.textContent = '🎙️';
    status.textContent = '正在聆聽…請對著麥克風說話';
    recognition.onresult = (e) => {
      const text = e.results[0][0].transcript.trim();
      if (text) analyze(text); else App.toast('沒聽清楚，再試一次');
    };
    recognition.onerror = (e) => {
      App.toast(e.error === 'not-allowed' ? '請允許麥克風權限' : '語音辨識失敗，請改用文字輸入');
      resetMic();
    };
    recognition.onend = () => { resetMic(); };
    try { recognition.start(); } catch (e) { App.toast('無法啟動麥克風'); resetMic(); }
  }

  function resetMic() {
    const btn = document.getElementById('mic-btn');
    const status = document.getElementById('mic-status');
    if (btn) { btn.classList.remove('listening'); btn.textContent = '🎤'; }
    if (status) status.textContent = '點一下麥克風開始說話';
  }

  function humanPanel() {
    const history = App.store.state.voiceHistory.filter(v => v.mode === '主人 → 寵物').slice(0, 5);
    return '<div class="grid cols-2">' +
      '<div class="card center">' +
        '<div class="card-head"><h2>說給 ' + App.esc(App.store.activePet.name) + ' 聽</h2></div>' +
        '<p class="small muted">說一句話，我們會翻成牠可能的理解方式。</p>' +
        '<button class="mic-btn" id="mic-btn">🎤</button>' +
        '<div class="small muted" id="mic-status" style="margin-top:14px">點一下麥克風開始說話</div>' +
        '<div class="divider"></div>' +
        '<label class="field" style="text-align:left">或直接用文字輸入</label>' +
        '<div class="row" style="flex-wrap:nowrap">' +
          '<input id="voice-text" type="text" placeholder="例如：要不要去散步？" value="' + App.esc(state.transcript) + '">' +
          '<button class="btn primary" id="voice-submit">翻譯</button>' +
        '</div>' +
        '<div class="tiny muted" style="margin-top:9px;text-align:left">語音辨識需使用支援 Web Speech 的瀏覽器（如 Chrome、Safari），並允許麥克風權限。</div>' +
      '</div>' +
      '<div class="card">' +
        '<div class="card-head"><h2>翻譯結果</h2><span class="grow"></span>' +
          (state.result ? '<span class="tag ' + state.result.color + '">' + state.result.emotion + '</span>' : '') +
        '</div>' +
        (state.result ?
          '<div class="small muted">你說的是：「' + App.esc(state.result.text) + '」</div>' +
          '<div style="height:9px"></div>' +
          '<div class="row"><span style="font-size:34px">' + state.result.face + '</span><div class="bubble">' + App.esc(state.result.thought) + '</div></div>' +
          '<div style="height:13px"></div>' +
          '<div class="row">' +
            '<button class="btn teal sm" id="play-pet-voice">🔊 播放寵物語</button>' +
            '<button class="btn ghost sm" id="retranslate">再翻一次</button>' +
          '</div>' +
          '<div class="advice" style="margin-top:14px">💡 小提醒：這是以常見行為關鍵字所做的趣味翻譯，實際情況請搭配肢體語言一起觀察。</div>' :
          '<div class="empty"><span class="big">🐾</span>還沒有翻譯結果，<br>試著說「我們去公園吧」或「吃飯了」。</div>') +
      '</div>' +
    '</div>' +
    '<div class="card">' +
      '<div class="card-head"><h2>最近翻譯</h2><span class="grow"></span><span class="tiny muted">保留最近 40 筆</span></div>' +
      (history.length ? history.map(v =>
        '<div class="history-row"><span>' + App.esc(v.text) + '</span><span class="grow"></span>' +
        '<span class="tag">' + App.esc(v.emotion) + '</span><span class="tiny muted">' + App.esc(v.thought.slice(0, 20)) + '…</span></div>').join('') :
        '<div class="small muted">尚無紀錄。</div>') +
    '</div>';
  }

  function petPanel() {
    const expr = App.data.petExpressions.find(e => e.id === state.expression) || App.data.petExpressions[0];
    const history = App.store.state.voiceHistory.filter(v => v.mode === '寵物 → 主人').slice(0, 5);
    return '<div class="grid cols-2">' +
      '<div class="card">' +
        '<div class="card-head"><h2>牠剛剛發出什麼聲音？</h2></div>' +
        '<div class="grid cols-2" style="gap:8px">' + App.data.petExpressions.map(e =>
          '<button class="sign-btn ' + (e.id === state.expression ? 'active' : '') + '" data-expr="' + e.id + '">' +
            '<span class="e">' + e.emoji + '</span>' + e.label + '</button>').join('') +
        '</div>' +
        '<div class="tiny muted" style="margin-top:12px">點選後可以試聽聲音，並解讀可能想表達的意思。</div>' +
      '</div>' +
      '<div class="card">' +
        '<div class="card-head"><h2>牠想說的是…</h2><span class="grow"></span><span class="tag ' + expr.color + '">' + expr.emotion + '</span></div>' +
        '<div class="bubble human">' + App.esc(expr.thought) + '</div>' +
        '<div class="advice" style="margin-top:14px">💡 ' + App.esc(expr.tip) + '</div>' +
        '<div class="row" style="margin-top:14px">' +
          '<button class="btn teal sm" id="play-expr">🔊 聽聽看</button>' +
          '<button class="btn ghost sm" id="save-expr">＋ 存入紀錄</button>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div class="card">' +
      '<div class="card-head"><h2>最近解讀</h2></div>' +
      (history.length ? history.map(v =>
        '<div class="history-row"><span class="tag">' + App.esc(v.emotion) + '</span><span>' + App.esc(v.thought) + '</span></div>').join('') :
        '<div class="small muted">尚無紀錄。</div>') +
    '</div>';
  }

  function render(root) {
    root.innerHTML =
      '<div class="page-head"><div><div class="eyebrow">Voice Translator</div><h1>語音翻譯</h1>' +
      '<div class="subtitle">聽懂毛孩的心聲，也讓牠聽懂你。</div></div><span class="grow"></span>' +
      '<div class="segmented"><button data-mode="human" class="' + (state.mode === 'human' ? 'active' : '') + '">我 → 寵物</button>' +
      '<button data-mode="pet" class="' + (state.mode === 'pet' ? 'active' : '') + '">寵物 → 我</button></div></div>' +
      (state.mode === 'human' ? humanPanel() : petPanel());

    root.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { state.mode = b.dataset.mode; App.render(); });
    root.querySelectorAll('[data-expr]').forEach(b => b.onclick = () => { state.expression = b.dataset.expr; App.render(); });
    const mic = document.getElementById('mic-btn');
    if (mic) mic.onclick = startListening;
    const submit = document.getElementById('voice-submit');
    if (submit) submit.onclick = () => {
      const text = document.getElementById('voice-text').value.trim();
      if (!text) { App.toast('請先輸入或說一句話'); return; }
      analyze(text);
    };
    const input = document.getElementById('voice-text');
    if (input) input.onkeydown = (e) => { if (e.key === 'Enter') submit.click(); };
    const play = document.getElementById('play-pet-voice');
    if (play) play.onclick = () => {
      App.speak(state.result.thought, { pitch: 1.7, rate: 1.15 });
      if (App.soundEngine) App.soundEngine.play(state.result.sound);
    };
    const again = document.getElementById('retranslate');
    if (again) again.onclick = () => { state.result = null; state.transcript = ''; App.render(); };
    const playExpr = document.getElementById('play-expr');
    if (playExpr) playExpr.onclick = () => { if (App.soundEngine) App.soundEngine.play(state.expression); else App.speak(exprText(), { pitch: 1.6 }); };
    const saveExpr = document.getElementById('save-expr');
    if (saveExpr) saveExpr.onclick = () => {
      const e = App.data.petExpressions.find(x => x.id === state.expression);
      App.store.addVoice({ mode: '寵物 → 主人', text: e.label, thought: e.thought, emotion: e.emotion });
      App.toast('已存入翻譯紀錄'); App.render();
    };
  }

  function exprText() {
    const e = App.data.petExpressions.find(x => x.id === state.expression);
    return e ? e.thought : '';
  }

  App.registerFeature('voice', { title: '語音翻譯', emoji: '🗣️', render });
})();
