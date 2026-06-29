// Vehicle Spare Parts Management System - Client Application Logic

// API Endpoints Mapping
const API = {
    parts: '/api/parts',
    categories: '/api/categories',
    suppliers: '/api/suppliers',
    orders: '/api/orders'
};

// Application State
const state = {
    activeTab: 'dashboard',
    parts: [],
    categories: [],
    suppliers: [],
    orders: [],
    cart: [],
    editingPartId: null,
    editingSupplierId: null,
    editingCategoryId: null,
    charts: {} // Store Chart instances
};

// Initialize Application on DOM Content Loaded
document.addEventListener('DOMContentLoaded', () => {
    initApp();
});

function initApp() {
    setupTabNavigation();
    setupEventListeners();
    
    // Load initial data
    loadCommonData().then(() => {
        switchTab('dashboard'); // Start on dashboard
    });
}

// -------------------------------------------------------------
// NAVIGATION & ROUTING
// -------------------------------------------------------------
function setupTabNavigation() {
    const navItems = document.querySelectorAll('.sidebar .nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            const tabName = item.getAttribute('data-tab');
            if (tabName) {
                switchTab(tabName);
            }
        });
    });
}

function switchTab(tabId) {
    state.activeTab = tabId;
    
    // Update active class on Sidebar
    document.querySelectorAll('.sidebar .nav-item').forEach(item => {
        if (item.getAttribute('data-tab') === tabId) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });

    // Update visibility of main panels
    document.querySelectorAll('.tab-content').forEach(panel => {
        if (panel.id === `tab-${tabId}`) {
            panel.classList.add('active');
        } else {
            panel.classList.remove('active');
        }
    });

    // Update Header titles
    const headerTitle = document.getElementById('current-tab-title');
    const headerDesc = document.getElementById('current-tab-desc');
    
    if (tabId === 'dashboard') {
        headerTitle.textContent = 'Dashboard Overview';
        headerDesc.textContent = 'Inventory status, low stock notifications, and overall sales trends.';
        loadDashboardData();
    } else if (tabId === 'inventory') {
        headerTitle.textContent = 'Spare Parts Inventory';
        headerDesc.textContent = 'Full catalog of available automotive parts, price lists, and stock levels.';
        loadInventoryData();
    } else if (tabId === 'orders') {
        headerTitle.textContent = 'Checkout Sales & Billing';
        headerDesc.textContent = 'Process customer purchases, deduct stock items, and issue invoices.';
        loadOrdersData();
    } else if (tabId === 'suppliers') {
        headerTitle.textContent = 'Suppliers Registry';
        headerDesc.textContent = 'Directory of partner distributors, manufacturers, and contact details.';
        loadSuppliersData();
    } else if (tabId === 'categories') {
        headerTitle.textContent = 'Inventory Category Classifications';
        headerDesc.textContent = 'Configure division groups for mechanical components and electronics.';
        loadCategoriesData();
    }
}

// -------------------------------------------------------------
// DATA LOADING SERVICES (FETCH APIS)
// -------------------------------------------------------------
async function loadCommonData() {
    try {
        const [cats, sups] = await Promise.all([
            fetch(API.categories).then(res => res.json()),
            fetch(API.suppliers).then(res => res.json())
        ]);
        state.categories = cats;
        state.suppliers = sups;
        
        populateCategoryDropdowns();
        populateSupplierDropdowns();
    } catch (err) {
        console.error("Error loading category/supplier options", err);
        showToast("Database connection issue. Check MySQL Workbench.", "error");
    }
}

async function loadDashboardData() {
    try {
        // Fetch dashboard stats from backend
        const stats = await fetch(`${API.orders}/dashboard-stats`).then(res => res.json());
        
        // Update stats widgets
        document.getElementById('stat-total-parts').textContent = stats.totalParts;
        document.getElementById('stat-low-stock').textContent = stats.lowStockParts;
        document.getElementById('badge-low-stock-count').textContent = `${stats.lowStockParts} Alerts`;
        document.getElementById('stat-revenue').textContent = `$${parseFloat(stats.totalRevenue).toFixed(2)}`;
        document.getElementById('stat-total-orders').textContent = stats.totalOrders;

        // Visual alerts for low stock count
        const lowStockCard = document.getElementById('stat-low-stock').closest('.stat-card');
        if (stats.lowStockParts > 0) {
            lowStockCard.classList.add('danger');
            document.getElementById('stat-low-stock-icon').style.animation = 'pulseGlow 2s infinite';
        } else {
            lowStockCard.classList.remove('danger');
            document.getElementById('stat-low-stock-icon').style.animation = 'none';
        }

        // Fetch low stock list
        const lowStockParts = await fetch(`${API.parts}/low-stock`).then(res => res.json());
        renderDashboardLowStock(lowStockParts);

        // Fetch all orders & parts to update tables and charts
        const [ordersList, partsList] = await Promise.all([
            fetch(API.orders).then(res => res.json()),
            fetch(API.parts).then(res => res.json())
        ]);
        
        state.orders = ordersList;
        state.parts = partsList;

        renderDashboardRecentOrders(ordersList.slice(0, 5));
        renderDashboardCharts();
    } catch (err) {
        console.error("Dashboard failed to load stats", err);
        showToast("Failed to reload dashboard stats.", "error");
    }
}

