let revenueChart = null;
let topChart = null;

function formatVND(n) {
  return Number(n).toLocaleString('vi-VN') + ' ₫';
}

// Set default dates
document.addEventListener('DOMContentLoaded', () => {
  const today = new Date();
  const monthAgo = new Date(today);
  monthAgo.setDate(monthAgo.getDate() - 30);

  document.getElementById('toDate').value = today.toISOString().split('T')[0];
  document.getElementById('fromDate').value = monthAgo.toISOString().split('T')[0];
  loadReport();
});

function loadReport() {
  const from = document.getElementById('fromDate').value;
  const to = document.getElementById('toDate').value;
  const period = document.getElementById('period').value;

  // Load summary
  fetch('/reports/api/summary?from=' + from + '&to=' + to)
    .then(r => r.json())
    .then(data => {
      document.getElementById('totalRevenue').textContent = formatVND(data.total_revenue);
      document.getElementById('totalOrders').textContent = data.total_orders;
      document.getElementById('avgOrder').textContent = formatVND(Math.round(data.avg_order));
    });

  // Load sales chart
  fetch('/reports/api/sales?from=' + from + '&to=' + to + '&period=' + period)
    .then(r => r.json())
    .then(data => {
      if (revenueChart) revenueChart.destroy();
      revenueChart = new Chart(document.getElementById('revenueChart'), {
        type: 'bar',
        data: {
          labels: data.map(d => d.label),
          datasets: [{
            label: 'Doanh thu (₫)',
            data: data.map(d => d.total),
            backgroundColor: '#7C3AED',
            borderRadius: 4
          }]
        },
        options: {
          responsive: true,
          plugins: { legend: { display: false } },
          scales: {
            y: { beginAtZero: true, ticks: { callback: v => v.toLocaleString('vi-VN') } }
          }
        }
      });
    });

  // Load top products
  fetch('/reports/api/top-products?from=' + from + '&to=' + to)
    .then(r => r.json())
    .then(data => {
      if (topChart) topChart.destroy();

      const colors = ['#7C3AED','#CCFF00','#8B5CF6','#A78BFA','#6D28D9','#DDD6FE','#C4B5FD','#EDE9FE','#5B21B6','#4C1D95'];
      topChart = new Chart(document.getElementById('topProductsChart'), {
        type: 'bar',
        data: {
          labels: data.map(d => d.name),
          datasets: [{
            label: 'Số lượng bán',
            data: data.map(d => d.total_qty),
            backgroundColor: colors
          }]
        },
        options: {
          indexAxis: 'y',
          responsive: true,
          plugins: { legend: { display: false } },
          scales: { x: { beginAtZero: true } }
        }
      });

      // Table
      let html = '<table class="data-table"><thead><tr><th>#</th><th>Sản phẩm</th><th>Số lượng</th><th>Doanh thu</th></tr></thead><tbody>';
      data.forEach((d, i) => {
        html += '<tr><td>' + (i+1) + '</td><td>' + d.name + '</td><td>' + d.total_qty + '</td><td>' + formatVND(d.total_revenue) + '</td></tr>';
      });
      html += '</tbody></table>';
      document.getElementById('topProductsTable').innerHTML = html;
    });
}
