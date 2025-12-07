import { getCategories, addTransaction, formatCurrency } from './storage_service.js';
import { showToast, refreshCurrentPage } from './app.js';

let transactionType = 'expense';

export function renderTransactions() {
    const container = document.getElementById('page-transactions');
    const categories = getCategories();
    const today = new Date().toISOString().split('T')[0];

    container.innerHTML = `
        <div class="space-y-5">
            <div class="segment-control">
                <button class="segment-btn ${transactionType === 'expense' ? 'active' : ''}" data-type="expense">
                    <span>Pengeluaran</span>
                </button>
                <button class="segment-btn ${transactionType === 'income' ? 'active' : ''}" data-type="income">
                    <span>Pemasukan</span>
                </button>
            </div>

            <form id="transaction-form" class="space-y-4">
                <div>
                    <label class="block text-sm font-medium text-slate-700 mb-2">Nominal</label>
                    <div class="amount-input-container">
                        <span class="amount-prefix">Rp</span>
                        <input type="number" name="amount" class="input-field amount-input" placeholder="0" required min="1">
                    </div>
                </div>

                <div>
                    <label class="block text-sm font-medium text-slate-700 mb-2">Kategori</label>
                    <select name="categoryId" class="select-field" required>
                        <option value="">Pilih Kategori</option>
                        ${categories.map(cat => `
                            <option value="${cat.id}">${cat.name}</option>
                        `).join('')}
                    </select>
                </div>

                <div>
                    <label class="block text-sm font-medium text-slate-700 mb-2">Tanggal</label>
                    <input type="date" name="date" class="input-field" value="${today}" required>
                </div>

                <div>
                    <label class="block text-sm font-medium text-slate-700 mb-2">Catatan (Opsional)</label>
                    <input type="text" name="note" class="input-field" placeholder="Tambahkan catatan...">
                </div>

                <button type="submit" class="btn ${transactionType === 'income' ? 'btn-success' : 'btn-primary'} w-full mt-6">
                    <i data-lucide="${transactionType === 'income' ? 'plus' : 'minus'}" class="w-5 h-5"></i>
                    Simpan ${transactionType === 'income' ? 'Pemasukan' : 'Pengeluaran'}
                </button>
            </form>

            <div class="card bg-slate-50 border-slate-200">
                <h4 class="font-medium text-slate-700 mb-2">Tips</h4>
                <ul class="text-sm text-slate-600 space-y-1">
                    <li>• Catat setiap pengeluaran untuk tracking yang akurat</li>
                    <li>• Gunakan catatan untuk detail tambahan</li>
                    <li>• Pengeluaran akan mengurangi budget kategori</li>
                </ul>
            </div>
        </div>
    `;

    const form = container.querySelector('#transaction-form');
    const segmentBtns = container.querySelectorAll('.segment-btn');

    segmentBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            transactionType = btn.dataset.type;
            renderTransactions();
        });
    });

    form.addEventListener('submit', handleSubmit);
    lucide.createIcons();
}

function handleSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);

    const transaction = {
        type: transactionType,
        amount: parseInt(formData.get('amount')),
        categoryId: formData.get('categoryId'),
        date: formData.get('date'),
        note: formData.get('note') || ''
    };

    addTransaction(transaction);
    showToast(`${transactionType === 'income' ? 'Pemasukan' : 'Pengeluaran'} berhasil ditambahkan!`);
    
    e.target.reset();
    e.target.querySelector('[name="date"]').value = new Date().toISOString().split('T')[0];
    
    refreshCurrentPage();
}
