/* 本機資料儲存（localStorage） */
(function () {
  const KEY = 'superpet.v1';
  const day = (offset) => {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return d.toISOString().slice(0, 10);
  };
  const uid = () => Math.random().toString(36).slice(2, 10);

  function defaults() {
    return {
      pets: [
        { id: 'pet-1', name: '奶油', species: 'dog', breed: '柴犬', birthday: '2021-05-12', weight: 12.5, emoji: '🐶' }
      ],
      activePetId: 'pet-1',
      records: [
        { id: uid(), type: 'weight', value: '12.5', note: '例行量測', date: day(-3), petId: 'pet-1' },
        { id: uid(), type: 'vaccine', value: '', note: '狂犬病疫苗', date: day(-40), petId: 'pet-1' },
        { id: uid(), type: 'breakfast', value: '120g', note: '鮮雞主食罐', date: day(0), petId: 'pet-1' },
        { id: uid(), type: 'dinner', value: '150g', note: '低敏飼料', date: day(0), petId: 'pet-1' }
      ],
      reminders: [
        { id: uid(), title: '狂犬病疫苗追加', due: day(12), repeat: 'yearly', done: false, petId: 'pet-1' },
        { id: uid(), title: '體外驅蟲', due: day(4), repeat: 'monthly', done: false, petId: 'pet-1' },
        { id: uid(), title: '年度健康檢查', due: day(35), repeat: 'yearly', done: false, petId: 'pet-1' }
      ],
      trainingSessions: [],
      voiceHistory: [],
      customPlaces: [],
      orders: [],
      settings: { pitch: 1, volume: 0.7, favoriteSounds: [] }
    };
  }

  let state;
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      state = raw ? Object.assign(defaults(), JSON.parse(raw)) : defaults();
    } catch (e) {
      state = defaults();
    }
    if (!state.pets || !state.pets.length) state.pets = defaults().pets;
    if (!state.pets.some(p => p.id === state.activePetId)) state.activePetId = state.pets[0].id;
    return state;
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); }
    catch (e) { App.toast && App.toast('本機空間已滿，部分資料可能無法儲存'); }
  }

  App.store = {
    uid,
    init: load,
    get state() { return state || load(); },
    save,
    get activePet() { return this.state.pets.find(p => p.id === this.state.activePetId) || this.state.pets[0]; },
    setActivePet(id) { this.state.activePetId = id; save(); },
    addPet(pet) {
      pet.id = pet.id || uid();
      this.state.pets.push(pet);
      this.state.activePetId = pet.id;
      save(); return pet;
    },
    updatePet(id, patch) {
      const pet = this.state.pets.find(p => p.id === id);
      if (pet) { Object.assign(pet, patch); save(); }
      return pet;
    },
    addRecord(rec) {
      rec.id = uid(); rec.petId = this.state.activePetId;
      this.state.records.unshift(rec); save(); return rec;
    },
    removeRecord(id) {
      this.state.records = this.state.records.filter(r => r.id !== id); save();
    },
    addReminder(rem) {
      rem.id = uid(); rem.petId = this.state.activePetId; rem.done = false;
      this.state.reminders.push(rem); save(); return rem;
    },
    toggleReminder(id) {
      const r = this.state.reminders.find(x => x.id === id);
      if (!r) return;
      r.done = !r.done;
      if (r.done && r.repeat !== 'once') {
        const d = new Date(r.due + 'T00:00:00');
        if (r.repeat === 'monthly') d.setMonth(d.getMonth() + 1);
        else d.setFullYear(d.getFullYear() + 1);
        r.due = d.toISOString().slice(0, 10);
        r.done = false;
      }
      save();
    },
    removeReminder(id) {
      this.state.reminders = this.state.reminders.filter(r => r.id !== id); save();
    },
    addTraining(session) {
      session.id = uid(); session.petId = this.state.activePetId;
      session.date = new Date().toISOString().slice(0, 10);
      this.state.trainingSessions.unshift(session); save(); return session;
    },
    addVoice(item) {
      item.id = uid(); item.time = Date.now(); item.petId = this.state.activePetId;
      this.state.voiceHistory.unshift(item);
      this.state.voiceHistory = this.state.voiceHistory.slice(0, 40);
      save(); return item;
    },
    addPlace(place) {
      place.id = 'custom-' + uid();
      this.state.customPlaces.push(place); save(); return place;
    },
    addOrder(order) {
      order.id = 'SP' + Date.now().toString().slice(-6);
      order.time = Date.now(); order.petId = this.state.activePetId;
      this.state.orders.unshift(order); save(); return order;
    },
    cancelOrder(id) {
      const o = this.state.orders.find(x => x.id === id);
      if (o) { o.status = '已取消'; save(); }
    },
    resetDemo() {
      state = defaults(); save();
    }
  };

  App.util = {
    uid,
    today: () => new Date().toISOString().slice(0, 10),
    dateCN: (s) => s ? s.replace(/-/g, '/') : '',
    daysUntil(s) {
      if (!s) return 0;
      const a = new Date(s + 'T00:00:00');
      const b = new Date();
      b.setHours(0, 0, 0, 0);
      return Math.round((a - b) / 86400000);
    },
    money: (n) => '$' + Number(n).toLocaleString('zh-TW')
  };
})();
