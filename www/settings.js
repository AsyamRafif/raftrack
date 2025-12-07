import { getSettings, updateSettings, getCategories, updateCategory, resetAllData, formatCurrency, calculateSummary } from './storage_service.js';
import { showToast, refreshCurrentPage, showModal, hideModal } from './app.js';

export function renderSettings() {
    const container = document.getElementById('page-settings');
    const settings = getSettings();
    const summary = calculateSummary();
    const categories = getCategories();

    container.innerHTML = `
        <div class="space-y-6">
            <div class="card">
                <h3 class="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                    <i data-lucide="wallet" class="w-5 h-5 text-blue-600"></i>
                    Saldo Total
                </h3>
                <p class="text-sm text-slate-500 mb-3">Total saldo Anda saat ini (dari saldo awal + pemasukan - pengeluaran).</p>
                <div class="text-2xl font-bold text-blue-600 mb-4">${formatCurrency(summary.currentBalance)}</div>
                <div class="space-y-2">
                    <div class="p-3 bg-slate-50 rounded-lg text-sm">
                        <div class="flex justify-between mb-1">
                            <span class="text-slate-600">Saldo Awal</span>
                            <span class="font-semibold text-slate-800">${formatCurrency(summary.initialBalance)}</span>
                        </div>
                        <div class="flex justify-between mb-1">
                            <span class="text-slate-600">Pemasukan</span>
                            <span class="font-semibold text-green-600">+${formatCurrency(summary.totalIncome)}</span>
                        </div>
                        <div class="flex justify-between border-t border-slate-200 pt-1 mt-1">
                            <span class="text-slate-600">Pengeluaran</span>
                            <span class="font-semibold text-red-600">-${formatCurrency(summary.totalExpense)}</span>
                        </div>
                    </div>
                </div>
                <button class="btn btn-primary w-full mt-4" id="reset-balance-btn">
                    <i data-lucide="rotate-ccw" class="w-4 h-4"></i>
                    Reset Saldo ke 0
                </button>
            </div>

            <div class="card">
                <h3 class="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                    <i data-lucide="pie-chart" class="w-5 h-5 text-blue-600"></i>
                    Alokasi Budget
                </h3>
                <p class="text-sm text-slate-500 mb-4">Atur budget untuk setiap kategori.</p>
                
                <div class="space-y-3">
                    ${categories.map(cat => `
                        <div class="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                            <div class="flex items-center gap-3">
                                <div class="icon-circle category">
                                    <i data-lucide="${cat.icon || 'tag'}" class="w-4 h-4"></i>
                                </div>
                                <span class="font-medium text-slate-700">${cat.name}</span>
                            </div>
                            <div class="flex items-center gap-2">
                                <span class="text-sm text-slate-600">${formatCurrency(cat.budget)}</span>
                                <button class="action-btn action-btn-edit" data-edit-budget="${cat.id}">
                                    <i data-lucide="pencil" class="w-4 h-4"></i>
                                </button>
                            </div>
                        </div>
                    `).join('')}
                </div>

                <div class="mt-4 p-3 bg-blue-50 rounded-lg">
                    <div class="flex justify-between text-sm">
                        <span class="text-blue-700">Total Budget Dialokasikan</span>
                        <span class="font-semibold text-blue-800">${formatCurrency(categories.reduce((sum, c) => sum + c.budget, 0))}</span>
                    </div>
                    <div class="flex justify-between text-sm mt-1">
                        <span class="text-blue-700">Saldo Belum Dialokasikan</span>
                        <span class="font-semibold text-blue-800">${formatCurrency(settings.initialBalance - categories.reduce((sum, c) => sum + c.budget, 0))}</span>
                    </div>
                </div>
            </div>

            <div class="card">
                <h3 class="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                    <i data-lucide="info" class="w-5 h-5 text-blue-600"></i>
                    Tentang Aplikasi
                </h3>
                <div class="space-y-2 text-sm text-slate-600">
                    <p><strong>FinanceFlow</strong> - Aplikasi Manajemen Keuangan</p>
                    <p>Versi 1.0.0</p>
                    <p>Data tersimpan secara lokal di perangkat Anda.</p>
                </div>
            </div>

            <div class="card border-red-200 bg-red-50">
                <h3 class="font-semibold text-red-800 mb-4 flex items-center gap-2">
                    <i data-lucide="alert-triangle" class="w-5 h-5 text-red-600"></i>
                    Zona Berbahaya
                </h3>
                <p class="text-sm text-red-700 mb-4">Reset akan menghapus semua data termasuk transaksi, kategori, dan pengaturan.</p>
                <button class="btn btn-danger w-full" id="reset-app-btn">
                    <i data-lucide="trash-2" class="w-4 h-4"></i>
                    Reset Semua Data
                </button>
            </div>
        </div>
    `;

    container.querySelector('#reset-balance-btn').addEventListener('click', showResetBalanceConfirm);
    container.querySelector('#reset-app-btn').addEventListener('click', showResetConfirm);

    container.querySelectorAll('[data-edit-budget]').forEach(btn => {
        btn.addEventListener('click', () => showEditBudgetModal(btn.dataset.editBudget));
    });

    lucide.createIcons();
}

