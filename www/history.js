import { getTransactions, getCategories, deleteTransaction, formatCurrency, formatDate } from './storage_service.js';
import { showToast, refreshCurrentPage, showModal, hideModal } from './app.js';

let filterCategory = 'all';
let filterType = 'all';

export function renderHistory() {
    const container = document.getElementById('page-history');
    const transactions = getTransactions();
    const categories = getCategories();

    const categoryMap = {};
    categories.forEach(c => {
        categoryMap[c.id] = c;
    });

    let filtered = transactions;

    if (filterCategory !== 'all') {
        filtered = filtered.filter(t => t.categoryId === filterCategory);
    }

    if (filterType !== 'all') {
        filtered = filtered.filter(t => t.type === filterType);
    }

    container.innerHTML = `
        <div class="space-y-4">
            <div class="filter-chips">
                <button class="filter-chip ${filterType === 'all' ? 'active' : ''}" data-filter-type="all">Semua</button>
                <button class="filter-chip ${filterType === 'income' ? 'active' : ''}" data-filter-type="income">Pemasukan</button>
                <button class="filter-chip ${filterType === 'expense' ? 'active' : ''}" data-filter-type="expense">Pengeluaran</button>
            </div>

            <div class="filter-chips">
                <button class="filter-chip ${filterCategory === 'all' ? 'active' : ''}" data-filter-cat="all">Semua Kategori</button>
                ${categories.map(cat => `
                    <button class="filter-chip ${filterCategory === cat.id ? 'active' : ''}" data-filter-cat="${cat.id}">${cat.name}</button>
                `).join('')}
            </div>

            ${filtered.length === 0 ? `
                <div class="empty-state">
                    <i data-lucide="inbox" class="w-16 h-16 mx-auto"></i>
                    <h3 class="text-lg font-medium text-slate-600 mt-4">Belum ada transaksi</h3>
                    <p class="text-slate-400 mt-1">Mulai catat transaksi pertama Anda</p>
                </div>
            ` : `
                <div class="space-y-2">
                    ${filtered.map(t => {
                        const cat = categoryMap[t.categoryId] || { name: 'Unknown', icon: 'help-circle' };
                        return `
                            <div class="list-item">
                                <div class="icon-circle ${t.type}">
                                    <i data-lucide="${t.type === 'income' ? 'trending-up' : 'trending-down'}" class="w-5 h-5"></i>
                                </div>
                                <div class="ml-3 flex-1 min-w-0">
                                    <div class="flex items-center gap-2">
                                        <span class="font-medium text-slate-800 truncate">${cat.name}</span>
                                        <span class="badge ${t.type === 'income' ? 'badge-income' : 'badge-expense'}">
                                            ${t.type === 'income' ? 'Masuk' : 'Keluar'}
                                        </span>
                                    </div>
                                    <div class="text-sm text-slate-500 truncate">${t.note || '-'}</div>
                                    <div class="text-xs text-slate-400 mt-1">${formatDate(t.date)}</div>
                                </div>
                                <div class="text-right ml-3">
                                    <div class="font-semibold ${t.type === 'income' ? 'text-green-600' : 'text-red-600'}">
                                        ${t.type === 'income' ? '+' : '-'}${formatCurrency(t.amount)}
                                    </div>
                                </div>
                                <button class="action-btn action-btn-delete ml-2" data-delete="${t.id}">
                                    <i data-lucide="trash-2" class="w-4 h-4"></i>
                                </button>
                            </div>
                        `;
                    }).join('')}
                </div>
            `}
        </div>
    `;

    container.querySelectorAll('[data-filter-type]').forEach(btn => {
        btn.addEventListener('click', () => {
            filterType = btn.dataset.filterType;
            renderHistory();
        });
    });

    container.querySelectorAll('[data-filter-cat]').forEach(btn => {
        btn.addEventListener('click', () => {
            filterCategory = btn.dataset.filterCat;
            renderHistory();
        });
    });

    container.querySelectorAll('[data-delete]').forEach(btn => {
        btn.addEventListener('click', () => {
            showDeleteConfirm(btn.dataset.delete);
        });
    });

    lucide.createIcons();
}

function showDeleteConfirm(id) {
    const content = `
        <div class="modal-handle"></div>
        <div class="text-center">
            <div class="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i data-lucide="trash-2" class="w-8 h-8 text-red-600"></i>
            </div>
            <h3 class="text-xl font-semibold text-slate-800 mb-2">Hapus Transaksi?</h3>
            <p class="text-slate-500 mb-6">Transaksi akan dihapus dan perhitungan budget akan diupdate.</p>
            <div class="flex gap-3">
                <button class="btn btn-secondary flex-1" onclick="window.hideModal()">Batal</button>
                <button class="btn btn-danger flex-1" id="confirm-delete">Hapus</button>
            </div>
        </div>
    `;

    showModal(content);

    setTimeout(() => {
        document.getElementById('confirm-delete').addEventListener('click', () => {
            deleteTransaction(id);
            hideModal();
            showToast('Transaksi berhasil dihapus');
            refreshCurrentPage();
        });
        lucide.createIcons();
    }, 100);
}
