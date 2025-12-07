import { getCategories, addCategory, updateCategory, deleteCategory, formatCurrency, calculateSummary } from './storage_service.js';
import { showToast, refreshCurrentPage, showModal, hideModal } from './app.js';

const CATEGORY_ICONS = ['shopping-cart', 'piggy-bank', 'gamepad-2', 'car', 'home', 'utensils', 'shirt', 'heart', 'book', 'gift', 'briefcase', 'plane', 'more-horizontal'];

export function renderCategories() {
    const container = document.getElementById('page-categories');
    const summary = calculateSummary();
    const categories = summary.categoryBudgets;

    container.innerHTML = `
        <div class="space-y-4">
            <button class="btn btn-primary w-full" id="add-category-btn">
                <i data-lucide="plus" class="w-5 h-5"></i>
                Tambah Kategori Baru
            </button>

            <div class="space-y-3">
                ${categories.map(cat => {
                    const progressClass = cat.percentage > 80 ? 'danger' : cat.percentage > 60 ? 'warning' : '';
                    const remainingPercent = Math.max(0, 100 - cat.percentage);
                    return `
                        <div class="category-item">
                            <div class="flex items-center justify-between mb-3">
                                <div class="flex items-center gap-3">
                                    <div class="icon-circle category">
                                        <i data-lucide="${cat.icon || 'tag'}" class="w-5 h-5"></i>
                                    </div>
                                    <div>
                                        <div class="font-medium text-slate-800">${cat.name}</div>
                                        <div class="text-sm text-slate-500">Budget: ${formatCurrency(cat.budget)}</div>
                                    </div>
                                </div>
                                <div class="swipe-actions">
                                    <button class="action-btn action-btn-edit" data-edit="${cat.id}">
                                        <i data-lucide="pencil" class="w-4 h-4"></i>
                                    </button>
                                    <button class="action-btn action-btn-delete" data-delete="${cat.id}">
                                        <i data-lucide="trash-2" class="w-4 h-4"></i>
                                    </button>
                                </div>
                            </div>
                            <div class="flex justify-between text-sm mb-2">
                                <span class="text-slate-500">Terpakai: ${formatCurrency(cat.spent)}</span>
                                <span class="text-slate-500">Sisa: ${formatCurrency(Math.max(0, cat.remaining))}</span>
                            </div>
                            ${cat.budget > 0 ? `
                                <div class="progress-bar">
                                    <div class="progress-fill ${progressClass}" style="width: ${remainingPercent}%"></div>
                                </div>
                            ` : `
                                <div class="text-xs text-slate-400 text-center py-2">Belum ada budget yang dialokasikan</div>
                            `}
                        </div>
                    `;
                }).join('')}
            </div>
        </div>
    `;

    container.querySelector('#add-category-btn').addEventListener('click', showAddCategoryModal);

    container.querySelectorAll('[data-edit]').forEach(btn => {
        btn.addEventListener('click', () => showEditCategoryModal(btn.dataset.edit));
    });

    container.querySelectorAll('[data-delete]').forEach(btn => {
        btn.addEventListener('click', () => showDeleteCategoryConfirm(btn.dataset.delete));
    });

    lucide.createIcons();
}

