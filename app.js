// Initial Mock Dataset for client orders
const INITIAL_ORDERS = [
  {
    id: "ORD-2025-001",
    clientName: "Sophie Martin",
    clientEmail: "sophie.martin@example.fr",
    items: "Bureau ergonomique motorisé",
    amount: 489.90,
    status: "livré",
    date: "2025-05-10"
  },
  {
    id: "ORD-2025-002",
    clientName: "Alexandre Dubois",
    clientEmail: "a.dubois@techwork.com",
    items: "Clavier mécanique RGB, Repose-poignet",
    amount: 145.50,
    status: "en attente",
    date: "2025-05-12"
  },
  {
    id: "ORD-2025-003",
    clientName: "Émilie Rousseau",
    clientEmail: "emilie.rousseau@gmail.com",
    items: "Écran 27\" 4K UltraHD",
    amount: 329.00,
    status: "livré",
    date: "2025-05-13"
  },
  {
    id: "ORD-2025-004",
    clientName: "Marc Lefèvre",
    clientEmail: "m.lefevre@startup.io",
    items: "Chaise de bureau respirante",
    amount: 219.00,
    status: "annulé",
    date: "2025-05-14"
  },
  {
    id: "ORD-2025-005",
    clientName: "Camille Leroy",
    clientEmail: "camille.leroy@studio.design",
    items: "Tablette graphique pro, Stylet x2",
    amount: 679.99,
    status: "en attente",
    date: "2025-05-14"
  },
  {
    id: "ORD-2025-006",
    clientName: "Thomas Bernard",
    clientEmail: "thomas.b@gmail.com",
    items: "Station d'accueil Thunderbolt 4",
    amount: 189.50,
    status: "livré",
    date: "2025-05-15"
  },
  {
    id: "ORD-2025-007",
    clientName: "Inès Girard",
    clientEmail: "ines.girard@orange.fr",
    items: "Microphone podcast USB + Bras articulé",
    amount: 115.00,
    status: "en attente",
    date: "2025-05-15"
  }
];

// State Store
let orders = [];
let currentFilter = "all";
let searchQuery = "";
let currentSort = "date-desc";

// DOM Elements
const ordersTableBody = document.getElementById("orders-table-body");
const emptyState = document.getElementById("empty-state");
const filteredCountEl = document.getElementById("filtered-count");
const searchInput = document.getElementById("search-input");
const clearSearchBtn = document.getElementById("clear-search");
const sortSelect = document.getElementById("sort-select");
const filterTabs = document.querySelectorAll(".filter-tab");

// KPI Elements
const statTotalOrders = document.getElementById("stat-total-orders");
const statTotalRevenue = document.getElementById("stat-total-revenue");
const statAvgOrder = document.getElementById("stat-avg-order");
const statPendingOrders = document.getElementById("stat-pending-orders");
const statPendingAmount = document.getElementById("stat-pending-amount");
const statDeliveredOrders = document.getElementById("stat-delivered-orders");
const statDeliveredRate = document.getElementById("stat-delivered-rate");
const statCancelledOrders = document.getElementById("stat-cancelled-orders");
const statCancelledAmount = document.getElementById("stat-cancelled-amount");

// Modal Elements
const modal = document.getElementById("order-modal");
const modalTitle = document.getElementById("modal-title");
const orderForm = document.getElementById("order-form");
const btnOpenModal = document.getElementById("btn-open-modal");
const btnCloseModal = document.getElementById("btn-close-modal");
const btnCancelModal = document.getElementById("btn-cancel-modal");
const emptyAddBtn = document.getElementById("empty-add-btn");
const formOrderId = document.getElementById("form-order-id");
const clientNameInput = document.getElementById("client-name");
const clientEmailInput = document.getElementById("client-email");
const orderItemsInput = document.getElementById("order-items");
const orderAmountInput = document.getElementById("order-amount");
const orderStatusInput = document.getElementById("order-status");
const orderDateInput = document.getElementById("order-date");

// Persistence helpers
function loadOrders() {
  const saved = localStorage.getItem("orderflow_data_v1");
  if (saved) {
    try {
      orders = JSON.parse(saved);
    } catch (e) {
      orders = [...INITIAL_ORDERS];
    }
  } else {
    orders = [...INITIAL_ORDERS];
    saveOrders();
  }
}

