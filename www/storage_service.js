const STORAGE_KEYS = {
    TRANSACTIONS: 'ff_transactions',
    CATEGORIES: 'ff_categories',
    SETTINGS: 'ff_settings'
};

const DEFAULT_CATEGORIES = [
    { id: 'daily', name: 'Kebutuhan Harian', budget: 0, icon: 'shopping-cart' },
    { id: 'savings', name: 'Tabungan', budget: 0, icon: 'piggy-bank' },
    { id: 'entertainment', name: 'Hiburan', budget: 0, icon: 'gamepad-2' },
    { id: 'other', name: 'Lainnya', budget: 0, icon: 'more-horizontal' }
];

const DEFAULT_SETTINGS = {
    initialBalance: 0,
    createdAt: new Date().toISOString()
};

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

export function initializeStorage() {
    if (!localStorage.getItem(STORAGE_KEYS.CATEGORIES)) {
        localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(DEFAULT_CATEGORIES));
    }
    if (!localStorage.getItem(STORAGE_KEYS.TRANSACTIONS)) {
        localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify([]));
    }
    if (!localStorage.getItem(STORAGE_KEYS.SETTINGS)) {
        localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
    }
}

export function getTransactions() {
    const data = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
    return data ? JSON.parse(data) : [];
}

export function addTransaction(transaction) {
    const transactions = getTransactions();
    const newTransaction = {
        ...transaction,
        id: generateId(),
        createdAt: new Date().toISOString()
    };
    transactions.unshift(newTransaction);
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
    
    // Jika tipe adalah pemasukan, tambahkan ke saldo awal
    if (transaction.type === 'income') {
        const settings = getSettings();
        updateSettings({
            initialBalance: settings.initialBalance + transaction.amount
        });
    }
    
    return newTransaction;
}

export function deleteTransaction(id) {
    const transactions = getTransactions();
    const filtered = transactions.filter(t => t.id !== id);
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(filtered));
}

export function getCategories() {
    const data = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
    return data ? JSON.parse(data) : DEFAULT_CATEGORIES;
}

export function addCategory(category) {
    const categories = getCategories();
    const newCategory = {
        ...category,
        id: generateId()
    };
    categories.push(newCategory);
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
    return newCategory;
}

export function updateCategory(id, updates) {
    const categories = getCategories();
    const index = categories.findIndex(c => c.id === id);
    if (index !== -1) {
        categories[index] = { ...categories[index], ...updates };
        localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
    }
}

export function deleteCategory(id) {
    const categories = getCategories();
    const filtered = categories.filter(c => c.id !== id);
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(filtered));
}

export function getSettings() {
    const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return data ? JSON.parse(data) : DEFAULT_SETTINGS;
}

export function updateSettings(updates) {
    const settings = getSettings();
    const updated = { ...settings, ...updates };
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updated));
    return updated;
}

export function resetAllData() {
    localStorage.removeItem(STORAGE_KEYS.TRANSACTIONS);
    localStorage.removeItem(STORAGE_KEYS.CATEGORIES);
    localStorage.removeItem(STORAGE_KEYS.SETTINGS);
    initializeStorage();
}

export function calculateSummary() {
    const transactions = getTransactions();
    const categories = getCategories();
    const settings = getSettings();

    let totalIncome = 0;
    let totalExpense = 0;
    const categorySpending = {};

    categories.forEach(cat => {
        categorySpending[cat.id] = 0;
    });

    transactions.forEach(t => {
        if (t.type === 'income') {
            totalIncome += t.amount;
        } else {
            totalExpense += t.amount;
            if (categorySpending[t.categoryId] !== undefined) {
                categorySpending[t.categoryId] += t.amount;
            }
        }
    });

    const currentBalance = settings.initialBalance - totalExpense + totalIncome;

    const categoryBudgets = categories.map(cat => ({
        ...cat,
        spent: categorySpending[cat.id] || 0,
        remaining: cat.budget - (categorySpending[cat.id] || 0),
        percentage: cat.budget > 0 ? Math.min(100, ((categorySpending[cat.id] || 0) / cat.budget) * 100) : 0
    }));

    return {
        initialBalance: settings.initialBalance,
        currentBalance,
        totalIncome,
        totalExpense,
        categoryBudgets
    };
}

export function formatCurrency(amount) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount);
}

export function formatDate(dateString) {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    }).format(date);
}

export function formatDateInput(dateString) {
    const date = new Date(dateString);
    return date.toISOString().split('T')[0];
}
