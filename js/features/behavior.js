/* 動作分析：行為特徵 → 情緒初步判讀 */
(function () {
  const state = { signs: [], context: 'home', note: '', photo: null, result: null };

  function analyze() {
    const scores = {};
    App.data.behaviorSigns.filter(s => state.signs.includes(s.id)).forEach(s => {
      scores[s.emotion] = (scores[s.emotion] || 0) + s.weight;
    });
    const contextBoost = {
      home: { '放鬆': 1 }, walk: { '興奮': 2, '好奇': 1 }, stranger: { '警戒': 2, '害怕': 1 },
      animal: { '興奮': 2, '警戒': 1 }, vet: { '害怕': 2, '壓力': 2 }, alone: { '焦慮': 3, '壓力': 1 }
    }[state.context] || {};
    Object.entries(contextBoost).forEach(([k, v]) => scores[k] = (scores[k] || 0) + v);

    const entries = Object.entries(scores).sort((a, b) => b[1] - a[1]);
    if (!entries.length) { App.toast('請先選擇至少一個觀察到的行為'); return; }
    const total = entries.reduce((sum, e) => sum + e[1], 0);
    const top = entries[0];
    const info = App.data.emotionInfo[top[0]] || App.data.emotionInfo['好奇'];
    const labels = App.data.behaviorSigns.filter(s => state.signs.includes(s.id)).map(s => s.label);
    const ctx = App.data.contexts.find(c => c.id === state.context);
    state.result = {
      emotion: top[0], confidence: Math.min(95, Math.round(48 + top[1] * 4 + state.signs.length * 2)),
      scores: entries.map(([name, value]) => ({ name, pct: Math.round(value / total * 100), color: (App.data.emotionInfo[name] || {}).color || '#888' })),
      labels, context: ctx ? ctx.label : '', face: info.face, advice: info.advice, desc: info.desc,
      note: state.note, date: App.util.today()
    };
    App.toast('分析完成，請搭配實際觀察判斷');
    App.render();
  }

  function handlePhoto(input) {
    const file = input.files && input.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { App.toast('請選擇圖片檔'); return; }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const max = 360;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = img.width * scale; canvas.height = img.height * scale;
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        state.photo = canvas.toDataURL('image/jpeg', 0.62);
        App.render();
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function render(root) {
    const signs = App.data.behaviorSigns;
    root.innerHTML =
      '<div class="page-head"><div><div class="eyebrow">Behavior Insights</div><h1>動作分析</h1>' +
      '<div class="subtitle">記錄看到的動作與情境，初步推測毛孩的情緒。</div></div></div>' +
      '<div class="grid cols-2">' +
        '<div class="card">' +
          '<div class="card-head"><h2>① 觀察到了什麼？</h2><span class="grow"></span><span class="tag">' + state.signs.length + ' 項</span></div>' +
          '<div class="sign-grid">' + signs.map(s =>
            '<button class="sign-btn ' + (state.signs.includes(s.id) ? 'active' : '') + '" data-sign="' + s.id + '">' +
              '<span class="e">' + s.emoji + '</span>' + s.label + '</button>').join('') +
          '</div>' +
          '<div class="divider"></div>' +
          '<div class="card-head"><h2>② 當時的情境</h2></div>' +
          '<div class="chip-row">' + App.data.contexts.map(c =>
            '<button class="chip ' + (state.context === c.id ? 'active' : '') + '" data-context="' + c.id + '">' + c.emoji + ' ' + c.label + '</button>').join('') +
          '</div>' +
          '<div class="divider"></div>' +
          '<div class="form-grid">' +
            '<div class="full"><label class="field">補充說明（選填）</label><textarea id="beh-note" placeholder="例如：尾巴搖得很用力，一直盯著門口看">' + App.esc(state.note) + '</textarea></div>' +
            '<div class="full"><label class="field">上傳照片（選填，只會壓縮後存到本機）</label>' +
              '<input id="beh-photo" type="file" accept="image/*" style="font-size:12px;padding:8px">' +
              '<img class="photo-preview" id="photo-preview" ' + (state.photo ? 'src="' + state.photo + '" style="display:block;margin-top:10px"' : '') + ' alt="行為照片預覽">' +
            '</div>' +
          '</div>' +
          '<button class="btn primary block lg" id="analyze-btn" style="margin-top:16px">🔍 開始分析</button>' +
        '</div>' +
        '<div class="card">' +
          '<div class="card-head"><h2>分析結果</h2></div>' +
          (state.result ?
            '<div class="result-hero"><span class="face">' + state.result.face + '</span>' +
              '<div><div class="eyebrow">可能的情绪</div><h2>' + state.result.emotion + '</h2>' +
              '<div class="small muted">' + state.result.desc + '</div></div>' +
              '<span class="grow"></span><span class="tag teal">信心 ' + state.result.confidence + '%</span></div>' +
            '<div style="height:16px"></div>' +
            '<div class="small strong">情緒分布</div>' +
            '<div class="emotion-bars" style="margin:8px 0 6px">' + state.result.scores.map(x =>
              '<i style="width:' + x.pct + '%;background:' + x.color + '" title="' + x.name + ' ' + x.pct + '%"></i>').join('') + '</div>' +
            '<div class="row">' + state.result.scores.map(x =>
              '<span class="tiny muted">' + x.name + ' ' + x.pct + '%</span>').join('') + '</div>' +
            '<div class="divider"></div>' +
            '<div class="small"><span class="strong">觀察依據：</span>' + App.esc(state.result.labels.join('、') || '（未選擇）') +
              (state.result.context ? ' · ' + App.esc(state.result.context) : '') + '</div>' +
            (state.result.note ? '<div class="small muted" style="margin-top:6px">備註：' + App.esc(state.result.note) + '</div>' : '') +
            '<div class="advice" style="margin-top:14px">💡 ' + App.esc(state.result.advice) + '</div>' +
            '<div class="row" style="margin-top:14px">' +
              '<button class="btn teal sm" id="save-analysis">＋ 存入紀錄</button>' +
              '<button class="btn ghost sm" id="clear-analysis">清空重來</button>' +
            '</div>' +
            '<div class="tiny muted" style="margin-top:14px">⚠️ 本分析為規則式初步判讀，不能取代獸醫或寵物行為治療師的專業診斷。</div>' :
            '<div class="empty"><span class="big">🔍</span>選好行為與情境後按下分析，<br>就會在這裡看到結果。</div>') +
        '</div>' +
      '</div>';

    root.querySelectorAll('[data-sign]').forEach(b => b.onclick = () => {
      const id = b.dataset.sign;
      const i = state.signs.indexOf(id);
      if (i >= 0) state.signs.splice(i, 1); else state.signs.push(id);
      state.note = (document.getElementById('beh-note') || {}).value || state.note;
      App.render();
    });
    root.querySelectorAll('[data-context]').forEach(b => b.onclick = () => {
      state.context = b.dataset.context;
      state.note = (document.getElementById('beh-note') || {}).value || state.note;
      App.render();
    });
    const note = document.getElementById('beh-note');
    if (note) note.onblur = () => { state.note = note.value; };
    const photo = document.getElementById('beh-photo');
    if (photo) photo.onchange = () => handlePhoto(photo);
    document.getElementById('analyze-btn').onclick = () => {
      state.note = document.getElementById('beh-note').value.trim();
      analyze();
    };
    const save = document.getElementById('save-analysis');
    if (save) save.onclick = () => {
      App.store.addRecord({ type: 'other', value: '', date: App.util.today(), photo: state.photo || null,
        note: '動作分析：' + state.result.emotion + '（' + (state.result.labels.join('、') || '無') + '）' + (state.result.note ? '；' + state.result.note : '') });
      App.toast('已存入健康紀錄');
    };
    const clear = document.getElementById('clear-analysis');
    if (clear) clear.onclick = () => { state.signs = []; state.note = ''; state.photo = null; state.result = null; App.render(); };
  }

  App.registerFeature('behavior', { title: '動作分析', emoji: '🔍', render });
})();
