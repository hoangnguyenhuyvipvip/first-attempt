let currentOrder = [];

function formatVND(n) {
  return Number(n).toLocaleString('vi-VN') + ' ₫';
}

function addToOrder(productId, name, price) {
  const existing = currentOrder.find(i => i.product_id === productId);
  if (existing) {
    existing.quantity++;
  } else {
    currentOrder.push({ product_id: productId, name, price, quantity: 1 });
  }
  renderOrder();
}

function removeFromOrder(index) {
  currentOrder.splice(index, 1);
  renderOrder();
}

function changeQty(index, delta) {
  currentOrder[index].quantity += delta;
  if (currentOrder[index].quantity <= 0) {
    currentOrder.splice(index, 1);
  }
  renderOrder();
}

function renderOrder() {
  const container = document.getElementById('orderItems');
  const countEl = document.getElementById('orderCount');
  const totalEl = document.getElementById('totalAmount');

  if (currentOrder.length === 0) {
    container.innerHTML = '<p class="empty-order">Chưa có sản phẩm nào</p>';
    countEl.textContent = '0 món';
    totalEl.textContent = '0 ₫';
    return;
  }

  let total = 0;
  let totalItems = 0;
  let html = '';

  currentOrder.forEach((item, i) => {
    const subtotal = item.quantity * item.price;
    total += subtotal;
    totalItems += item.quantity;
    html += `
      <div class="order-item">
        <div class="item-qty-controls">
          <button onclick="changeQty(${i}, -1)">−</button>
          <span class="item-qty">${item.quantity}</span>
          <button onclick="changeQty(${i}, 1)">+</button>
        </div>
        <span class="item-name">${item.name}</span>
        <span class="item-price">${formatVND(subtotal)}</span>
        <button class="item-remove" onclick="removeFromOrder(${i})">×</button>
      </div>
    `;
  });

  container.innerHTML = html;
  countEl.textContent = totalItems + ' món';
  totalEl.textContent = formatVND(total);
}

function clearOrder() {
  if (currentOrder.length === 0) return;
  if (confirm('Xóa toàn bộ đơn hàng?')) {
    currentOrder = [];
    renderOrder();
  }
}

function checkout() {
  if (currentOrder.length === 0) {
    alert('Chưa có sản phẩm trong đơn');
    return;
  }

  const tableNumber = document.getElementById('tableNumber').value;
  const total = currentOrder.reduce((s, i) => s + i.quantity * i.price, 0);

  if (!confirm('Xác nhận thanh toán ' + formatVND(total) + '?')) return;

  fetch('/orders/create', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ table_number: tableNumber || null, items: currentOrder })
  })
  .then(r => r.json())
  .then(data => {
    if (data.success) {
      // Immediately checkout the order
      return fetch('/orders/' + data.order_id + '/checkout', { method: 'POST' });
    }
    throw new Error(data.error);
  })
  .then(r => r.json())
  .then(data => {
    if (data.success) {
      alert('Thanh toán thành công!');
      currentOrder = [];
      renderOrder();
      location.reload();
    }
  })
  .catch(err => alert('Lỗi: ' + err.message));
}

function checkoutOrder(orderId) {
  if (!confirm('Xác nhận thu tiền đơn này?')) return;
  fetch('/orders/' + orderId + '/checkout', { method: 'POST' })
    .then(r => r.json())
    .then(data => {
      if (data.success) location.reload();
      else alert('Lỗi: ' + data.error);
    });
}

function deleteOrder(orderId) {
  if (!confirm('Xác nhận hủy đơn này?')) return;
  fetch('/orders/' + orderId + '/delete', { method: 'POST' })
    .then(r => r.json())
    .then(data => {
      if (data.success) location.reload();
    });
}

function filterCategory(catId, btn) {
  document.querySelectorAll('.cat-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');

  document.querySelectorAll('.product-card').forEach(card => {
    if (catId === null || card.dataset.category == catId) {
      card.style.display = '';
    } else {
      card.style.display = 'none';
    }
  });
}