function showResetBalanceConfirm() {
    const content = `
        <div class="modal-handle"></div>
        <div class="text-center">
            <div class="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i data-lucide="rotate-ccw" class="w-8 h-8 text-blue-600"></i>
            </div>
            <h3 class="text-xl font-semibold text-slate-800 mb-2">Reset Saldo ke 0?</h3>
            <p class="text-slate-500 mb-6">Saldo akan direset ke 0, tapi semua transaksi dan kategori tetap tersimpan. Anda bisa mengisi saldo awal baru melalui pemasukan.</p>
            <div class="flex gap-3">
                <button class="btn btn-secondary flex-1" onclick="window.hideModal()">Batal</button>
                <button class="btn btn-primary flex-1" id="confirm-reset-balance">Reset</button>
            </div>
        </div>
    `;

    showModal(content);

    setTimeout(() => {
        document.getElementById('confirm-reset-balance').addEventListener('click', () => {
            updateSettings({
                initialBalance: 0
            });
            hideModal();
            showToast('Saldo berhasil direset ke 0');
            refreshCurrentPage();
        });
        lucide.createIcons();
    }, 100);
}

function showEditBudgetModal(id) {
    const categories = getCategories();
    const cat = categories.find(c => c.id === id);
    if (!cat) return;

    const content = `
        <div class="modal-handle"></div>
        <h3 class="text-xl font-semibold text-slate-800 mb-4">Ubah Budget ${cat.name}</h3>
        <form id="edit-budget-form" class="space-y-4">
            <div>
                <label class="block text-sm font-medium text-slate-700 mb-2">Budget</label>
                <div class="amount-input-container">
                    <span class="amount-prefix">Rp</span>
                    <input type="number" name="budget" class="input-field amount-input" value="${cat.budget}" min="0" required>
                </div>
            </div>
            <div class="flex gap-3 mt-6">
                <button type="button" class="btn btn-secondary flex-1" onclick="window.hideModal()">Batal</button>
                <button type="submit" class="btn btn-primary flex-1">Simpan</button>
            </div>
        </form>
    `;

    showModal(content);

    setTimeout(() => {
        document.getElementById('edit-budget-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            updateCategory(id, {
                budget: parseInt(formData.get('budget')) || 0
            });
            hideModal();
            showToast('Budget berhasil diupdate');
            refreshCurrentPage();
        });
    }, 100);
}

function showResetConfirm() {
    const content = `
        <div class="modal-handle"></div>
        <div class="text-center">
            <div class="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i data-lucide="alert-triangle" class="w-8 h-8 text-red-600"></i>
            </div>
            <h3 class="text-xl font-semibold text-slate-800 mb-2">Reset Semua Data?</h3>
            <p class="text-slate-500 mb-6">Semua transaksi, kategori, dan pengaturan akan dihapus. Tindakan ini tidak dapat dibatalkan.</p>
            <div class="flex gap-3">
                <button class="btn btn-secondary flex-1" onclick="window.hideModal()">Batal</button>
                <button class="btn btn-danger flex-1" id="confirm-reset">Reset</button>
            </div>
        </div>
    `;

    showModal(content);

    setTimeout(() => {
        document.getElementById('confirm-reset').addEventListener('click', () => {
            resetAllData();
            hideModal();
            showToast('Semua data berhasil direset');
            window.navigateTo('dashboard');
        });
        lucide.createIcons();
    }, 100);
}