function saveOrders() {
  localStorage.setItem("orderflow_data_v1", JSON.stringify(orders));
}

// Currency Formatter
function formatMoney(amount) {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 2
  }).format(amount);
}

// Date Formatter
function formatDate(dateStr) {
  if (!dateStr) return "-";
  const date = new Date(dateStr);
  return new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
}

// Update KPI Summary
function updateMetrics() {
  const total = orders.length;
  const delivered = orders.filter(o => o.status === 'livré');
  const pending = orders.filter(o => o.status === 'en attente');
  const cancelled = orders.filter(o => o.status === 'annulé');

  // Revenue calculation excludes cancelled orders
  const totalRevenue = orders
    .filter(o => o.status !== 'annulé')
    .reduce((sum, o) => sum + Number(o.amount || 0), 0);

  const pendingRevenue = pending.reduce((sum, o) => sum + Number(o.amount || 0), 0);
  const cancelledRevenue = cancelled.reduce((sum, o) => sum + Number(o.amount || 0), 0);

  const activeCount = orders.filter(o => o.status !== 'annulé').length;
  const avgOrder = activeCount > 0 ? totalRevenue / activeCount : 0;
  const deliveredRate = total > 0 ? Math.round((delivered.length / total) * 100) : 0;

  statTotalOrders.textContent = total;
  statTotalRevenue.textContent = formatMoney(totalRevenue);
  statAvgOrder.textContent = `Panier moyen : ${formatMoney(avgOrder)}`;
  
  statPendingOrders.textContent = pending.length;
  statPendingAmount.textContent = `${formatMoney(pendingRevenue)} à honorer`;
  
  statDeliveredOrders.textContent = delivered.length;
  statDeliveredRate.textContent = `Taux de succès : ${deliveredRate}%`;
  
  statCancelledOrders.textContent = cancelled.length;
  statCancelledAmount.textContent = `${formatMoney(cancelledRevenue)} annulés`;
}

// Status Badge HTML
function getStatusBadge(status, orderId) {
  let badgeConfig = {
    'en attente': {
      label: 'En attente',
      bg: 'bg-amber-50',
      text: 'text-amber-700',
      border: 'border-amber-200',
      dot: 'bg-amber-500'
    },
    'livré': {
      label: 'Livré',
      bg: 'bg-emerald-50',
      text: 'text-emerald-700',
      border: 'border-emerald-200',
      dot: 'bg-emerald-500'
    },
    'annulé': {
      label: 'Annulé',
      bg: 'bg-rose-50',
      text: 'text-rose-700',
      border: 'border-rose-200',
      dot: 'bg-rose-500'
    }
  };

  const config = badgeConfig[status] || badgeConfig['en attente'];

  return `
    <div class="relative inline-block">
      <select 
        onchange="handleStatusChange('${orderId}', this.value)"
        class="badge-status text-xs font-semibold px-2.5 py-1 rounded-full cursor-pointer border ${config.border} ${config.bg} ${config.text} focus:outline-none focus:ring-2 focus:ring-indigo-400 appearance-none pr-6">
        <option value="en attente" ${status === 'en attente' ? 'selected' : ''}>⏳ En attente</option>
        <option value="livré" ${status === 'livré' ? 'selected' : ''}>✅ Livré</option>
        <option value="annulé" ${status === 'annulé' ? 'selected' : ''}>❌ Annulé</option>
      </select>
      <i data-lucide="chevron-down" class="w-3 h-3 absolute right-2 top-2 pointer-events-none ${config.text}"></i>
    </div>
  `;
}

