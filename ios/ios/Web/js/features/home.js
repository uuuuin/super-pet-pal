/* 首頁儀表板 */
(function () {
  const NAV = [
    { id: 'voice', name: '語音翻譯', emoji: '🗣️', color: 'var(--brand-soft)' },
    { id: 'sound', name: '聲音模擬', emoji: '🔊', color: 'var(--teal-soft)' },
    { id: 'training', name: '訓練', emoji: '🎾', color: 'var(--yellow-soft)' },
    { id: 'behavior', name: '動作分析', emoji: '🔍', color: 'var(--blue-soft)' },
    { id: 'records', name: '健康紀錄', emoji: '📒', color: 'var(--purple-soft)' },
    { id: 'map', name: '友善地圖', emoji: '🗺️', color: '#e7f6ea' },
    { id: 'delivery', name: '寵物外送', emoji: '🛵', color: 'var(--red-soft)' }
  ];

  function render(root) {
    const s = App.store.state;
    const pet = App.store.activePet;
    const petRecords = s.records.filter(r => r.petId === pet.id);
    const soon = s.reminders.filter(r => r.petId === pet.id && !r.done && App.util.daysUntil(r.due) <= 7);
    const tip = App.data.tips[new Date().getDate() % App.data.tips.length];

    const activities = [
      ...s.records.map(r => ({ time: r.date ? new Date(r.date).getTime() : 0, emoji: (App.data.healthTypes.find(t => t.id === r.type) || App.data.meals.find(m => m.id === r.type) || {}).emoji || '📝', text: (r.note || r.type) + ' · 已紀錄' })),
      ...s.trainingSessions.map(t => ({ time: new Date(t.date).getTime(), emoji: '🎾', text: '完成「' + t.name + '」訓練 ' + t.minutes + ' 分鐘' })),
      ...s.voiceHistory.map(v => ({ time: v.time, emoji: '🗣️', text: '翻譯了：' + v.text.slice(0, 18) })),
      ...s.orders.map(o => ({ time: o.time, emoji: '🛵', text: '外送訂單 ' + o.id + ' · ' + o.status }))
    ].sort((a, b) => b.time - a.time).slice(0, 5);

    root.innerHTML =
      '<div class="hero">' +
        '<div class="eyebrow" style="color:rgba(255,255,255,.85)">SUPER PET PAL</div>' +
        '<h1>' + App.esc(pet.name) + '，今天過得怎麼樣？ 🐾</h1>' +
        '<p>從聽懂牠的心聲到健康照護，所有毛孩大小事都在這裡。</p>' +
        '<div class="hero-stats">' +
          '<div class="hero-stat"><b>' + petRecords.length + '</b><span>健康紀錄</span></div>' +
          '<div class="hero-stat"><b>' + s.trainingSessions.length + '</b><span>訓練次數</span></div>' +
          '<div class="hero-stat"><b>' + soon.length + '</b><span>待辦提醒</span></div>' +
        '</div>' +
      '</div>' +

      '<div style="height:18px"></div>' +
      '<div class="card">' +
        '<div class="card-head"><h2>快速功能</h2><span class="grow"></span><span class="tiny muted">點一下就開始</span></div>' +
        '<div class="quick-grid">' + NAV.map(n =>
          '<button class="quick-item" data-go="' + n.id + '">' +
            '<span class="ico" style="background:' + n.color + '">' + n.emoji + '</span>' +
            '<span class="name">' + n.name + '</span>' +
          '</button>').join('') +
        '</div>' +
      '</div>' +

      '<div class="grid cols-2" style="margin-top:16px">' +
        '<div class="card">' +
          '<div class="card-head"><h2>今日小提醒</h2></div>' +
          '<div class="tip-bar"><span style="font-size:17px">💡</span><span>' + App.esc(tip) + '</span></div>' +
          '<div style="height:12px"></div>' +
          '<div class="card-head" style="margin-bottom:6px"><h3>即將到期的健康提醒</h3></div>' +
          (soon.length ? soon.slice(0, 3).map(r =>
            '<div class="row" style="padding:6px 0">' +
              '<span class="tag ' + (App.util.daysUntil(r.due) < 0 ? 'red' : 'yellow') + '">' +
                (App.util.daysUntil(r.due) < 0 ? '已逾期 ' + Math.abs(App.util.daysUntil(r.due)) + ' 天' : App.util.daysUntil(r.due) === 0 ? '今天' : App.util.daysUntil(r.due) + ' 天後') +
              '</span><span class="small strong">' + App.esc(r.title) + '</span>' +
            '</div>').join('') : '<div class="small muted">目前沒有即將到期的提醒 🎉</div>') +
          '<button class="btn ghost sm" data-go="records" style="margin-top:10px">查看全部提醒 →</button>' +
        '</div>' +
        '<div class="card">' +
          '<div class="card-head"><h2>最近活動</h2><span class="grow"></span><button class="btn ghost sm" data-go="records">紀錄</button></div>' +
          (activities.length ? activities.map(a =>
            '<div class="activity-item"><span class="dot">' + a.emoji + '</span>' +
            '<span class="small">' + App.esc(a.text) + '</span></div>').join('') :
            '<div class="empty"><span class="big">📔</span>還沒有活動紀錄，開始探索吧！</div>') +
        '</div>' +
      '</div>' +

      '<div class="card" style="margin-top:16px;background:linear-gradient(120deg,#fff8f3,#fff)">' +
        '<div class="row"><span style="font-size:30px">🦮</span><div><div class="strong">還不熟悉超派動物？</div>' +
        '<div class="small muted">試試「語音翻譯」，對著麥克風說「要不要去散步」，看看 ' + App.esc(pet.name) + ' 怎麼想。</div></div>' +
        '<span class="grow"></span><button class="btn primary sm" data-go="voice">試試看</button></div>' +
      '</div>';

    root.querySelectorAll('[data-go]').forEach(b => b.onclick = () => App.navigate(b.dataset.go));
  }

  App.registerFeature('home', { title: '首頁', emoji: '🏠', render });
})();
