/* 紀錄：健康、飲食、提醒與體重曲線 */
(function () {
  const state = { tab: 'health' };
  const tabs = [
    { id: 'health', label: '健康紀錄', emoji: '🩺' },
    { id: 'diet', label: '飲食紀錄', emoji: '🍽️' },
    { id: 'reminder', label: '健康提醒', emoji: '⏰' },
    { id: 'chart', label: '體重曲線', emoji: '📈' }
  ];

  function info(type) {
    return App.data.healthTypes.find(t => t.id === type) || App.data.meals.find(m => m.id === type) || { label: type, emoji: '📝', unit: '' };
  }

  function petRecords(types) {
    return App.store.state.records.filter(r => r.petId === App.store.state.activePetId && types.includes(r.type))
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  }

  function recordRow(r) {
    const i = info(r.type);
    return '<div class="list-row"><span class="list-ico">' + i.emoji + '</span>' +
      '<span class="list-body"><span class="list-title">' + i.label + (r.value ? ' · ' + App.esc(r.value) + i.unit : '') + '</span>' +
      '<span class="list-meta">' + App.util.dateCN(r.date) + (r.note ? ' · ' + App.esc(r.note) : '') + '</span>' +
      (r.photo ? '<img src="' + r.photo + '" style="width:46px;height:46px;object-fit:cover;border-radius:8px;margin-top:6px" alt="紀錄照片">' : '') +
      '</span><button class="btn danger sm" data-del-record="' + r.id + '">刪除</button></div>';
  }

  function healthPanel() {
    const list = petRecords(App.data.healthTypes.map(t => t.id));
    return '<div class="grid cols-2">' +
      '<div class="card">' +
        '<div class="card-head"><h2>＋ 新增健康紀錄</h2></div>' +
        '<div class="form-grid">' +
          '<div><label class="field">類別</label><select id="rec-type">' + App.data.healthTypes.map(t =>
            '<option value="' + t.id + '">' + t.emoji + ' ' + t.label + '</option>').join('') + '</select></div>' +
          '<div><label class="field">數值（選填）</label><input id="rec-value" type="text" placeholder="例如：12.6"></div>' +
          '<div class="full"><label class="field">日期</label><input id="rec-date" type="date" value="' + App.util.today() + '"></div>' +
          '<div class="full"><label class="field">備註</label><textarea id="rec-note" placeholder="例如：食慾良好，體溫 38.5°C"></textarea></div>' +
        '</div>' +
        '<button class="btn primary block" id="add-health" style="margin-top:12px">儲存紀錄</button>' +
      '</div>' +
      '<div class="card">' +
        '<div class="card-head"><h2>健康紀錄列表</h2><span class="grow"></span><span class="tag">' + list.length + ' 筆</span></div>' +
        (list.length ? list.slice(0, 30).map(recordRow).join('') : '<div class="empty"><span class="big">🩺</span>尚無紀錄</div>') +
      '</div>' +
    '</div>';
  }

  function dietPanel() {
    const list = petRecords(App.data.meals.map(m => m.id));
    const todayList = list.filter(r => r.date === App.util.today());
    return '<div class="grid cols-2">' +
      '<div class="card">' +
        '<div class="card-head"><h2>＋ 新增飲食紀錄</h2></div>' +
        '<div class="form-grid">' +
          '<div><label class="field">餐次</label><select id="meal-type">' + App.data.meals.map(m =>
            '<option value="' + m.id + '">' + m.emoji + ' ' + m.label + '</option>').join('') + '</select></div>' +
          '<div><label class="field">日期</label><input id="meal-date" type="date" value="' + App.util.today() + '"></div>' +
          '<div><label class="field">食物</label><input id="meal-food" type="text" placeholder="例如：鮮雞主食罐"></div>' +
          '<div><label class="field">份量</label><input id="meal-amount" type="text" placeholder="例如：120g"></div>' +
          '<div class="full"><label class="field">備註</label><textarea id="meal-note" placeholder="例如：吃得很乾淨"></textarea></div>' +
        '</div>' +
        '<button class="btn primary block" id="add-meal" style="margin-top:12px">儲存紀錄</button>' +
      '</div>' +
      '<div class="card">' +
        '<div class="card-head"><h2>今日飲食</h2><span class="grow"></span><span class="tag teal">' + todayList.length + ' 餐</span></div>' +
        '<div class="row" style="margin-bottom:10px">' + App.data.meals.map(m => {
          const done = todayList.some(r => r.type === m.id);
          return '<span class="tag ' + (done ? 'teal' : '') + '">' + m.emoji + ' ' + m.label + (done ? ' ✓' : '') + '</span>';
        }).join('') + '</div>' +
        '<div class="divider"></div>' +
        '<div class="card-head"><h2>飲食歷史</h2></div>' +
        (list.length ? list.slice(0, 30).map(recordRow).join('') : '<div class="empty"><span class="big">🍽️</span>尚無紀錄</div>') +
      '</div>' +
    '</div>';
  }

  function reminderPanel() {
    const list = App.store.state.reminders.filter(r => r.petId === App.store.state.activePetId)
      .sort((a, b) => a.due.localeCompare(b.due));
    return '<div class="grid cols-2">' +
      '<div class="card">' +
        '<div class="card-head"><h2>＋ 新增提醒</h2></div>' +
        '<div class="form-grid">' +
          '<div class="full"><label class="field">提醒項目</label><input id="rem-title" type="text" placeholder="例如：疫苗追加、洗澡、驅蟲"></div>' +
          '<div><label class="field">日期</label><input id="rem-due" type="date" value="' + App.util.today() + '"></div>' +
          '<div><label class="field">重複</label><select id="rem-repeat">' +
            '<option value="once">只提醒一次</option><option value="monthly">每月</option><option value="yearly">每年</option></select></div>' +
        '</div>' +
        '<button class="btn primary block" id="add-rem" style="margin-top:12px">新增提醒</button>' +
        '<div class="tiny muted" style="margin-top:10px">在完成每月／每年提醒時，系統會自動產生下一次的提醒。</div>' +
      '</div>' +
      '<div class="card">' +
        '<div class="card-head"><h2>待辦提醒</h2><span class="grow"></span><span class="tag">' + list.length + ' 筆</span></div>' +
        (list.length ? list.map(r => {
          const d = App.util.daysUntil(r.due);
          const label = d < 0 ? '逾期 ' + Math.abs(d) + ' 天' : d === 0 ? '就是今天' : d + ' 天後';
          return '<div class="reminder ' + (d <= 3 ? 'urgent' : '') + '">' +
            '<span style="font-size:21px">⏰</span><span style="flex:1">' +
            '<div class="small strong">' + App.esc(r.title) + '</div>' +
            '<div class="tiny muted">' + App.util.dateCN(r.due) + ' · ' + ({ once: '單次', monthly: '每月', yearly: '每年' }[r.repeat] || '') + '</div></span>' +
            '<span class="due ' + (d < 0 ? 'tag red' : 'tag yellow') + '">' + label + '</span>' +
            '<button class="btn teal sm" data-done="' + r.id + '">完成</button>' +
            '<button class="btn danger sm" data-del-rem="' + r.id + '">×</button>' +
          '</div>';
        }).join('') : '<div class="empty"><span class="big">⏰</span>目前沒有提醒</div>') +
      '</div>' +
    '</div>';
  }

  function chartPanel() {
    const weights = petRecords(['weight']).sort((a, b) => a.date.localeCompare(b.date)).slice(-12);
    const vals = weights.map(w => parseFloat(w.value) || 0).filter(v => v > 0);
    let svg = '';
    if (vals.length >= 2) {
      const min = Math.min(...vals) - 0.5, max = Math.max(...vals) + 0.5;
      const pts = vals.map((v, i) => {
        const x = 40 + i * (520 / (vals.length - 1));
        const y = 170 - (v - min) / (max - min) * 140;
        return x.toFixed(1) + ',' + y.toFixed(1);
      });
      svg = '<svg class="chart" viewBox="0 0 600 200" preserveAspectRatio="none">' +
        '<line x1="40" y1="170" x2="580" y2="170" stroke="#eae3db"/>' +
        '<line x1="40" y1="100" x2="580" y2="100" stroke="#f2ece5" stroke-dasharray="4 4"/>' +
        '<polyline points="' + pts.join(' ') + '" fill="none" stroke="#ff7a45" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>' +
        vals.map((v, i) => {
          const p = pts[i].split(',');
          return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" fill="#fff" stroke="#ff7a45" stroke-width="2"/>' +
            '<text x="' + p[0] + '" y="' + (Number(p[1]) - 9) + '" text-anchor="middle" font-size="11" fill="#857d75">' + v + '</text>';
        }).join('') +
        '</svg>';
    }
    return '<div class="grid cols-2">' +
      '<div class="card">' +
        '<div class="card-head"><h2>體重曲線</h2><span class="grow"></span><span class="tag blue">' + App.esc(App.store.activePet.name) + '</span></div>' +
        (svg || '<div class="empty"><span class="big">📈</span>至少需要兩筆體重紀錄才會顯示曲線。</div>') +
        '<div class="small muted">最新體重：' + (vals.length ? vals[vals.length - 1] + ' kg' : '尚無資料') + '</div>' +
      '</div>' +
      '<div class="card">' +
        '<div class="card-head"><h2>＋ 快速記錄體重</h2></div>' +
        '<div class="form-grid">' +
          '<div><label class="field">體重 (kg)</label><input id="w-value" type="number" step="0.1" placeholder="12.5"></div>' +
          '<div><label class="field">日期</label><input id="w-date" type="date" value="' + App.util.today() + '"></div>' +
          '<div class="full"><label class="field">備註</label><input id="w-note" type="text" placeholder="選填"></div>' +
        '</div>' +
        '<button class="btn primary block" id="add-weight" style="margin-top:12px">記錄體重</button>' +
        '<div class="divider"></div>' +
        (weights.length ? weights.slice().reverse().map(recordRow).join('') : '<div class="small muted">尚無體重紀錄</div>') +
      '</div>' +
    '</div>';
  }

  function render(root) {
    const panels = { health: healthPanel, diet: dietPanel, reminder: reminderPanel, chart: chartPanel };
    root.innerHTML =
      '<div class="page-head"><div><div class="eyebrow">Health & Care</div><h1>紀錄與提醒</h1>' +
      '<div class="subtitle">' + App.esc(App.store.activePet.name) + ' 的健康、飲食與照護時程。</div></div></div>' +
      '<div class="tabs">' + tabs.map(t =>
        '<button data-tab="' + t.id + '" class="' + (state.tab === t.id ? 'active' : '') + '">' + t.emoji + ' ' + t.label + '</button>').join('') + '</div>' +
      panels[state.tab]();

    root.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { state.tab = b.dataset.tab; App.render(); });
    const bind = (id, fn) => { const el = document.getElementById(id); if (el) el.onclick = fn; };

    bind('add-health', () => {
      const value = document.getElementById('rec-value').value.trim();
      App.store.addRecord({ type: document.getElementById('rec-type').value, value, note: document.getElementById('rec-note').value.trim(), date: document.getElementById('rec-date').value || App.util.today() });
      App.toast('健康紀錄已儲存'); App.render();
    });
    bind('add-meal', () => {
      const food = document.getElementById('meal-food').value.trim();
      const amount = document.getElementById('meal-amount').value.trim();
      if (!food && !amount) { App.toast('請填寫食物或份量'); return; }
      App.store.addRecord({ type: document.getElementById('meal-type').value, value: amount, note: food + (document.getElementById('meal-note').value.trim() ? ' · ' + document.getElementById('meal-note').value.trim() : ''), date: document.getElementById('meal-date').value || App.util.today() });
      App.toast('飲食紀錄已儲存'); App.render();
    });
    bind('add-rem', () => {
      const title = document.getElementById('rem-title').value.trim();
      if (!title) { App.toast('請輸入提醒項目'); return; }
      App.store.addReminder({ title, due: document.getElementById('rem-due').value || App.util.today(), repeat: document.getElementById('rem-repeat').value });
      App.toast('提醒已新增'); App.render();
    });
    bind('add-weight', () => {
      const value = document.getElementById('w-value').value;
      if (!value) { App.toast('請輸入體重'); return; }
      App.store.addRecord({ type: 'weight', value, note: document.getElementById('w-note').value.trim(), date: document.getElementById('w-date').value || App.util.today() });
      App.store.updatePet(App.store.state.activePetId, { weight: parseFloat(value) });
      App.toast('體重紀錄已儲存'); App.render();
    });
    root.querySelectorAll('[data-del-record]').forEach(b => b.onclick = () => App.confirm('確定刪除這筆紀錄嗎？', () => {
      App.store.removeRecord(b.dataset.delRecord); App.toast('已刪除'); App.render();
    }));
    root.querySelectorAll('[data-done]').forEach(b => b.onclick = () => {
      App.store.toggleReminder(b.dataset.done); App.toast('已完成！'); App.render();
    });
    root.querySelectorAll('[data-del-rem]').forEach(b => b.onclick = () => App.confirm('確定刪除這個提醒嗎？', () => {
      App.store.removeReminder(b.dataset.delRem); App.render();
    }));
  }

  function checkReminders() {
    const due = App.store.state.reminders.filter(r => !r.done && r.petId === App.store.state.activePetId && App.util.daysUntil(r.due) <= 3);
    if (due.length) setTimeout(() => App.toast('⏰ 有 ' + due.length + ' 個健康提醒即將到期'), 900);
  }

  App.registerFeature('records', { title: '紀錄與提醒', emoji: '📒', render, checkReminders });
})();