async function loadInventoryData() {
    try {
        const query = document.getElementById('inventory-search').value;
        let url = API.parts;
        if (query) {
            url = `${API.parts}/search?query=${encodeURIComponent(query)}`;
        }
        
        const parts = await fetch(url).then(res => res.json());
        state.parts = parts;
        
        filterAndRenderInventory();
    } catch (err) {
        console.error("Inventory ledger loading failed", err);
        showToast("Error retrieving inventory records.", "error");
    }
}

async function loadOrdersData() {
    try {
        const [parts, orders] = await Promise.all([
            fetch(API.parts).then(res => res.json()),
            fetch(API.orders).then(res => res.json())
        ]);
        state.parts = parts;
        state.orders = orders;

        populateCheckoutPartDropdown();
        renderOrdersHistoryTable();
    } catch (err) {
        console.error("Orders information load error", err);
        showToast("Error retrieving orders history data.", "error");
    }
}

async function loadSuppliersData() {
    try {
        const sups = await fetch(API.suppliers).then(res => res.json());
        state.suppliers = sups;
        renderSuppliersGrid();
    } catch (err) {
        console.error("Supplier database error", err);
        showToast("Error retrieving suppliers data.", "error");
    }
}

async function loadCategoriesData() {
    try {
        const cats = await fetch(API.categories).then(res => res.json());
        state.categories = cats;
        renderCategoriesTable();
    } catch (err) {
        console.error("Categories database error", err);
        showToast("Error retrieving categories data.", "error");
    }
}

// -------------------------------------------------------------
// COMPONENT RENDERING METHODS
// -------------------------------------------------------------
function populateCategoryDropdowns() {
    const filters = ['filter-category', 'part-category'];
    filters.forEach(id => {
        const select = document.getElementById(id);
        if (!select) return;
        
        // Save initial option (like "All Categories")
        const firstOpt = select.options[0];
        select.innerHTML = '';
        select.appendChild(firstOpt);
        
        state.categories.forEach(cat => {
            const opt = document.createElement('option');
            opt.value = cat.id;
            opt.textContent = cat.name;
            select.appendChild(opt);
        });
    });
}

function populateSupplierDropdowns() {
    const select = document.getElementById('part-supplier');
    if (!select) return;
    
    const firstOpt = select.options[0];
    select.innerHTML = '';
    select.appendChild(firstOpt);
    
    state.suppliers.forEach(sup => {
        const opt = document.createElement('option');
        opt.value = sup.id;
        opt.textContent = sup.name;
        select.appendChild(opt);
    });
}

function populateCheckoutPartDropdown() {
    const select = document.getElementById('checkout-part-select');
    if (!select) return;
    
    select.innerHTML = '<option value="">Select a part...</option>';
    
    state.parts.forEach(part => {
        // Only show parts that have stock quantity > 0
        if (part.stockQuantity > 0) {
            const opt = document.createElement('option');
            opt.value = part.id;
            opt.textContent = `${part.partNumber} - ${part.name} ($${part.price} | Stock: ${part.stockQuantity})`;
            select.appendChild(opt);
        }
    });
}

// 1. Dashboard Renderers
function renderDashboardLowStock(parts) {
    const tbody = document.querySelector('#dashboard-low-stock-table tbody');
    tbody.innerHTML = '';
    
    if (parts.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" class="text-muted" style="text-align: center;">All items are well stocked!</td></tr>`;
        return;
    }
    
    parts.forEach(part => {
        const tr = document.createElement('tr');
        const badgeClass = part.stockQuantity === 0 ? 'badge-danger' : 'badge-warning';
        const stockStatus = part.stockQuantity === 0 ? 'Out of Stock' : `${part.stockQuantity} Left`;
        
        tr.innerHTML = `
            <td><strong style="color: white;">${part.partNumber}</strong></td>
            <td>${part.name}</td>
            <td><span class="badge ${badgeClass}">${stockStatus}</span></td>
            <td>${part.lowStockThreshold} Units</td>
        `;
        tbody.appendChild(tr);
    });
}

function renderDashboardRecentOrders(orders) {
    const tbody = document.querySelector('#dashboard-recent-orders-table tbody');
    tbody.innerHTML = '';
    
    if (orders.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" class="text-muted" style="text-align: center;">No transactions found.</td></tr>`;
        return;
    }
    
    orders.forEach(ord => {
        const tr = document.createElement('tr');
        const orderDate = new Date(ord.orderDate).toLocaleString();
        
        tr.innerHTML = `
            <td><strong style="color: var(--primary);">#ORD-${ord.id}</strong></td>
            <td>${ord.customerName}</td>
            <td>$${parseFloat(ord.totalAmount).toFixed(2)}</td>
            <td style="font-size: 0.8rem; color: var(--text-muted);">${orderDate}</td>
        `;
        tbody.appendChild(tr);
    });
}

