/* 共用 UI 工具 */
(function () {
  App.features = App.features || {};

  App.registerFeature = function (id, feature) { App.features[id] = feature; };

  App.esc = function (value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  };

  App.toast = function (message, duration) {
    const root = document.getElementById('toast-root');
    if (!root) return;
    const node = document.createElement('div');
    node.className = 'toast';
    node.textContent = message;
    root.appendChild(node);
    setTimeout(() => node.remove(), duration || 2600);
  };

  App.modal = function (options) {
    const root = document.getElementById('modal-root');
    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.innerHTML = '<div class="modal" role="dialog" aria-modal="true">' +
      '<h2>' + App.esc(options.title || '') + '</h2>' +
      '<div class="modal-body">' + (options.body || '') + '</div>' +
      '<div class="modal-actions"></div></div>';
    const modal = backdrop.querySelector('.modal');
    const actions = backdrop.querySelector('.modal-actions');
    const close = () => { backdrop.remove(); document.removeEventListener('keydown', onKey); };
    const onKey = (e) => { if (e.key === 'Escape') close(); };

    (options.actions || [{ label: '關閉' }]).forEach(a => {
      const btn = document.createElement('button');
      btn.className = 'btn ' + (a.cls || 'ghost');
      btn.textContent = a.label;
      btn.onclick = async () => {
        const keep = a.onClick ? await a.onClick(modal) : false;
        if (!keep) close();
      };
      actions.appendChild(btn);
    });

    backdrop.addEventListener('mousedown', (e) => { if (e.target === backdrop) close(); });
    document.addEventListener('keydown', onKey);
    root.appendChild(backdrop);
    const first = modal.querySelector('input, textarea, select, button');
    if (first && options.autofocus !== false) setTimeout(() => first.focus(), 30);
    return close;
  };

  App.confirm = function (message, onYes, title) {
    App.modal({
      title: title || '請確認',
      body: '<p class="small muted">' + App.esc(message) + '</p>',
      actions: [
        { label: '取消' },
        { label: '確定', cls: 'primary', onClick: onYes }
      ]
    });
  };

  App.petPicker = function () {
    const store = App.store;
    const body = '<div class="stack">' + store.state.pets.map(p => {
      const active = p.id === store.state.activePetId;
      return '<button class="list-row pet-choice" data-id="' + p.id + '" style="width:100%;border:0;background:transparent;text-align:left">' +
        '<span class="list-ico">' + App.esc(p.emoji) + '</span>' +
        '<span class="list-body"><span class="list-title">' + App.esc(p.name) + '</span>' +
        '<span class="list-meta">' + App.esc(p.breed || '未填品種') + '</span></span>' +
        (active ? '<span class="tag brand">目前</span>' : '<span class="tag">切換</span>') +
        '</button>';
    }).join('') + '</div>' +
      '<div class="divider"></div>' +
      '<button class="btn ghost block" id="add-pet-btn">＋ 新增寵物</button>' +
      '<button class="btn ghost block" id="edit-pet-btn">✏️ 編輯目前寵物資料</button>';

    const close = App.modal({ title: '選擇毛孩', body, actions: [{ label: '完成' }] });
    const modal = document.querySelector('.modal-backdrop:last-child .modal');
    modal.querySelectorAll('.pet-choice').forEach(btn => {
      btn.onclick = () => {
        store.setActivePet(btn.dataset.id);
        close(); App.toast('已切換到 ' + store.activePet.name); App.refreshChrome(); App.render();
      };
    });
    modal.querySelector('#add-pet-btn').onclick = () => { close(); App.petForm(null); };
    modal.querySelector('#edit-pet-btn').onclick = () => { close(); App.petForm(store.activePet); };
  };

  App.petForm = function (pet) {
    const isNew = !pet;
    const body = '<div class="form-grid">' +
      '<div><label class="field">名字</label><input id="pet-name" type="text" value="' + App.esc(pet ? pet.name : '') + '" placeholder="例如：奶油"></div>' +
      '<div><label class="field">種類</label><select id="pet-species">' + App.data.species.map(s =>
        '<option value="' + s.id + '" ' + (pet && pet.species === s.id ? 'selected' : '') + '>' + s.emoji + ' ' + s.label + '</option>').join('') + '</select></div>' +
      '<div class="full"><label class="field">品種</label><input id="pet-breed" type="text" value="' + App.esc(pet ? pet.breed : '') + '" placeholder="例如：柴犬、米克斯"></div>' +
      '<div><label class="field">生日</label><input id="pet-birthday" type="date" value="' + App.esc(pet ? pet.birthday : '') + '"></div>' +
      '<div><label class="field">體重 (kg)</label><input id="pet-weight" type="number" step="0.1" value="' + App.esc(pet ? pet.weight : '') + '" placeholder="12.5"></div>' +
      '</div>';
    App.modal({
      title: isNew ? '新增寵物' : '編輯寵物資料',
      body,
      actions: [
        { label: '取消' },
        {
          label: '儲存', cls: 'primary', onClick: (modal) => {
            const name = modal.querySelector('#pet-name').value.trim();
            if (!name) { App.toast('請輸入名字'); return true; }
            const species = modal.querySelector('#pet-species').value;
            const data = {
              name, species,
              breed: modal.querySelector('#pet-breed').value.trim(),
              birthday: modal.querySelector('#pet-birthday').value,
              weight: parseFloat(modal.querySelector('#pet-weight').value) || 0,
              emoji: (App.data.species.find(s => s.id === species) || {}).emoji || '🐾'
            };
            if (isNew) App.store.addPet(data); else App.store.updatePet(pet.id, data);
            App.toast(isNew ? '已新增寵物' : '資料已更新');
            App.refreshChrome(); App.render();
          }
        }
      ]
    });
  };
})();
