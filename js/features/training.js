/* 訓練：計畫、步驟計時、響片與紀錄 */
(function () {
  const state = { planId: 'sit', session: null };
  let timerId = null;
  let beepCtx = null;

  function beep(freq, dur) {
    try {
      beepCtx = beepCtx || new (window.AudioContext || window.webkitAudioContext)();
      const t = beepCtx.currentTime;
      const o = beepCtx.createOscillator(); const g = beepCtx.createGain();
      o.type = 'square'; o.frequency.value = freq || 1800;
      g.gain.setValueAtTime(0.12, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + (dur || 0.06));
      o.connect(g); g.connect(beepCtx.destination);
      o.start(t); o.stop(t + (dur || 0.06) + 0.01);
    } catch (e) { /* 忽略音訊錯誤 */ }
  }

  function stopTimer() { if (timerId) { clearInterval(timerId); timerId = null; } }

  function startTimer() {
    stopTimer();
    timerId = setInterval(() => {
      if (!state.session || !state.session.running) return;
      state.session.left--;
      if (state.session.left <= 0) {
        state.session.left = 0;
        beep(1200, 0.15);
        App.toast('時間到！別忘了給毛孩一個獎勵 🐾');
        stopTimer();
        state.session.running = false;
      }
      updateTimerUI();
    }, 1000);
  }

  function updateTimerUI() {
    const s = state.session;
    const num = document.getElementById('timer-num');
    const ring = document.getElementById('timer-ring');
    if (!num || !s) return;
    const total = s.perStep;
    num.textContent = Math.floor(s.left / 60) + ':' + String(s.left % 60).padStart(2, '0');
    if (ring) ring.style.setProperty('--pct', Math.round(s.left / total * 100) + '%');
  }

  function getPlan(id) { return App.data.trainingPlans.find(p => p.id === id) || App.data.trainingPlans[0]; }

  function beginSession() {
    const plan = getPlan(state.planId);
    const perStep = Math.max(30, Math.round(plan.minutes * 60 / plan.steps.length));
    state.session = { planId: plan.id, step: 0, left: perStep, perStep, running: true, rewards: 0 };
    startTimer();
    App.render();
  }

  function nextStep(finish) {
    const s = state.session;
    if (!s) return;
    const plan = getPlan(s.planId);
    s.rewards++;
    beep(1900, 0.07);
    if (finish || s.step >= plan.steps.length - 1) {
      App.store.addTraining({ name: plan.name, minutes: Math.max(1, Math.round((plan.minutes / plan.steps.length) * (s.step + 1))), rewards: s.rewards, steps: s.step + 1 });
      const rewards = s.rewards;
      state.session = null; stopTimer();
      App.toast('訓練完成！共給予 ' + rewards + ' 次獎勵 🎉');
      App.render();
    } else {
      s.step++; s.left = s.perStep; s.running = true; startTimer(); App.render();
    }
  }

  function plansPanel() {
    const sessions = App.store.state.trainingSessions;
    return '<div class="grid cols-3">' + App.data.trainingPlans.map(p => {
      const times = sessions.filter(s => s.name === p.name).length;
      return '<div class="card plan-card ' + (p.id === state.planId ? 'selected' : '') + '">' +
        '<div class="row"><span class="plan-emoji">' + p.emoji + '</span><span class="tag">' + p.level + '</span><span class="grow"></span>' +
        '<span class="tiny muted">⏱ ' + p.minutes + ' 分</span></div>' +
        '<h3 style="margin-top:8px">' + p.name + '</h3>' +
        '<div class="small muted">' + p.desc + '</div>' +
        '<div class="small" style="margin-top:10px">已完成 ' + times + ' 次</div>' +
        '<button class="btn ' + (p.id === state.planId ? 'primary' : 'ghost') + ' sm block" data-plan="' + p.id + '" style="margin-top:10px">' +
        (p.id === state.planId ? '✓ 已選擇' : '選擇計畫') + '</button>' +
      '</div>';
    }).join('') + '</div>' +
    '<div class="card" style="margin-top:16px">' +
      '<div class="card-head"><h2>「' + getPlan(state.planId).name + '」步驟</h2><span class="grow"></span>' +
      '<button class="btn primary" id="start-session">▶ 開始訓練</button></div>' +
      getPlan(state.planId).steps.map((step, i) =>
        '<div class="step-item"><span class="step-num">' + (i + 1) + '</span><span>' + App.esc(step) + '</span></div>').join('') +
    '</div>' +
    '<div class="card">' +
      '<div class="card-head"><h2>最近的訓練</h2><span class="grow"></span><button class="btn ghost sm" id="custom-plan">＋ 自訂計畫</button></div>' +
      (sessions.length ? sessions.slice(0, 6).map(s =>
        '<div class="list-row"><span class="list-ico">🎾</span><span class="list-body">' +
        '<span class="list-title">' + App.esc(s.name) + '</span><span class="list-meta">' + s.date + ' · ' + s.steps + ' 個步驟</span></span>' +
        '<span class="list-value">' + s.minutes + ' 分</span></div>').join('') :
        '<div class="small muted">還沒有訓練紀錄，選一個計畫開始吧！</div>') +
    '</div>';
  }

  function sessionPanel() {
    const s = state.session;
    const plan = getPlan(s.planId);
    return '<div class="grid cols-2">' +
      '<div class="card center">' +
        '<div class="card-head"><h2>' + plan.emoji + ' ' + plan.name + '</h2><span class="grow"></span><span class="tag brand">步驟 ' + (s.step + 1) + '/' + plan.steps.length + '</span></div>' +
        '<div class="timer-wrap"><div class="timer-ring" id="timer-ring">' +
          '<div class="timer-inner"><div class="num" id="timer-num"></div><div class="tiny muted">本步驟剩餘</div></div>' +
        '</div></div>' +
        '<div class="row" style="justify-content:center">' +
          '<button class="btn ghost" id="toggle-timer">' + (s.running ? '⏸ 暫停' : '▶ 繼續') + '</button>' +
          '<button class="btn ghost" id="clicker">🔔 響片</button>' +
        '</div>' +
        '<div class="tiny muted" style="margin-top:10px">已完成 ' + s.rewards + ' 次獎勵 · 響片快捷鍵：空白鍵</div>' +
      '</div>' +
      '<div class="card">' +
        '<div class="card-head"><h2>現在做這個</h2></div>' +
        '<div class="bubble">' + App.esc(plan.steps[s.step]) + '</div>' +
        '<div style="height:14px"></div>' +
        '<div class="progress"><i style="width:' + Math.round((s.step + 1) / plan.steps.length * 100) + '%"></i></div>' +
        '<div style="height:18px"></div>' +
        plan.steps.map((step, i) => '<div class="step-item ' + (i < s.step ? 'done' : '') + '">' +
          '<span class="step-num">' + (i < s.step ? '✓' : i + 1) + '</span>' +
          '<span class="' + (i === s.step ? 'strong' : 'muted') + '">' + App.esc(step) + '</span></div>').join('') +
        '<div class="divider"></div>' +
        '<div class="row">' +
          '<button class="btn teal block" id="next-step">' + (s.step === plan.steps.length - 1 ? '✓ 完成訓練' : '✓ 這一步做到了，下一步') + '</button>' +
          '<button class="btn danger" id="end-session">結束</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function customPlan() {
    App.modal({
      title: '自訂訓練計畫',
      body: '<div class="stack">' +
        '<div><label class="field">計畫名稱</label><input id="cp-name" type="text" placeholder="例如：轉圈"></div>' +
        '<div><label class="field">預計分鐘數</label><input id="cp-min" type="number" value="10" min="1"></div>' +
        '<div><label class="field">步驟（每行一個）</label><textarea id="cp-steps" placeholder="拿零食在鼻子前畫圈&#10;說「轉圈」並等待&#10;完成後立刻獎勵"></textarea></div>' +
        '</div>',
      actions: [
        { label: '取消' },
        { label: '建立', cls: 'primary', onClick: (modal) => {
          const name = modal.querySelector('#cp-name').value.trim();
          const steps = modal.querySelector('#cp-steps').value.split('\n').map(x => x.trim()).filter(Boolean);
          if (!name || !steps.length) { App.toast('請填寫名稱與至少一個步驟'); return true; }
          App.data.trainingPlans.push({ id: 'custom-' + App.util.uid(), name, emoji: '✨', level: '自訂', minutes: parseInt(modal.querySelector('#cp-min').value) || 10, desc: '我的自訂訓練', steps });
          App.toast('已建立自訂計畫'); App.render();
        } }
      ]
    });
  }

  function render(root) {
    root.innerHTML =
      '<div class="page-head"><div><div class="eyebrow">Training Coach</div><h1>訓練</h1>' +
      '<div class="subtitle">用正向增強，一步一步建立好習慣。</div></div></div>' +
      (state.session ? sessionPanel() : plansPanel());

    root.querySelectorAll('[data-plan]').forEach(b => b.onclick = () => { state.planId = b.dataset.plan; App.render(); });
    const start = document.getElementById('start-session');
    if (start) start.onclick = beginSession;
    const custom = document.getElementById('custom-plan');
    if (custom) custom.onclick = customPlan;
    if (state.session) {
      updateTimerUI();
      document.getElementById('toggle-timer').onclick = () => {
        state.session.running = !state.session.running;
        if (state.session.running) startTimer(); else stopTimer();
        App.render();
      };
      document.getElementById('clicker').onclick = () => { beep(1900, 0.07); App.toast('🔔 好棒！'); };
      document.getElementById('next-step').onclick = () => nextStep(false);
      document.getElementById('end-session').onclick = () => {
        App.confirm('結束後本次進度不會儲存，確定嗎？', () => {
          state.session = null; stopTimer(); App.render();
        });
      };
      document.onkeydown = (e) => {
        if (e.code === 'Space' && e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
          e.preventDefault(); beep(1900, 0.07);
        }
      };
    } else document.onkeydown = null;
  }

  App.registerFeature('training', { title: '訓練', emoji: '🎾', render, destroy: () => { stopTimer(); document.onkeydown = null; } });
})();