function renderDashboardCharts() {
    // Destroy existing charts to avoid memory leaks
    if (state.charts.catChart) state.charts.catChart.destroy();
    if (state.charts.revChart) state.charts.revChart.destroy();

    // 1. Stock quantity by Category
    const categoryLabels = [];
    const categoryQuantities = [];
    
    state.categories.forEach(cat => {
        categoryLabels.push(cat.name);
        // Find parts in this category and sum their stock
        const totalStock = state.parts
            .filter(p => p.category && p.category.id === cat.id)
            .reduce((sum, p) => sum + p.stockQuantity, 0);
        categoryQuantities.push(totalStock);
    });

    const ctxCat = document.getElementById('categoryChart').getContext('2d');
    state.charts.catChart = new Chart(ctxCat, {
        type: 'bar',
        data: {
            labels: categoryLabels,
            datasets: [{
                label: 'Stock Quantity',
                data: categoryQuantities,
                backgroundColor: 'rgba(99, 102, 241, 0.65)',
                borderColor: '#6366f1',
                borderWidth: 1.5,
                borderRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: { backgroundColor: '#121826', titleColor: '#6366f1', bodyColor: '#ffffff' }
            },
            scales: {
                x: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#94a3b8' } },
                y: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#94a3b8' } }
            }
        }
    });

    // 2. Sales Share by Category (Pie chart based on order item sales)
    const categorySales = new Array(state.categories.length).fill(0);
    state.orders.forEach(ord => {
        if (ord.orderItems) {
            ord.orderItems.forEach(item => {
                if (item.sparePart && item.sparePart.category) {
                    const catIndex = state.categories.findIndex(c => c.id === item.sparePart.category.id);
                    if (catIndex !== -1) {
                        categorySales[catIndex] += parseFloat(item.subtotal);
                    }
                }
            });
        }
    });

    const ctxRev = document.getElementById('revenuePieChart').getContext('2d');
    state.charts.revChart = new Chart(ctxRev, {
        type: 'doughnut',
        data: {
            labels: categoryLabels.filter((_, idx) => categorySales[idx] > 0),
            datasets: [{
                data: categorySales.filter(val => val > 0),
                backgroundColor: [
                    '#6366f1', '#10b981', '#f59e0b', '#ec4899', '#3b82f6', '#8b5cf6', '#ef4444'
                ],
                borderWidth: 2,
                borderColor: '#121826'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'bottom', labels: { color: '#94a3b8', font: { size: 10 } } },
                tooltip: {
                    backgroundColor: '#121826',
                    callbacks: {
                        label: function(context) {
                            return `${context.label}: $${parseFloat(context.raw).toFixed(2)}`;
                        }
                    }
                }
            }
        }
    });
}

// 2. Inventory Renderers
function filterAndRenderInventory() {
    const categoryId = document.getElementById('filter-category').value;
    const stockStatus = document.getElementById('filter-stock').value;
    
    let filteredParts = [...state.parts];
    
    // Filter Category
    if (categoryId) {
        filteredParts = filteredParts.filter(p => p.category && p.category.id === parseInt(categoryId));
    }
    
    // Filter Stock Status
    if (stockStatus === 'low') {
        filteredParts = filteredParts.filter(p => p.stockQuantity <= p.lowStockThreshold && p.stockQuantity > 0);
    } else if (stockStatus === 'out') {
        filteredParts = filteredParts.filter(p => p.stockQuantity === 0);
    }
    
    renderInventoryTable(filteredParts);
}

function renderInventoryTable(parts) {
    const tbody = document.querySelector('#inventory-table tbody');
    tbody.innerHTML = '';
    
    if (parts.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" class="text-muted" style="text-align: center;">No parts found in inventory ledger.</td></tr>`;
        return;
    }
    
    parts.forEach(part => {
        const tr = document.createElement('tr');
        
        // Stock Badge
        let stockBadge = '';
        if (part.stockQuantity === 0) {
            stockBadge = `<span class="badge badge-danger">Out of Stock</span>`;
        } else if (part.stockQuantity <= part.lowStockThreshold) {
            stockBadge = `<span class="badge badge-warning">${part.stockQuantity} (Low Stock)</span>`;
        } else {
            stockBadge = `<span class="badge badge-success">${part.stockQuantity} Available</span>`;
        }
        
        const categoryName = part.category ? part.category.name : '<span class="text-dim">Unassigned</span>';
        const supplierName = part.supplier ? part.supplier.name : '<span class="text-dim">None</span>';
        const compat = part.vehicleCompatibility || '<span class="text-dim">Universal</span>';

        tr.innerHTML = `
            <td><strong style="color: white;">${part.partNumber}</strong></td>
            <td>
                <div style="font-weight: 600; color: white;">${part.name}</div>
                <div style="font-size: 0.75rem; color: var(--text-muted); max-width: 250px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${part.description || ''}</div>
            </td>
            <td>${categoryName}</td>
            <td>${stockBadge}</td>
            <td><strong style="color: #cbd5e1;">$${parseFloat(part.price).toFixed(2)}</strong></td>
            <td><span style="font-size: 0.82rem; color: var(--text-muted);">${compat}</span></td>
            <td>${supplierName}</td>
            <td style="text-align: right;">
                <div class="actions-cell" style="justify-content: flex-end;">
                    <button class="btn-icon adjust" onclick="openAdjustStockModal(${part.id})" title="Adjust Stock Quantity">
                        <i class="fa-solid fa-calculator"></i>
                    </button>
                    <button class="btn-icon edit" onclick="editPart(${part.id})" title="Edit Part Details">
                        <i class="fa-solid fa-pen-to-square"></i>
                    </button>
                    <button class="btn-icon delete" onclick="deletePart(${part.id})" title="Delete Part">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// 3. Orders / Checkout Renderers
function renderCart() {
    const container = document.getElementById('cart-items-container');
    const emptyText = document.getElementById('cart-empty-text');
    
    // Clear previous items except the empty placeholder
    container.innerHTML = '';
    
    if (state.cart.length === 0) {
        container.appendChild(emptyText);
        document.getElementById('cart-grand-total').textContent = '$0.00';
        return;
    }
    
    let grandTotal = 0;
    
    state.cart.forEach((item, index) => {
        const div = document.createElement('div');
        div.className = 'cart-item';
        
        const subtotal = parseFloat(item.price) * item.quantity;
        grandTotal += subtotal;
        
        div.innerHTML = `
            <div class="cart-item-details">
                <div class="cart-item-title">${item.name}</div>
                <div class="cart-item-subtitle">${item.partNumber} • $${parseFloat(item.price).toFixed(2)} each</div>
            </div>
            <div class="cart-item-qty">
                <button type="button" class="btn-icon" onclick="adjustCartQty(${index}, -1)"><i class="fa-solid fa-minus"></i></button>
                <span style="font-weight: 600; min-width: 25px; text-align: center; color: white;">${item.quantity}</span>
                <button type="button" class="btn-icon" onclick="adjustCartQty(${index}, 1)"><i class="fa-solid fa-plus"></i></button>
            </div>
            <div class="cart-item-subtotal">$${subtotal.toFixed(2)}</div>
            <button type="button" class="btn-icon delete" onclick="removeFromCart(${index})" style="height: 32px; width: 32px;">
                <i class="fa-solid fa-xmark"></i>
            </button>
        `;
        container.appendChild(div);
    });
    
    document.getElementById('cart-grand-total').textContent = `$${grandTotal.toFixed(2)}`;
}

function renderOrdersHistoryTable() {
    const tbody = document.querySelector('#orders-history-table tbody');
    tbody.innerHTML = '';
    
    if (state.orders.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="text-muted" style="text-align: center;">No invoices generated yet.</td></tr>`;
        return;
    }
    
    state.orders.forEach(ord => {
        const tr = document.createElement('tr');
        const orderDate = new Date(ord.orderDate).toLocaleString();
        
        tr.innerHTML = `
            <td><strong style="color: var(--primary);">#ORD-${ord.id}</strong></td>
            <td>
                <div style="font-weight: 600; color: white;">${ord.customerName}</div>
                <div style="font-size: 0.75rem; color: var(--text-muted);">${ord.customerPhone || 'No Phone'}</div>
            </td>
            <td><strong style="color: var(--success);">$${parseFloat(ord.totalAmount).toFixed(2)}</strong></td>
            <td style="font-size: 0.82rem; color: var(--text-muted);">${orderDate}</td>
            <td style="text-align: right;">
                <button class="btn-icon edit" onclick="viewInvoice(${ord.id})" title="Print/View Invoice Receipt">
                    <i class="fa-solid fa-file-invoice-dollar"></i>
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// 4. Suppliers Renderers
function renderSuppliersGrid() {
    const container = document.getElementById('suppliers-container');
    container.innerHTML = '';
    
    if (state.suppliers.length === 0) {
        container.innerHTML = `<div style="grid-column: 1/-1; text-align: center;" class="text-muted">No suppliers registered in system.</div>`;
        return;
    }
    
    state.suppliers.forEach(sup => {
        const card = document.createElement('div');
        card.className = 'supplier-card';
        
        // Supplier details variables
        const initials = sup.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
        
        card.innerHTML = `
            <div class="supplier-card-header">
                <div class="supplier-avatar">${initials}</div>
                <div class="supplier-card-title" style="flex-grow: 1; margin-left: 12px;">
                    <h3>${sup.name}</h3>
                    <p>Manager: ${sup.contactPerson || 'N/A'}</p>
                </div>
            </div>
            <div class="supplier-details">
                <div class="supplier-detail-item">
                    <i class="fa-solid fa-phone"></i>
                    <span>${sup.phone || 'No Phone Record'}</span>
                </div>
                <div class="supplier-detail-item">
                    <i class="fa-solid fa-envelope"></i>
                    <span>${sup.email || 'No Email Record'}</span>
                </div>
                <div class="supplier-detail-item">
                    <i class="fa-solid fa-location-dot"></i>
                    <span style="font-size: 0.78rem;">${sup.address || 'No Address Record'}</span>
                </div>
            </div>
            <div class="supplier-actions">
                <button class="btn-icon edit" onclick="editSupplier(${sup.id})" title="Edit Supplier"><i class="fa-solid fa-pen-to-square"></i></button>
                <button class="btn-icon delete" onclick="deleteSupplier(${sup.id})" title="Delete Supplier"><i class="fa-solid fa-trash-can"></i></button>
            </div>
        `;
        container.appendChild(card);
    });
}

// 5. Categories Renderers
function renderCategoriesTable() {
    const tbody = document.querySelector('#categories-table tbody');
    tbody.innerHTML = '';
    
    if (state.categories.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" class="text-muted" style="text-align: center;">No categories configured.</td></tr>`;
        return;
    }
    
    state.categories.forEach(cat => {
        const tr = document.createElement('tr');
        
        tr.innerHTML = `
            <td>#${cat.id}</td>
            <td><strong style="color: white;">${cat.name}</strong></td>
            <td><span style="color: var(--text-muted); font-size: 0.85rem;">${cat.description || 'No description provided.'}</span></td>
            <td style="text-align: right;">
                <div class="actions-cell" style="justify-content: flex-end;">
                    <button class="btn-icon edit" onclick="editCategory(${cat.id})" title="Edit Category"><i class="fa-solid fa-pen-to-square"></i></button>
                    <button class="btn-icon delete" onclick="deleteCategory(${cat.id})" title="Delete Category"><i class="fa-solid fa-trash-can"></i></button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// -------------------------------------------------------------
// EVENT HANDLERS & OPERATIONS
// -------------------------------------------------------------
function setupEventListeners() {
    // Quick Actions Header buttons
    document.getElementById('btn-quick-order').addEventListener('click', () => switchTab('orders'));
    document.getElementById('btn-quick-part').addEventListener('click', () => openPartModal());

    // Modal Control: Close buttons
    document.getElementById('btn-close-part-modal').addEventListener('click', () => closeModal('part'));
    document.getElementById('btn-cancel-part').addEventListener('click', () => closeModal('part'));
    
    document.getElementById('btn-close-adjust-modal').addEventListener('click', () => closeModal('stock-adjust'));
    document.getElementById('btn-cancel-adjust').addEventListener('click', () => closeModal('stock-adjust'));
    
    document.getElementById('btn-close-supplier-modal').addEventListener('click', () => closeModal('supplier'));
    document.getElementById('btn-cancel-supplier').addEventListener('click', () => closeModal('supplier'));

    document.getElementById('btn-close-invoice-modal').addEventListener('click', () => closeModal('invoice'));
    document.getElementById('btn-close-invoice-view').addEventListener('click', () => closeModal('invoice'));
    document.getElementById('btn-print-invoice').addEventListener('click', () => window.print());

    // Modal triggers
    document.getElementById('btn-add-part').addEventListener('click', () => openPartModal());
    document.getElementById('btn-add-supplier').addEventListener('click', () => openSupplierModal());

    // Search and filters for Inventory
    document.getElementById('inventory-search').addEventListener('input', debounce(() => loadInventoryData(), 300));
    document.getElementById('filter-category').addEventListener('change', () => filterAndRenderInventory());
    document.getElementById('filter-stock').addEventListener('change', () => filterAndRenderInventory());

    // Forms submissions
    document.getElementById('part-form').addEventListener('submit', handlePartFormSubmit);
    document.getElementById('supplier-form').addEventListener('submit', handleSupplierFormSubmit);
    document.getElementById('category-form').addEventListener('submit', handleCategoryFormSubmit);
    document.getElementById('stock-adjust-form').addEventListener('submit', handleStockAdjustSubmit);

    // Sales Order Checkout operations
    document.getElementById('btn-add-to-cart').addEventListener('click', addPartToCart);
    document.getElementById('order-form').addEventListener('submit', handleOrderCheckoutSubmit);
    
    // Cancel editing categories
    document.getElementById('btn-category-cancel').addEventListener('click', cancelCategoryEdit);

    // Adjustment buttons in stock adjustment modal
    document.getElementById('btn-adjust-minus').addEventListener('click', () => {
        const input = document.getElementById('adjust-quantity');
        input.value = parseInt(input.value || 0) - 1;
    });
    document.getElementById('btn-adjust-plus').addEventListener('click', () => {
        const input = document.getElementById('adjust-quantity');
        input.value = parseInt(input.value || 0) + 1;
    });
}

// -------------------------------------------------------------
// SPA FORM SUBMISSIONS (CRUD ENDPOINTS CRUD)
// -------------------------------------------------------------

// A. Part Form
function openPartModal(part = null) {
    const form = document.getElementById('part-form');
    form.reset();
    
    const title = document.getElementById('part-modal-title');
    
    if (part) {
        title.textContent = 'Edit Spare Part details';
        state.editingPartId = part.id;
        
        document.getElementById('part-id').value = part.id;
        document.getElementById('part-number').value = part.partNumber;
        document.getElementById('part-name').value = part.name;
        document.getElementById('part-category').value = part.category ? part.category.id : '';
        document.getElementById('part-supplier').value = part.supplier ? part.supplier.id : '';
        document.getElementById('part-compatibility').value = part.vehicleCompatibility || '';
        document.getElementById('part-price').value = part.price;
        document.getElementById('part-stock').value = part.stockQuantity;
        document.getElementById('part-threshold').value = part.lowStockThreshold;
        document.getElementById('part-desc').value = part.description || '';
        
        // Disable stock editing directly when editing part details to prevent errors (adjust via ledger button instead)
        document.getElementById('part-stock').disabled = true;
    } else {
        title.textContent = 'Add New Spare Part';
        state.editingPartId = null;
        document.getElementById('part-id').value = '';
        document.getElementById('part-stock').disabled = false;
    }
    
    openModal('part');
}

async function handlePartFormSubmit(e) {
    e.preventDefault();
    
    const partId = document.getElementById('part-id').value;
    const body = {
        partNumber: document.getElementById('part-number').value,
        name: document.getElementById('part-name').value,
        category: { id: parseInt(document.getElementById('part-category').value) },
        supplier: document.getElementById('part-supplier').value ? { id: parseInt(document.getElementById('part-supplier').value) } : null,
        vehicleCompatibility: document.getElementById('part-compatibility').value,
        price: parseFloat(document.getElementById('part-price').value),
        stockQuantity: parseInt(document.getElementById('part-stock').value || 0),
        lowStockThreshold: parseInt(document.getElementById('part-threshold').value || 5),
        description: document.getElementById('part-desc').value
    };

    try {
        let response;
        if (partId) {
            // Update PUT
            response = await fetch(`${API.parts}/${partId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });
        } else {
            // Create POST
            response = await fetch(API.parts, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });
        }

        if (response.ok) {
            showToast(`Spare Part saved successfully!`, 'success');
            closeModal('part');
            // Refresh
            if (state.activeTab === 'dashboard') loadDashboardData();
            else loadInventoryData();
        } else {
            const msg = await response.text();
            showToast(`Error: ${msg || 'Unable to save spare part. Number might be duplicate.'}`, 'error');
        }
    } catch (err) {
        console.error("Save part API error", err);
        showToast("Error processing save part request.", "error");
    }
}

async function editPart(id) {
    try {
        const part = await fetch(`${API.parts}/${id}`).then(res => res.json());
        openPartModal(part);
    } catch (err) {
        showToast("Failed to fetch part details.", "error");
    }
}

async function deletePart(id) {
    if (confirm("Are you sure you want to remove this spare part from the database registry?")) {
        try {
            const res = await fetch(`${API.parts}/${id}`, { method: 'DELETE' });
            if (res.ok) {
                showToast("Part removed successfully.", "success");
                loadInventoryData();
            } else {
                showToast("Error deleting part. It might be linked to orders.", "error");
            }
        } catch (err) {
            showToast("Error linking deletion request.", "error");
        }
    }
}

// B. Stock Adjustments (Ledger Quick Button)
async function openAdjustStockModal(partId) {
    try {
        const part = await fetch(`${API.parts}/${partId}`).then(res => res.json());
        document.getElementById('adjust-part-id').value = part.id;
        document.getElementById('adjust-part-name').textContent = part.name;
        document.getElementById('adjust-part-number').textContent = part.partNumber;
        document.getElementById('adjust-current-stock').textContent = part.stockQuantity;
        document.getElementById('adjust-quantity').value = 0;
        
        openModal('stock-adjust');
    } catch (err) {
        showToast("Failed to fetch part data.", "error");
    }
}

async function handleStockAdjustSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('adjust-part-id').value;
    const quantity = parseInt(document.getElementById('adjust-quantity').value);

    if (quantity === 0) {
        showToast("Stock adjustment cannot be zero.", "error");
        return;
    }

    try {
        const response = await fetch(`${API.parts}/${id}/adjust-stock?quantity=${quantity}`, {
            method: 'POST'
        });

        if (response.ok) {
            showToast("Inventory stock count updated.", "success");
            closeModal('stock-adjust');
            loadInventoryData();
        } else {
            const errText = await response.text();
            showToast(errText || "Error adjusting stock.", "error");
        }
    } catch (err) {
        showToast("Error updating stock levels.", "error");
    }
}