function showAddCategoryModal() {
    const content = `
        <div class="modal-handle"></div>
        <h3 class="text-xl font-semibold text-slate-800 mb-4">Tambah Kategori</h3>
        <form id="add-category-form" class="space-y-4">
            <div>
                <label class="block text-sm font-medium text-slate-700 mb-2">Nama Kategori</label>
                <input type="text" name="name" class="input-field" placeholder="Contoh: Transportasi" required>
            </div>
            <div>
                <label class="block text-sm font-medium text-slate-700 mb-2">Budget (Opsional)</label>
                <div class="amount-input-container">
                    <span class="amount-prefix">Rp</span>
                    <input type="number" name="budget" class="input-field amount-input" placeholder="0" min="0">
                </div>
            </div>
            <div>
                <label class="block text-sm font-medium text-slate-700 mb-2">Icon</label>
                <div class="grid grid-cols-6 gap-2">
                    ${CATEGORY_ICONS.map((icon, i) => `
                        <label class="cursor-pointer">
                            <input type="radio" name="icon" value="${icon}" class="sr-only peer" ${i === 0 ? 'checked' : ''}>
                            <div class="w-10 h-10 rounded-lg border-2 border-slate-200 flex items-center justify-center peer-checked:border-blue-500 peer-checked:bg-blue-50 transition-all">
                                <i data-lucide="${icon}" class="w-5 h-5 text-slate-600"></i>
                            </div>
                        </label>
                    `).join('')}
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
        document.getElementById('add-category-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            addCategory({
                name: formData.get('name'),
                budget: parseInt(formData.get('budget')) || 0,
                icon: formData.get('icon')
            });
            hideModal();
            showToast('Kategori berhasil ditambahkan');
            refreshCurrentPage();
        });
        lucide.createIcons();
    }, 100);
}

function showEditCategoryModal(id) {
    const categories = getCategories();
    const cat = categories.find(c => c.id === id);
    if (!cat) return;

    const content = `
        <div class="modal-handle"></div>
        <h3 class="text-xl font-semibold text-slate-800 mb-4">Edit Kategori</h3>
        <form id="edit-category-form" class="space-y-4">
            <div>
                <label class="block text-sm font-medium text-slate-700 mb-2">Nama Kategori</label>
                <input type="text" name="name" class="input-field" value="${cat.name}" required>
            </div>
            <div>
                <label class="block text-sm font-medium text-slate-700 mb-2">Budget</label>
                <div class="amount-input-container">
                    <span class="amount-prefix">Rp</span>
                    <input type="number" name="budget" class="input-field amount-input" value="${cat.budget}" min="0">
                </div>
            </div>
            <div>
                <label class="block text-sm font-medium text-slate-700 mb-2">Icon</label>
                <div class="grid grid-cols-6 gap-2">
                    ${CATEGORY_ICONS.map(icon => `
                        <label class="cursor-pointer">
                            <input type="radio" name="icon" value="${icon}" class="sr-only peer" ${cat.icon === icon ? 'checked' : ''}>
                            <div class="w-10 h-10 rounded-lg border-2 border-slate-200 flex items-center justify-center peer-checked:border-blue-500 peer-checked:bg-blue-50 transition-all">
                                <i data-lucide="${icon}" class="w-5 h-5 text-slate-600"></i>
                            </div>
                        </label>
                    `).join('')}
                </div>
            </div>
            <div class="flex gap-3 mt-6">
                <button type="button" class="btn btn-secondary flex-1" onclick="window.hideModal()">Batal</button>
                <button type="submit" class="btn btn-primary flex-1">Update</button>
            </div>
        </form>
    `;

    showModal(content);

    setTimeout(() => {
        document.getElementById('edit-category-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            updateCategory(id, {
                name: formData.get('name'),
                budget: parseInt(formData.get('budget')) || 0,
                icon: formData.get('icon')
            });
            hideModal();
            showToast('Kategori berhasil diupdate');
            refreshCurrentPage();
        });
        lucide.createIcons();
    }, 100);
}

function showDeleteCategoryConfirm(id) {
    const categories = getCategories();
    const cat = categories.find(c => c.id === id);

    const content = `
        <div class="modal-handle"></div>
        <div class="text-center">
            <div class="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i data-lucide="trash-2" class="w-8 h-8 text-red-600"></i>
            </div>
            <h3 class="text-xl font-semibold text-slate-800 mb-2">Hapus "${cat?.name}"?</h3>
            <p class="text-slate-500 mb-6">Kategori akan dihapus. Transaksi dengan kategori ini akan tetap ada.</p>
            <div class="flex gap-3">
                <button class="btn btn-secondary flex-1" onclick="window.hideModal()">Batal</button>
                <button class="btn btn-danger flex-1" id="confirm-delete-cat">Hapus</button>
            </div>
        </div>
    `;

    showModal(content);

    setTimeout(() => {
        document.getElementById('confirm-delete-cat').addEventListener('click', () => {
            deleteCategory(id);
            hideModal();
            showToast('Kategori berhasil dihapus');
            refreshCurrentPage();
        });
        lucide.createIcons();
    }, 100);
}
