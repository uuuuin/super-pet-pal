/* 寵物外送：商品、購物車、訂單 */
(function () {
  const state = { cat: 'all', cart: {}, tab: 'shop' };
  const statuses = ['準備中', '配送中', '已送達'];

  function products() {
    return App.data.products.filter(p => state.cat === 'all' || p.cat === state.cat);
  }

  function totals() {
    const items = Object.entries(state.cart).map(([id, qty]) => {
      const p = App.data.products.find(x => x.id === id);
      return { product: p, qty, sum: p.price * qty };
    }).filter(i => i.product && i.qty > 0);
    const subtotal = items.reduce((s, i) => s + i.sum, 0);
    const shipping = subtotal === 0 || subtotal >= 999 ? 0 : 60;
    return { items, subtotal, shipping, total: subtotal + shipping };
  }

  function checkout() {
    const t = totals();
    if (!t.items.length) { App.toast('購物車還是空的'); return; }
    App.modal({
      title: '結帳 · 外送資訊',
      body: '<div class="form-grid">' +
        '<div><label class="field">收件人</label><input id="ck-name" type="text" placeholder="你的名字"></div>' +
        '<div><label class="field">電話</label><input id="ck-phone" type="text" placeholder="09xxxxxxxx"></div>' +
        '<div class="full"><label class="field">地址</label><input id="ck-address" type="text" placeholder="街道、門牌"></div>' +
        '<div><label class="field">希望時段</label><select id="ck-time"><option>盡快送達</option><option>今天 18:00–20:00</option><option>明天 10:00–12:00</option><option>明天 14:00–16:00</option></select></div>' +
        '<div><label class="field">付款方式</label><select id="ck-pay"><option>貨到付款</option><option>信用卡（示範）</option><option>轉帳（示範）</option></select></div>' +
        '<div class="full"><label class="field">備註</label><textarea id="ck-note" placeholder="例如：請放門口、需要開籠確認"></textarea></div>' +
        '</div><div class="divider"></div>' +
        '<div class="sum-line"><span>商品金額</span><span>' + App.util.money(t.subtotal) + '</span></div>' +
        '<div class="sum-line"><span>運費</span><span>' + (t.shipping ? App.util.money(t.shipping) : '免運費') + '</span></div>' +
        '<div class="sum-line total"><span>合計</span><span>' + App.util.money(t.total) + '</span></div>',
      actions: [
        { label: '返回' },
        { label: '確認下單', cls: 'primary', onClick: (modal) => {
          const name = modal.querySelector('#ck-name').value.trim();
          const phone = modal.querySelector('#ck-phone').value.trim();
          const address = modal.querySelector('#ck-address').value.trim();
          if (!name || !phone || !address) { App.toast('請填寫收件人、電話與地址'); return true; }
          App.store.addOrder({
            items: t.items.map(i => ({ id: i.product.id, name: i.product.name, emoji: i.product.emoji, qty: i.qty, price: i.product.price })),
            subtotal: t.subtotal, shipping: t.shipping, total: t.total,
            status: statuses[0], name, phone, address,
            timeSlot: modal.querySelector('#ck-time').value,
            pay: modal.querySelector('#ck-pay').value,
            note: modal.querySelector('#ck-note').value.trim()
          });
          state.cart = {}; state.tab = 'orders';
          App.toast('下單成功！訂單已建立 🎉'); App.render();
        } }
      ]
    });
  }

  function shopPanel() {
    const t = totals();
    return '<div class="shop-layout">' +
      '<div>' +
        '<div class="chip-row" style="margin-bottom:14px">' + App.data.productCats.map(c =>
          '<button class="chip ' + (state.cat === c.id ? 'active' : '') + '" data-cat="' + c.id + '">' + c.emoji + ' ' + c.label + '</button>').join('') +
        '</div>' +
        '<div class="grid cols-3">' + products().map(p =>
          '<div class="card product-card" style="box-shadow:none;background:var(--surface-2)">' +
            '<div class="product-img">' + p.emoji + '</div>' +
            '<div class="product-name">' + App.esc(p.name) + '</div>' +
            '<div class="product-desc">' + App.esc(p.desc) + '</div>' +
            '<div class="row" style="margin-top:9px"><span class="price">' + App.util.money(p.price) + '</span><span class="grow"></span>' +
            '<button class="btn primary sm" data-add="' + p.id + '">＋ 加入</button></div>' +
          '</div>').join('') +
        '</div>' +
      '</div>' +
      '<div class="card cart-panel">' +
        '<div class="card-head"><h2>🛒 購物車</h2><span class="grow"></span><span class="tag">' + t.items.reduce((s, i) => s + i.qty, 0) + ' 件</span></div>' +
        (t.items.length ? t.items.map(i =>
          '<div class="cart-row"><span style="font-size:20px">' + i.product.emoji + '</span>' +
          '<span style="flex:1">' + App.esc(i.product.name) + '<br><span class="tiny muted">' + App.util.money(i.product.price) + '</span></span>' +
          '<span class="qty"><button data-qty="-1" data-id="' + i.product.id + '">−</button>' + i.qty + '<button data-qty="1" data-id="' + i.product.id + '">＋</button></span>' +
          '</div>').join('') : '<div class="empty" style="padding:20px 4px"><span class="big">🛒</span>還沒挑選商品</div>') +
        '<div class="divider"></div>' +
        '<div class="sum-line"><span>小計</span><span>' + App.util.money(t.subtotal) + '</span></div>' +
        '<div class="sum-line"><span>運費</span><span>' + (t.shipping ? App.util.money(t.shipping) : (t.subtotal ? '免運費 🎉' : '$0')) + '</span></div>' +
        '<div class="sum-line total"><span>合計</span><span>' + App.util.money(t.total) + '</span></div>' +
        '<div class="tiny muted" style="margin:8px 0 12px">滿 $999 免運費</div>' +
        '<button class="btn primary block" id="checkout-btn" ' + (t.items.length ? '' : 'disabled') + '>前往結帳 →</button>' +
      '</div>' +
    '</div>';
  }

  function ordersPanel() {
    const orders = App.store.state.orders;
    return '<div class="card">' +
      '<div class="card-head"><h2>我的訂單</h2><span class="grow"></span><span class="tag">' + orders.length + ' 筆</span></div>' +
      (orders.length ? orders.map(o => {
        const step = o.status === '已取消' ? -1 : statuses.indexOf(o.status);
        const active = o.status === '已取消';
        return '<div class="card" style="background:var(--surface-2);box-shadow:none;margin-bottom:12px">' +
          '<div class="row"><span class="strong">#' + o.id + '</span><span class="tiny muted">' + new Date(o.time).toLocaleString('zh-TW') + '</span>' +
          '<span class="grow"></span><span class="tag ' + (active ? 'red' : step === 2 ? 'teal' : 'brand') + '">' + o.status + '</span></div>' +
          '<div class="small muted" style="margin:6px 0">寄往：' + App.esc(o.address) + ' · ' + App.esc(o.timeSlot) + '</div>' +
          '<div class="small">' + App.esc(o.items.map(i => (i.emoji || '🐾') + ' ' + i.name + ' x' + i.qty).join('、')) + '</div>' +
          '<div class="divider" style="margin:10px 0"></div>' +
          '<div class="grid cols-4">' + statuses.map((s, i) =>
            '<div class="order-step ' + (i <= step ? 'done' : '') + '"><span class="bullet">' + (i <= step ? '✓' : i + 1) + '</span><span>' + s + '</span></div>').join('') + '</div>' +
          '<div class="row" style="margin-top:10px"><span class="strong price">' + App.util.money(o.total) + '</span><span class="grow"></span>' +
          (o.status !== '已送達' && o.status !== '已取消' ?
            '<button class="btn ghost sm" data-cancel="' + o.id + '">取消訂單</button>' +
            '<button class="btn teal sm" data-next="' + o.id + '">更新狀態 →</button>' : '') +
          '</div>' +
        '</div>';
      }).join('') : '<div class="empty"><span class="big">📦</span>還沒有訂單，去逛逛商品吧！</div>') +
    '</div>';
  }

  function render(root) {
    root.innerHTML =
      '<div class="page-head"><div><div class="eyebrow">Pet Food Delivery</div><h1>寵物外送</h1>' +
      '<div class="subtitle">主食、零食與用品直接送到家，毛孩不餓等你。</div></div><span class="grow"></span>' +
      '<div class="segmented"><button data-tab="shop" class="' + (state.tab === 'shop' ? 'active' : '') + '">🛍️ 逛商品</button>' +
      '<button data-tab="orders" class="' + (state.tab === 'orders' ? 'active' : '') + '">📦 我的訂單 (' + App.store.state.orders.length + ')</button></div></div>' +
      (state.tab === 'shop' ? shopPanel() : ordersPanel());

    root.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { state.tab = b.dataset.tab; App.render(); });
    root.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => { state.cat = b.dataset.cat; App.render(); });
    root.querySelectorAll('[data-add]').forEach(b => b.onclick = () => {
      const id = b.dataset.add;
      state.cart[id] = (state.cart[id] || 0) + 1;
      App.toast('已加入購物車'); App.render();
    });
    root.querySelectorAll('[data-qty]').forEach(b => b.onclick = () => {
      const id = b.dataset.id;
      state.cart[id] = (state.cart[id] || 0) + Number(b.dataset.qty);
      if (state.cart[id] <= 0) delete state.cart[id];
      App.render();
    });
    const checkoutBtn = document.getElementById('checkout-btn');
    if (checkoutBtn) checkoutBtn.onclick = checkout;
    root.querySelectorAll('[data-cancel]').forEach(b => b.onclick = () => App.confirm('確定取消這筆訂單嗎？', () => {
      App.store.cancelOrder(b.dataset.cancel); App.toast('訂單已取消'); App.render();
    }));
    root.querySelectorAll('[data-next]').forEach(b => b.onclick = () => {
      const o = App.store.state.orders.find(x => x.id === b.dataset.next);
      if (!o) return;
      o.status = statuses[Math.min(statuses.indexOf(o.status) + 1, statuses.length - 1)];
      App.store.save(); App.toast('訂單狀態：' + o.status); App.render();
    });
  }

  App.registerFeature('delivery', { title: '寵物外送', emoji: '🛵', render });
})();