// C. Supplier Form
function openSupplierModal(supplier = null) {
    const form = document.getElementById('supplier-form');
    form.reset();
    
    const title = document.getElementById('supplier-modal-title');
    
    if (supplier) {
        title.textContent = 'Edit Supplier Info';
        state.editingSupplierId = supplier.id;
        document.getElementById('supplier-id').value = supplier.id;
        document.getElementById('supplier-name').value = supplier.name;
        document.getElementById('supplier-contact').value = supplier.contactPerson || '';
        document.getElementById('supplier-phone').value = supplier.phone || '';
        document.getElementById('supplier-email').value = supplier.email || '';
        document.getElementById('supplier-address').value = supplier.address || '';
    } else {
        title.textContent = 'Add New Supplier';
        state.editingSupplierId = null;
        document.getElementById('supplier-id').value = '';
    }
    
    openModal('supplier');
}

async function handleSupplierFormSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('supplier-id').value;
    const body = {
        name: document.getElementById('supplier-name').value,
        contactPerson: document.getElementById('supplier-contact').value,
        phone: document.getElementById('supplier-phone').value,
        email: document.getElementById('supplier-email').value,
        address: document.getElementById('supplier-address').value
    };

    try {
        let res;
        if (id) {
            res = await fetch(`${API.suppliers}/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });
        } else {
            res = await fetch(API.suppliers, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });
        }

        if (res.ok) {
            showToast("Supplier saved successfully.", "success");
            closeModal('supplier');
            loadCommonData();
            loadSuppliersData();
        } else {
            showToast("Error saving supplier details.", "error");
        }
    } catch (err) {
        showToast("Error connecting to supplier endpoint.", "error");
    }
}

async function editSupplier(id) {
    try {
        const sup = await fetch(`${API.suppliers}/${id}`).then(res => res.json());
        openSupplierModal(sup);
    } catch (err) {
        showToast("Unable to fetch supplier records.", "error");
    }
}

async function deleteSupplier(id) {
    if (confirm("Remove this supplier from registry? Parts tied to this supplier will have their supplier reference cleared.")) {
        try {
            const res = await fetch(`${API.suppliers}/${id}`, { method: 'DELETE' });
            if (res.ok) {
                showToast("Supplier deleted.", "success");
                loadCommonData();
                loadSuppliersData();
            } else {
                showToast("Cannot delete supplier.", "error");
            }
        } catch (err) {
            showToast("Error executing deletion.", "error");
        }
    }
}

// D. Category Form
async function handleCategoryFormSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('category-id').value;
    const body = {
        name: document.getElementById('category-name').value,
        description: document.getElementById('category-desc').value
    };

    try {
        let res;
        if (id) {
            res = await fetch(`${API.categories}/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });
        } else {
            res = await fetch(API.categories, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });
        }

        if (res.ok) {
            showToast("Category saved successfully.", "success");
            cancelCategoryEdit();
            loadCommonData();
            loadCategoriesData();
        } else {
            showToast("Duplicate category name or save error.", "error");
        }
    } catch (err) {
        showToast("Category API connection failed.", "error");
    }
}

