/* 寵物友善地圖 */
(function () {
  const state = { type: 'all', query: '', selected: null, map: null, layer: null, markers: {}, userMarker: null, userPos: null };

  function allPlaces() { return App.data.places.concat(App.store.state.customPlaces || []); }

  function typeInfo(id) { return App.data.placeTypes.find(t => t.id === id) || App.data.placeTypes[0]; }

  function distance(a, b) {
    const R = 6371, dLat = (b.lat - a.lat) * Math.PI / 180, dLng = (b.lng - a.lng) * Math.PI / 180;
    const x = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(x));
  }

  function filtered() {
    const q = state.query.trim().toLowerCase();
    let list = allPlaces().filter(p =>
      (state.type === 'all' || p.type === state.type) &&
      (!q || (p.name + p.address + (p.note || '')).toLowerCase().includes(q)));
    if (state.userPos) list = list.slice().sort((a, b) => distance(state.userPos, a) - distance(state.userPos, b));
    return list;
  }

  function iconFor(p) {
    const t = typeInfo(p.type);
    return window.L.divIcon({
      className: '', html: '<div class="custom-pin" style="border-color:' + t.color + '">' + t.emoji + '</div>',
      iconSize: [34, 34], iconAnchor: [17, 17], popupAnchor: [0, -18]
    });
  }

  function popupHTML(p) {
    const t = typeInfo(p.type);
    return '<div style="min-width:180px"><b>' + App.esc(p.name) + '</b><br>' +
      '<span style="color:#857d75;font-size:11px">' + t.emoji + ' ' + t.label + ' · ★ ' + p.rating + '</span><br>' +
      '<span style="font-size:11px">' + App.esc(p.address) + '</span><br>' +
      '<span style="font-size:11px;color:#1fa98f">' + App.esc(p.hours || '') + '</span><br>' +
      '<span style="font-size:11px">' + App.esc(p.note || '') + '</span></div>';
  }

  function drawMarkers() {
    if (!state.layer) return;
    state.layer.clearLayers();
    state.markers = {};
    filtered().forEach(p => {
      const m = window.L.marker([p.lat, p.lng], { icon: iconFor(p) }).bindPopup(popupHTML(p));
      m.on('click', () => selectPlace(p.id, false));
      m.addTo(state.layer);
      state.markers[p.id] = m;
    });
  }

  function initMap() {
    const el = document.getElementById('leaflet-map');
    if (!el) return;
    if (!window.L) {
      el.innerHTML = '<div class="map-fallback">地圖套件載入失敗（可能需要網路）。<br>右側仍可瀏覽地點清單。<br><span style="font-size:30px;display:block;margin-top:10px">🗺️</span></div>';
      return;
    }
    state.map = window.L.map(el, { zoomControl: true }).setView([25.035, 121.545], 12);
    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19, attribution: '&copy; OpenStreetMap contributors'
    }).addTo(state.map);
    state.layer = window.L.layerGroup().addTo(state.map);
    if (state.userPos) addUserMarker();
    drawMarkers();
    setTimeout(() => state.map && state.map.invalidateSize(), 60);
  }

  function addUserMarker() {
    if (!state.map || !state.userPos || !window.L) return;
    if (state.userMarker) state.map.removeLayer(state.userMarker);
    state.userMarker = window.L.circleMarker([state.userPos.lat, state.userPos.lng], {
      radius: 9, color: '#fff', weight: 3, fillColor: '#4a86e8', fillOpacity: 1
    }).bindPopup('你在這裡').addTo(state.map);
  }

  function selectPlace(id, fly) {
    const p = allPlaces().find(x => x.id === id);
    if (!p) return;
    state.selected = id;
    document.querySelectorAll('.place-item').forEach(el => el.classList.toggle('active', el.dataset.id === id));
    const item = document.querySelector('.place-item[data-id="' + id + '"]');
    if (item && fly) item.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    if (state.map && state.markers[id]) {
      if (fly !== false) state.map.flyTo([p.lat, p.lng], 15, { duration: 0.7 });
      state.markers[id].openPopup();
    }
  }

  function locate() {
    if (!navigator.geolocation) { App.toast('此瀏覽器不支援定位'); return; }
    App.toast('正在取得你的位置…');
    navigator.geolocation.getCurrentPosition(pos => {
      state.userPos = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      addUserMarker();
      if (state.map) state.map.flyTo([state.userPos.lat, state.userPos.lng], 14);
      drawMarkers(); App.render();
      App.toast('已依距離重新排序地點');
    }, () => App.toast('無法取得定位，請檢查瀏覽器權限'), { enableHighAccuracy: true, timeout: 8000 });
  }

  function addPlaceModal() {
    App.modal({
      title: '新增寵物友善地點',
      body: '<div class="form-grid">' +
        '<div class="full"><label class="field">名稱</label><input id="pl-name" type="text" placeholder="例如：巷口咖啡"></div>' +
        '<div><label class="field">類型</label><select id="pl-type">' + App.data.placeTypes.map(t =>
          '<option value="' + t.id + '">' + t.emoji + ' ' + t.label + '</option>').join('') + '</select></div>' +
        '<div><label class="field">評分</label><input id="pl-rating" type="number" min="1" max="5" step="0.1" value="4.5"></div>' +
        '<div><label class="field">緯度</label><input id="pl-lat" type="number" step="0.0001" placeholder="25.0336"></div>' +
        '<div><label class="field">經度</label><input id="pl-lng" type="number" step="0.0001" placeholder="121.5654"></div>' +
        '<div class="full"><label class="field">地址</label><input id="pl-address" type="text"></div>' +
        '<div class="full"><label class="field">備註</label><input id="pl-note" type="text" placeholder="例如：可帶狗、有飲水"></div>' +
        '</div><div class="tiny muted" style="margin-top:10px">可在 Google 地圖上長按地點取得經緯度。</div>',
      actions: [
        { label: '取消' },
        { label: '新增', cls: 'primary', onClick: (modal) => {
          const name = modal.querySelector('#pl-name').value.trim();
          const lat = parseFloat(modal.querySelector('#pl-lat').value);
          const lng = parseFloat(modal.querySelector('#pl-lng').value);
          if (!name || isNaN(lat) || isNaN(lng)) { App.toast('請填寫名稱與正確經緯度'); return true; }
          App.store.addPlace({ name, type: modal.querySelector('#pl-type').value, lat, lng,
            rating: parseFloat(modal.querySelector('#pl-rating').value) || 4.5,
            address: modal.querySelector('#pl-address').value.trim() || '自訂地點',
            hours: '', note: modal.querySelector('#pl-note').value.trim() });
          App.toast('已加入我的地點'); App.render();
        } }
      ]
    });
  }

  function placeListHTML(list) {
    if (!list.length) return '<div class="empty"><span class="big">🔎</span>找不到符合的地點</div>';
    return list.map(p => {
      const t = typeInfo(p.type);
      const dist = state.userPos ? ' · ' + distance(state.userPos, p).toFixed(1) + ' km' : '';
      return '<div class="place-item ' + (state.selected === p.id ? 'active' : '') + '" data-id="' + p.id + '">' +
        '<div class="row" style="gap:6px"><span>' + t.emoji + '</span><span class="name">' + App.esc(p.name) + '</span>' +
        '<span class="grow"></span><span class="tiny" style="color:#e9a23b">★ ' + p.rating + '</span></div>' +
        '<div class="meta">' + App.esc(p.address) + dist + '</div>' +
        '<div class="meta">' + App.esc(p.hours || '') + (p.note ? ' · ' + App.esc(p.note) : '') + '</div>' +
      '</div>';
    }).join('');
  }

  function bindListItems() {
    document.querySelectorAll('.place-item').forEach(el => el.onclick = () => selectPlace(el.dataset.id, true));
  }

  function render(root) {
    if (state.map) { state.map.remove(); state.map = null; state.layer = null; state.markers = {}; state.userMarker = null; }
    const list = filtered();
    root.innerHTML =
      '<div class="page-head"><div><div class="eyebrow">Pet Friendly Map</div><h1>寵物友善地圖</h1>' +
      '<div class="subtitle">找餐廳、醫院、旅店與可以遛狗的公園。</div></div><span class="grow"></span>' +
      '<button class="btn ghost" id="locate-btn">📍 就近搜尋</button>' +
      '<button class="btn primary" id="add-place-btn">＋ 新增地點</button></div>' +
      '<div class="card">' +
        '<div class="row" style="margin-bottom:12px">' +
          '<div class="chip-row">' +
            '<button class="chip ' + (state.type === 'all' ? 'active' : '') + '" data-type="all">全部</button>' +
            App.data.placeTypes.map(t => '<button class="chip ' + (state.type === t.id ? 'active' : '') + '" data-type="' + t.id + '">' + t.emoji + ' ' + t.label + '</button>').join('') +
          '</div>' +
          '<span class="grow"></span>' +
          '<input id="place-search" type="text" placeholder="🔎 搜尋名稱或地址" value="' + App.esc(state.query) + '" style="max-width:240px">' +
        '</div>' +
        '<div class="map-layout">' +
          '<div id="leaflet-map"></div>' +
          '<div>' +
            '<div class="row" style="margin-bottom:9px"><span class="strong small">附近地點</span><span class="grow"></span><span class="tag">' + list.length + ' 處</span></div>' +
            '<div class="place-list">' + placeListHTML(list) + '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    root.querySelectorAll('[data-type]').forEach(b => b.onclick = () => {
      state.type = b.dataset.type; App.render();
    });
    const search = document.getElementById('place-search');
    search.oninput = () => {
      state.query = search.value;
      const result = filtered();
      const listEl = document.querySelector('.place-list');
      if (listEl) { listEl.innerHTML = placeListHTML(result); bindListItems(); }
      const countTag = document.querySelector('.map-layout .tag');
      if (countTag) countTag.textContent = result.length + ' 處';
      drawMarkers();
    };
    document.getElementById('locate-btn').onclick = locate;
    document.getElementById('add-place-btn').onclick = addPlaceModal;
    bindListItems();
    initMap();
  }

  App.registerFeature('map', { title: '友善地圖', emoji: '🗺️', render, destroy: () => {
    if (state.map) { state.map.remove(); state.map = null; state.layer = null; state.markers = {}; state.userMarker = null; }
  } });
})();
