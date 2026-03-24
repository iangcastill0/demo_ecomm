/* ═══════════════════════════════════════════════════
   SCUFFERS — Checkout Page JS
   ═══════════════════════════════════════════════════ */

(function () {

  // ── Populate order summary from cart store ──────────
  function fmt(p) { return '\u00a3' + p.toFixed(2); }

  function populateSummary() {
    const items = CartStore.getItems();
    const container = document.getElementById('co-summary-items');
    const subtotalEl = document.getElementById('co-subtotal');
    const totalEl = document.getElementById('co-total');
    const togglePrice = document.getElementById('toggle-price');

    container.innerHTML = '';

    let subtotal = 0;

    if (items.length === 0) {
      container.innerHTML = '<p style="font-size:.8rem;color:var(--text-secondary)">Your bag is empty.</p>';
    }

    items.forEach(function (item) {
      const lineTotal = item.price * item.qty;
      subtotal += lineTotal;

      const el = document.createElement('div');
      el.className = 'co-sum-item';
      el.innerHTML = `
        <div class="co-sum-img-wrap">
          <img class="co-sum-img" src="${item.image || ''}" alt="${item.name}" />
          <span class="co-sum-qty">${item.qty}</span>
        </div>
        <div class="co-sum-info">
          <span class="co-sum-name">${item.name}</span>
          <span class="co-sum-variant">${item.variant || ''}</span>
        </div>
        <span class="co-sum-price">${fmt(lineTotal)}</span>
      `;
      container.appendChild(el);
    });

    subtotalEl.textContent = fmt(subtotal);
    totalEl.textContent = fmt(subtotal);
    if (togglePrice) togglePrice.textContent = fmt(subtotal);
  }

  // ── Mobile summary toggle ───────────────────────────
  const summaryToggle = document.getElementById('summary-toggle');
  const orderSummary = document.getElementById('order-summary');
  const toggleLabel = document.getElementById('toggle-label');

  if (summaryToggle && orderSummary) {
    summaryToggle.addEventListener('click', function () {
      const isOpen = orderSummary.classList.toggle('is-open');
      toggleLabel.textContent = isOpen ? 'Hide order summary' : 'Show order summary';
    });
  }

  // ── Ship/Pickup toggle ──────────────────────────────
  document.querySelectorAll('.co-toggle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('.co-toggle').forEach(b => b.classList.remove('co-toggle--active'));
      btn.classList.add('co-toggle--active');
    });
  });

  // ── Payment method toggle ───────────────────────────
  document.querySelectorAll('.co-pay-method').forEach(function (label) {
    label.addEventListener('click', function () {
      document.querySelectorAll('.co-pay-method').forEach(l => l.classList.remove('co-pay-method--selected'));
      label.classList.add('co-pay-method--selected');
    });
  });

  // ── Shipping option toggle ──────────────────────────
  document.querySelectorAll('.co-shipping-option').forEach(function (label) {
    label.addEventListener('click', function () {
      const group = label.closest('.co-shipping-options');
      group.querySelectorAll('.co-shipping-option').forEach(l => l.classList.remove('co-shipping-option--selected'));
      label.classList.add('co-shipping-option--selected');
    });
  });

  // ── Card number formatting ──────────────────────────
  const cardInput = document.getElementById('card-number');
  if (cardInput) {
    cardInput.addEventListener('input', function () {
      let v = cardInput.value.replace(/\D/g, '').substring(0, 16);
      cardInput.value = v.replace(/(.{4})/g, '$1 ').trim();
    });
  }

  // ── Expiry formatting ───────────────────────────────
  const expiryInput = document.getElementById('card-expiry');
  if (expiryInput) {
    expiryInput.addEventListener('input', function () {
      let v = expiryInput.value.replace(/\D/g, '').substring(0, 4);
      if (v.length >= 3) v = v.substring(0, 2) + ' / ' + v.substring(2);
      expiryInput.value = v;
    });
  }

  // ── Discount code ───────────────────────────────────
  const discountBtn = document.getElementById('discount-btn');
  const discountInput = document.getElementById('discount-input');
  const discountMsg = document.getElementById('discount-msg');

  if (discountBtn) {
    discountBtn.addEventListener('click', function () {
      const code = discountInput.value.trim().toUpperCase();
      if (code === 'SCUFFERS10') {
        discountMsg.textContent = '10% discount applied!';
        discountMsg.style.color = 'var(--accent)';
      } else if (code === '') {
        discountMsg.textContent = 'Please enter a discount code.';
        discountMsg.style.color = 'var(--text-secondary)';
      } else {
        discountMsg.textContent = 'Invalid or expired code.';
        discountMsg.style.color = '#e04030';
      }
    });
  }

  // ── Place Order ─────────────────────────────────────
  const btnPlaceOrder = document.getElementById('btn-place-order');
  const modal = document.getElementById('co-modal');
  const orderNum = document.getElementById('co-order-num');

  if (btnPlaceOrder) {
    btnPlaceOrder.addEventListener('click', function () {
      // Generate a fake order number
      const num = Math.floor(10000 + Math.random() * 90000);
      orderNum.textContent = num;

      // Clear cart
      CartStore.clear();

      // Show modal
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
    });
  }

  // Close modal on backdrop click
  if (modal) {
    modal.addEventListener('click', function (e) {
      if (e.target === modal) {
        modal.classList.remove('is-open');
      }
    });
  }

  // ── Init ────────────────────────────────────────────
  populateSummary();

})();