// Render Orders Table
function renderOrders() {
  let filtered = orders.filter(order => {
    // Status filter
    const matchStatus = currentFilter === 'all' || order.status.toLowerCase() === currentFilter.toLowerCase();
    
    // Search filter
    const query = searchQuery.trim().toLowerCase();
    const matchSearch = !query || 
      order.clientName.toLowerCase().includes(query) ||
      (order.clientEmail && order.clientEmail.toLowerCase().includes(query)) ||
      order.id.toLowerCase().includes(query) ||
      order.items.toLowerCase().includes(query);

    return matchStatus && matchSearch;
  });

  // Sorting
  filtered.sort((a, b) => {
    if (currentSort === 'date-desc') return new Date(b.date) - new Date(a.date);
    if (currentSort === 'date-asc') return new Date(a.date) - new Date(b.date);
    if (currentSort === 'amount-desc') return Number(b.amount) - Number(a.amount);
    if (currentSort === 'amount-asc') return Number(a.amount) - Number(b.amount);
    if (currentSort === 'name-asc') return a.clientName.localeCompare(b.clientName);
    return 0;
  });

  filteredCountEl.textContent = filtered.length;

  if (filtered.length === 0) {
    ordersTableBody.innerHTML = '';
    emptyState.classList.remove('hidden');
  } else {
    emptyState.classList.add('hidden');
    ordersTableBody.innerHTML = filtered.map(order => {
      return `
        <tr class="hover:bg-slate-50/80 transition-colors group">
          <td class="py-3.5 px-6 whitespace-nowrap">
            <div class="font-semibold text-slate-900">${order.id}</div>
            <div class="text-xs text-slate-400">${formatDate(order.date)}</div>
          </td>
          <td class="py-3.5 px-6 whitespace-nowrap">
            <div class="font-medium text-slate-900">${escapeHTML(order.clientName)}</div>
            <div class="text-xs text-slate-400">${order.clientEmail ? escapeHTML(order.clientEmail) : '<span class="italic">Non renseigné</span>'}</div>
          </td>
          <td class="py-3.5 px-6">
            <div class="text-slate-700 max-w-xs truncate font-normal" title="${escapeHTML(order.items)}">
              ${escapeHTML(order.items)}
            </div>
          </td>
          <td class="py-3.5 px-6 whitespace-nowrap text-right font-bold text-slate-900">
            ${formatMoney(order.amount)}
          </td>
          <td class="py-3.5 px-6 whitespace-nowrap text-center">
            ${getStatusBadge(order.status, order.id)}
          </td>
          <td class="py-3.5 px-6 whitespace-nowrap text-right text-xs">
            <div class="flex items-center justify-end gap-1.5 opacity-90 group-hover:opacity-100">
              <button onclick="openEditModal('${order.id}')" title="Modifier" class="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition">
                <i data-lucide="edit-3" class="w-4 h-4"></i>
              </button>
              <button onclick="deleteOrder('${order.id}')" title="Supprimer" class="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition">
                <i data-lucide="trash-2" class="w-4 h-4"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  updateMetrics();
  lucide.createIcons();
}

// Escape HTML utility to prevent XSS
function escapeHTML(str) {
  if (!str) return "";
  return str.replace(/[&<>'"/]/g, tag => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    "'": '&#39;',
    '"': '&quot;',
    '/': '&#x2F;'
  }[tag] || tag));
}

// Quick status change from table dropdown
window.handleStatusChange = function(id, newStatus) {
  const order = orders.find(o => o.id === id);
  if (order) {
    order.status = newStatus;
    saveOrders();
    renderOrders();
    showToast(`Commande ${id} passée en statut « ${newStatus} »`, 'info');
  }
};

// Delete order
window.deleteOrder = function(id) {
  const order = orders.find(o => o.id === id);
  if (!order) return;
  
  if (confirm(`Confirmez-vous la suppression de la commande ${id} de ${order.clientName} ?`)) {
    orders = orders.filter(o => o.id !== id);
    saveOrders();
    renderOrders();
    showToast(`Commande ${id} supprimée avec succès`, 'danger');
  }
};

// Open Modal for Edit
window.openEditModal = function(id) {
  const order = orders.find(o => o.id === id);
  if (!order) return;

  modalTitle.textContent = `Modifier ${order.id}`;
  formOrderId.value = order.id;
  clientNameInput.value = order.clientName;
  clientEmailInput.value = order.clientEmail || "";
  orderItemsInput.value = order.items;
  orderAmountInput.value = order.amount;
  orderStatusInput.value = order.status;
  orderDateInput.value = order.date || new Date().toISOString().split('T')[0];

  modal.classList.remove('hidden');
  clientNameInput.focus();
};

// Open Modal for Creation
function openCreateModal() {
  modalTitle.textContent = "Nouvelle Commande";
  orderForm.reset();
  formOrderId.value = "";
  orderDateInput.value = new Date().toISOString().split('T')[0];
  orderStatusInput.value = "en attente";
  modal.classList.remove('hidden');
  clientNameInput.focus();
}

function closeModal() {
  modal.classList.add('hidden');
  orderForm.reset();
}

// Handle Add / Edit Submission
orderForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const id = formOrderId.value;
  const clientName = clientNameInput.value.trim();
  const clientEmail = clientEmailInput.value.trim();
  const items = orderItemsInput.value.trim();
  const amount = parseFloat(orderAmountInput.value) || 0;
  const status = orderStatusInput.value;
  const date = orderDateInput.value || new Date().toISOString().split('T')[0];

  if (!clientName || !items) {
    showToast('Veuillez remplir les champs obligatoires.', 'danger');
    return;
  }

  if (id) {
    // Editing existing
    const index = orders.findIndex(o => o.id === id);
    if (index !== -1) {
      orders[index] = { ...orders[index], clientName, clientEmail, items, amount, status, date };
      showToast(`Commande ${id} mise à jour !`, 'success');
    }
  } else {
    // Generate unique ID
    const nextNum = (orders.length + 1).toString().padStart(3, '0');
    const newId = `ORD-2025-${nextNum}-${Math.floor(100 + Math.random() * 900)}`;
    const newOrder = {
      id: newId,
      clientName,
      clientEmail,
      items,
      amount,
      status,
      date
    };
    orders.unshift(newOrder);
    showToast(`Nouvelle commande ${newId} ajoutée !`, 'success');
  }

  saveOrders();
  renderOrders();
  closeModal();
});

// Search event
searchInput.addEventListener('input', (e) => {
  searchQuery = e.target.value;
  if (searchQuery.length > 0) {
    clearSearchBtn.classList.remove('hidden');
  } else {
    clearSearchBtn.classList.add('hidden');
  }
  renderOrders();
});

clearSearchBtn.addEventListener('click', () => {
  searchInput.value = '';
  searchQuery = '';
  clearSearchBtn.classList.add('hidden');
  renderOrders();
});

// Filter Tabs
filterTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    filterTabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    currentFilter = tab.dataset.status;
    renderOrders();
  });
});

// Sort Change
sortSelect.addEventListener('change', (e) => {
  currentSort = e.target.value;
  renderOrders();
});

// Export CSV
document.getElementById('btn-export').addEventListener('click', () => {
  if (orders.length === 0) {
    showToast('Aucune donnée à exporter.', 'info');
    return;
  }

  let csvContent = 'data:text/csv;charset=utf-8,﻿';
  csvContent += 'ID;Date;Client;Email;Articles;Montant EUR;Statut\n';

  orders.forEach(o => {
    const row = [
      `"${o.id}"`,
      `"${o.date}"`,
      `"${(o.clientName || '').replace(/"/g, '""')}"`,
      `"${(o.clientEmail || '').replace(/"/g, '""')}"`,
      `"${(o.items || '').replace(/"/g, '""')}"`,
      `"${o.amount}"`,
      `"${o.status}"`
    ].join(';');
    csvContent += row + '\n';
  });

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `commandes_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  showToast('Fichier CSV généré avec succès !', 'success');
});

// Reset Data to sample
document.getElementById('btn-reset-data').addEventListener('click', () => {
  if (confirm('Voulez-vous restaurer les commandes de démonstration ?')) {
    orders = [...INITIAL_ORDERS];
    saveOrders();
    renderOrders();
    showToast('Données de démonstration réinitialisées.', 'info');
  }
});

// Toast Notification Helper
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast-enter pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg text-sm font-medium border text-white transition-all transform`;
  
  if (type === 'success') {
    toast.className += ' bg-emerald-600 border-emerald-500';
  } else if (type === 'danger') {
    toast.className += ' bg-rose-600 border-rose-500';
  } else {
    toast.className += ' bg-slate-900 border-slate-800';
  }

  toast.innerHTML = `<span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}

// Modal event listeners
btnOpenModal.addEventListener('click', openCreateModal);
emptyAddBtn.addEventListener('click', openCreateModal);
btnCloseModal.addEventListener('click', closeModal);
btnCancelModal.addEventListener('click', closeModal);

modal.addEventListener('click', (e) => {
  if (e.target === modal) closeModal();
});

// Initialization
loadOrders();
renderOrders();