async function editCategory(id) {
    try {
        const cat = await fetch(`${API.categories}/${id}`).then(res => res.json());
        document.getElementById('category-id').value = cat.id;
        document.getElementById('category-name').value = cat.name;
        document.getElementById('category-desc').value = cat.description || '';
        
        document.getElementById('category-form-title').textContent = 'Edit Category details';
        document.getElementById('btn-category-save').textContent = 'Update Category';
        document.getElementById('btn-category-cancel').style.display = 'inline-block';
    } catch (err) {
        showToast("Error fetching category details.", "error");
    }
}

function cancelCategoryEdit() {
    document.getElementById('category-form').reset();
    document.getElementById('category-id').value = '';
    
    document.getElementById('category-form-title').textContent = 'Create New Category';
    document.getElementById('btn-category-save').textContent = 'Save Category';
    document.getElementById('btn-category-cancel').style.display = 'none';
}

async function deleteCategory(id) {
    if (confirm("Are you sure? Parts classified under this category will display as unassigned.")) {
        try {
            const res = await fetch(`${API.categories}/${id}`, { method: 'DELETE' });
            if (res.ok) {
                showToast("Category deleted.", "success");
                loadCommonData();
                loadCategoriesData();
            } else {
                showToast("Failed to delete category.", "error");
            }
        } catch (err) {
            showToast("Error processing category deletion.", "error");
        }
    }
}

