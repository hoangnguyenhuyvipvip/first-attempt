let currentImportId = null;

function showImport(id, name, unit) {
  currentImportId = id;
  document.getElementById('importName').textContent = name;
  document.getElementById('importUnit').textContent = unit;
  document.getElementById('importQty').value = '';
  document.getElementById('importNote').value = '';
  document.getElementById('importModal').style.display = 'flex';
}

function doImport() {
  const qty = document.getElementById('importQty').value;
  const note = document.getElementById('importNote').value;
  if (!qty || parseFloat(qty) <= 0) {
    alert('Vui lòng nhập số lượng hợp lệ');
    return;
  }
  fetch('/inventory/' + currentImportId + '/import', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ quantity: qty, note: note })
  })
  .then(r => r.json())
  .then(data => {
    if (data.success) location.reload();
    else alert('Lỗi: ' + data.error);
  });
}

function showEdit(id, name, unit, minQty, cost) {
  document.getElementById('editName').value = name;
  document.getElementById('editUnit').value = unit;
  document.getElementById('editMin').value = minQty;
  document.getElementById('editCost').value = cost;
  document.getElementById('editForm').action = '/inventory/' + id + '/update';
  document.getElementById('editModal').style.display = 'flex';
}

function showLogs() {
  const container = document.getElementById('logsContainer');
  if (container.style.display === 'none') {
    fetch('/inventory/logs')
      .then(r => r.json())
      .then(logs => {
        const tbody = document.querySelector('#logsTable tbody');
        tbody.innerHTML = logs.map(l => `
          <tr>
            <td>${new Date(l.created_at).toLocaleString('vi-VN')}</td>
            <td>${l.ingredient_name}</td>
            <td><span class="badge ${l.type === 'import' ? 'badge-success' : 'badge-warning'}">${l.type === 'import' ? 'Nhập' : 'Xuất'}</span></td>
            <td>${l.quantity} ${l.unit}</td>
            <td>${l.note || ''}</td>
            <td>${l.staff_name}</td>
          </tr>
        `).join('');
        container.style.display = 'block';
      });
  } else {
    container.style.display = 'none';
  }
}
