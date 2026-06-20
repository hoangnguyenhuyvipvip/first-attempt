function addIngredient(productId) {
  const select = document.getElementById('ing-select-' + productId);
  const qtyInput = document.getElementById('ing-qty-' + productId);
  const ingredientId = select.value;
  const qty = qtyInput.value;

  if (!qty || parseFloat(qty) <= 0) {
    alert('Vui lòng nhập số lượng');
    return;
  }

  fetch('/recipes/' + productId + '/ingredients', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ingredient_id: ingredientId, quantity_needed: qty })
  })
  .then(r => r.json())
  .then(data => {
    if (data.success) location.reload();
  });
}

function removeIngredient(productId, ingredientId) {
  if (!confirm('Xóa nguyên liệu này khỏi công thức?')) return;
  fetch('/recipes/' + productId + '/ingredients/' + ingredientId, { method: 'DELETE' })
    .then(r => r.json())
    .then(data => {
      if (data.success) location.reload();
    });
}