// E. Sales Checkout & History Operations
function addPartToCart() {
    const select = document.getElementById('checkout-part-select');
    const qtyInput = document.getElementById('checkout-part-qty');
    
    const partId = parseInt(select.value);
    const quantity = parseInt(qtyInput.value || 1);
    
    if (isNaN(partId)) {
        showToast("Please select a spare part to checkout.", "warning");
        return;
    }
    
    if (quantity <= 0) {
        showToast("Quantity must be greater than zero.", "warning");
        return;
    }
    
    // Find the part details in state
    const part = state.parts.find(p => p.id === partId);
    if (!part) return;
    
    // Verify available stock
    const existingCartItem = state.cart.find(item => item.partId === partId);
    const currentQtyInCart = existingCartItem ? existingCartItem.quantity : 0;
    
    if (part.stockQuantity < (currentQtyInCart + quantity)) {
        showToast(`Insufficient stock! Only ${part.stockQuantity} available (You have ${currentQtyInCart} in cart).`, "error");
        return;
    }
    
    if (existingCartItem) {
        existingCartItem.quantity += quantity;
    } else {
        state.cart.push({
            partId: part.id,
            name: part.name,
            partNumber: part.partNumber,
            price: part.price,
            quantity: quantity
        });
    }
    
    // Reset selection inputs
    select.value = '';
    qtyInput.value = 1;
    
    showToast("Added item to sale cart.", "info");
    renderCart();
}

