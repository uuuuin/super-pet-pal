/* 應用程式路由與外殼 */
(function () {
  const NAV = [
    { id: 'home', name: '首頁', emoji: '🏠' },
    { id: 'voice', name: '語音翻譯', emoji: '🗣️' },
    { id: 'sound', name: '聲音模擬', emoji: '🔊' },
    { id: 'training', name: '訓練', emoji: '🎾' },
    { id: 'behavior', name: '動作分析', emoji: '🔍' },
    { id: 'records', name: '紀錄與提醒', emoji: '📒' },
    { id: 'map', name: '友善地圖', emoji: '🗺️' },
    { id: 'delivery', name: '寵物外送', emoji: '🛵' }
  ];
  const MOBILE = ['home', 'voice', 'records', 'map', 'delivery'];
  let current = null;
  let pendingScroll = false;

  function route() {
    const id = location.hash.replace(/^#\/?/, '').split('/')[0];
    return App.features[id] ? id : 'home';
  }

  App.navigate = function (id) {
    if (!App.features[id]) return;
    if (route() === id) { App.render(); window.scrollTo(0, 0); return; }
    location.hash = '#/' + id;
  };

  App.refreshChrome = function () {
    const id = route();
    const pet = App.store.activePet;
    document.getElementById('page-title').textContent = (App.features[id] || {}).title || '首頁';
    const chip = document.getElementById('pet-chip');
    chip.innerHTML = '<span class="avatar">' + App.esc(pet.emoji) + '</span>' + App.esc(pet.name) + ' ▾';
    const sp = document.getElementById('sidebar-pet');
    sp.innerHTML = '<span class="avatar">' + App.esc(pet.emoji) + '</span><span><span class="pet-name">' +
      App.esc(pet.name) + '</span><br><span class="pet-meta">' + App.esc(pet.breed || '毛孩') + '</span></span>';
    document.querySelectorAll('[data-nav]').forEach(b => b.classList.toggle('active', b.dataset.nav === id));
    chip.onclick = App.petPicker;
    sp.onclick = App.petPicker;
  };

  App.render = function () {
    const id = route();
    if (current && current !== id && App.features[current] && App.features[current].destroy) {
      App.features[current].destroy();
    }
    current = id;
    const root = document.getElementById('app');
    App.features[id].render(root);
    App.refreshChrome();
    if (pendingScroll) { window.scrollTo(0, 0); pendingScroll = false; }
  };

  function buildNav() {
    document.getElementById('side-nav').innerHTML = NAV.map(n =>
      '<button data-nav="' + n.id + '"><span class="nav-emoji">' + n.emoji + '</span>' + n.name + '</button>').join('');
    document.getElementById('bottom-nav').innerHTML = MOBILE.map(id => NAV.find(n => n.id === id)).map(n =>
      '<button data-nav="' + n.id + '"><span class="ico">' + n.emoji + '</span>' + n.name.replace('與提醒', '').replace('寵物', '') + '</button>').join('') +
      '<button id="more-btn"><span class="ico">⋯</span>更多</button>';
    document.querySelectorAll('[data-nav]').forEach(b => b.onclick = () => {
      App.navigate(b.dataset.nav);
      closeMenu();
    });
    document.getElementById('more-btn').onclick = () => {
      App.modal({
        title: '更多功能',
        body: '<div class="grid cols-2">' + NAV.filter(n => !MOBILE.includes(n.id)).map(n =>
          '<button class="quick-item" data-more="' + n.id + '"><span class="ico" style="background:var(--brand-soft)">' +
          n.emoji + '</span><span class="name">' + n.name + '</span></button>').join('') + '</div>',
        actions: [{ label: '關閉' }]
      });
      document.querySelectorAll('[data-more]').forEach(b => b.onclick = () => {
        document.querySelectorAll('.modal-backdrop').forEach(m => m.remove());
        App.navigate(b.dataset.more);
      });
    };
  }

  function closeMenu() {
    document.querySelector('.sidebar').classList.remove('open');
    document.getElementById('nav-backdrop').classList.remove('show');
  }

  function init() {
    App.store.init();
    buildNav();
    document.getElementById('menu-btn').onclick = () => {
      document.querySelector('.sidebar').classList.toggle('open');
      document.getElementById('nav-backdrop').classList.toggle('show');
    };
    document.getElementById('nav-backdrop').onclick = closeMenu;
    window.addEventListener('hashchange', () => { pendingScroll = true; App.render(); });
    if (!location.hash) location.hash = '#/home';
    App.render();
    if (App.features.records.checkReminders) App.features.records.checkReminders();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
