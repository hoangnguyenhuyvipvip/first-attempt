function switchTab(tabName, btn) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('tab-' + tabName).classList.add('active');
}

function editStaff(id, name, role, phone, active) {
  document.getElementById('esName').value = name;
  document.getElementById('esRole').value = role;
  document.getElementById('esPhone').value = phone;
  document.getElementById('esActive').checked = !!active;
  document.getElementById('editStaffForm').action = '/staff/' + id + '/update';
  document.getElementById('editStaffModal').style.display = 'flex';
}

function resetPassword(id, name) {
  const password = prompt('Nhập mật khẩu mới cho ' + name + ':');
  if (!password || password.length < 6) {
    alert('Mật khẩu phải có ít nhất 6 ký tự');
    return;
  }
  fetch('/staff/' + id + '/reset-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password })
  })
  .then(r => r.json())
  .then(data => {
    if (data.success) alert('Đã đổi mật khẩu thành công');
  });
}

function deleteShift(id) {
  if (!confirm('Xóa ca làm việc này?')) return;
  fetch('/staff/shifts/' + id, { method: 'DELETE' })
    .then(r => r.json())
    .then(data => {
      if (data.success) location.reload();
    });
}