function adjustCartQty(index, amount) {
    const item = state.cart[index];
    const part = state.parts.find(p => p.id === item.partId);
    
    const newQty = item.quantity + amount;
    if (newQty <= 0) {
        removeFromCart(index);
        return;
    }
    
    if (part && part.stockQuantity < newQty) {
        showToast(`Cannot add. Only ${part.stockQuantity} units available in stock.`, "warning");
        return;
    }
    
    item.quantity = newQty;
    renderCart();
}

function removeFromCart(index) {
    state.cart.splice(index, 1);
    showToast("Item removed from cart.", "info");
    renderCart();
}

async function handleOrderCheckoutSubmit(e) {
    e.preventDefault();
    
    if (state.cart.length === 0) {
        showToast("Your checkout cart is empty. Add parts first.", "warning");
        return;
    }
    
    const orderBody = {
        customerName: document.getElementById('order-customer-name').value,
        customerPhone: document.getElementById('order-customer-phone').value,
        orderItems: state.cart.map(item => ({
            sparePart: { id: item.partId },
            quantity: item.quantity
        }))
    };
    
    try {
        const response = await fetch(API.orders, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(orderBody)
        });
        
        if (response.ok) {
            const savedOrder = await response.json();
            showToast("Order transaction completed. Stock updated.", "success");
            
            // Clear checkout UI
            state.cart = [];
            document.getElementById('order-form').reset();
            renderCart();
            
            // Refresh backend info
            await loadOrdersData();
            
            // View Invoice modal immediately
            viewInvoice(savedOrder.id);
        } else {
            const errorMsg = await response.text();
            showToast(`Checkout failed: ${errorMsg || 'Stock issue.'}`, "error");
        }
    } catch (err) {
        showToast("Error communicating with checkout api.", "error");
    }
}

