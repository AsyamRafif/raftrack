import { calculateSummary, formatCurrency, getCategories } from './storage_service.js';

export function renderDashboard() {
    const container = document.getElementById('page-dashboard');
    const summary = calculateSummary();
    const categories = getCategories();

    container.innerHTML = `
        <div class="space-y-4">
            <div class="card card-gradient">
                <div class="flex items-center justify-between mb-2">
                    <span class="text-blue-100 text-sm">Total Saldo</span>
                    <i data-lucide="wallet" class="w-5 h-5 text-blue-200"></i>
                </div>
                <div class="text-3xl font-bold">${formatCurrency(summary.currentBalance)}</div>
                <div class="text-blue-200 text-sm mt-1">Saldo Awal: ${formatCurrency(summary.initialBalance)}</div>
            </div>

            <div class="grid grid-cols-2 gap-3">
                <div class="card card-income">
                    <div class="flex items-center gap-2 mb-2">
                        <i data-lucide="trending-up" class="w-4 h-4"></i>
                        <span class="text-sm opacity-90">Pemasukan</span>
                    </div>
                    <div class="text-xl font-bold">${formatCurrency(summary.totalIncome)}</div>
                </div>
                <div class="card card-expense">
                    <div class="flex items-center gap-2 mb-2">
                        <i data-lucide="trending-down" class="w-4 h-4"></i>
                        <span class="text-sm opacity-90">Pengeluaran</span>
                    </div>
                    <div class="text-xl font-bold">${formatCurrency(summary.totalExpense)}</div>
                </div>
            </div>

            <div class="mt-6">
                <h3 class="section-title">Anggaran Kategori</h3>
                <div class="space-y-3">
                    ${summary.categoryBudgets.map(cat => {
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
                                            <div class="text-sm text-slate-500">
                                                ${cat.budget > 0 
                                                    ? `Sisa: ${formatCurrency(Math.max(0, cat.remaining))}` 
                                                    : 'Belum ada budget'}
                                            </div>
                                        </div>
                                    </div>
                                    <div class="text-right">
                                        <div class="font-semibold text-slate-800">${formatCurrency(cat.spent)}</div>
                                        <div class="text-xs text-slate-400">dari ${formatCurrency(cat.budget)}</div>
                                    </div>
                                </div>
                                ${cat.budget > 0 ? `
                                    <div class="progress-bar">
                                        <div class="progress-fill ${progressClass}" style="width: ${remainingPercent}%"></div>
                                    </div>
                                    <div class="text-xs text-slate-400 mt-2 text-right">${Math.round(remainingPercent)}% tersisa</div>
                                ` : ''}
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>

            ${summary.initialBalance === 0 ? `
                <div class="card bg-blue-50 border-blue-100 mt-4">
                    <div class="flex items-start gap-3">
                        <div class="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                            <i data-lucide="lightbulb" class="w-5 h-5 text-blue-600"></i>
                        </div>
                        <div>
                            <h4 class="font-semibold text-blue-900">Mulai dengan saldo awal</h4>
                            <p class="text-sm text-blue-700 mt-1">Atur saldo awal dan budget kategori di halaman Pengaturan untuk memulai mengelola keuangan Anda.</p>
                            <button onclick="window.navigateTo('settings')" class="btn btn-primary btn-sm mt-3">
                                <i data-lucide="settings" class="w-4 h-4"></i>
                                Ke Pengaturan
                            </button>
                        </div>
                    </div>
                </div>
            ` : ''}
        </div>
    `;

    lucide.createIcons();
}