async function viewInvoice(orderId) {
    try {
        const order = await fetch(`${API.orders}/${orderId}`).then(res => res.json());
        
        document.getElementById('invoice-id').textContent = `ORD-${order.id}`;
        document.getElementById('invoice-date').textContent = new Date(order.orderDate).toLocaleString();
        document.getElementById('invoice-cust-name').textContent = order.customerName;
        document.getElementById('invoice-cust-phone').textContent = order.customerPhone || 'No contact phone provided.';
        
        const tbody = document.getElementById('invoice-items-body');
        tbody.innerHTML = '';
        
        order.orderItems.forEach(item => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>
                    <div style="font-weight: 600; color: white;">${item.sparePart ? item.sparePart.name : 'Unknown Part'}</div>
                    <div style="font-size: 0.75rem; color: var(--text-muted);">${item.sparePart ? item.sparePart.partNumber : 'N/A'}</div>
                </td>
                <td style="text-align: center;">${item.quantity}</td>
                <td style="text-align: right;">$${parseFloat(item.unitPrice).toFixed(2)}</td>
                <td style="text-align: right; font-weight: 600; color: white;">$${parseFloat(item.subtotal).toFixed(2)}</td>
            `;
            tbody.appendChild(tr);
        });
        
        document.getElementById('invoice-grand-total').textContent = `$${parseFloat(order.totalAmount).toFixed(2)}`;
        
        openModal('invoice');
    } catch (err) {
        showToast("Failed to load invoice layout.", "error");
    }
}

// -------------------------------------------------------------
// UI DIALOG / MODAL / UTILITIES
// -------------------------------------------------------------
function openModal(id) {
    const modal = document.getElementById(`modal-${id}`);
    if (modal) {
        modal.classList.add('active');
    }
}

function closeModal(id) {
    const modal = document.getElementById(`modal-${id}`);
    if (modal) {
        modal.classList.remove('active');
    }
}

function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let icon = 'fa-info-circle';
    if (type === 'success') icon = 'fa-circle-check';
    else if (type === 'error') icon = 'fa-triangle-exclamation';
    else if (type === 'warning') icon = 'fa-triangle-exclamation';
    
    toast.innerHTML = `
        <i class="fa-solid ${icon}"></i>
        <div>${message}</div>
    `;
    
    container.appendChild(toast);
    
    // Auto-remove toast
    setTimeout(() => {
        toast.style.animation = 'slideIn 0.3s ease reverse forwards';
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 4000);
}

// Debounce helper for search performance
function debounce(func, delay) {
    let timer;
    return function (...args) {
        clearTimeout(timer);
        timer = setTimeout(() => func.apply(this, args), delay);
    };
}
