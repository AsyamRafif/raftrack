import { initializeStorage } from './storage_service.js';
import { renderDashboard } from './dashboard.js';
import { renderTransactions } from './transactions.js';
import { renderHistory } from './history.js';
import { renderCategories } from './categories.js';
import { renderSettings } from './settings.js';

let currentPage = 'dashboard';

const PAGE_TITLES = {
    dashboard: 'Dashboard',
    transactions: 'Tambah Transaksi',
    history: 'Riwayat',
    categories: 'Kategori',
    settings: 'Pengaturan'
};

const PAGE_RENDERERS = {
    dashboard: renderDashboard,
    transactions: renderTransactions,
    history: renderHistory,
    categories: renderCategories,
    settings: renderSettings
};

function init() {
    initializeStorage();
    setupNavigation();
    navigateTo('dashboard');
    lucide.createIcons();
}

function setupNavigation() {
    const navBtns = document.querySelectorAll('.nav-btn');
    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const page = btn.dataset.page;
            navigateTo(page);
        });
    });
}

export function navigateTo(page) {
    currentPage = page;

    document.querySelectorAll('.page').forEach(p => {
        p.classList.remove('active');
        p.classList.add('hidden');
    });

    const targetPage = document.getElementById(`page-${page}`);
    if (targetPage) {
        targetPage.classList.remove('hidden');
        targetPage.classList.add('active');
    }

    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.page === page) {
            btn.classList.add('active');
        }
    });

    document.getElementById('page-title').textContent = PAGE_TITLES[page] || 'FinanceFlow';

    if (PAGE_RENDERERS[page]) {
        PAGE_RENDERERS[page]();
    }
}

export function refreshCurrentPage() {
    if (PAGE_RENDERERS[currentPage]) {
        PAGE_RENDERERS[currentPage]();
    }
    if (currentPage !== 'dashboard') {
        renderDashboard();
    }
}

export function showModal(content) {
    const overlay = document.getElementById('modal-overlay');
    const modalContent = document.getElementById('modal-content');
    
    modalContent.innerHTML = content;
    overlay.classList.remove('hidden');
    
    requestAnimationFrame(() => {
        overlay.classList.add('show');
    });

    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
            hideModal();
        }
    });

    lucide.createIcons();
}

export function hideModal() {
    const overlay = document.getElementById('modal-overlay');
    overlay.classList.remove('show');
    
    setTimeout(() => {
        overlay.classList.add('hidden');
    }, 300);
}

export function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.remove('hidden');
    
    requestAnimationFrame(() => {
        toast.classList.add('show');
    });

    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
            toast.classList.add('hidden');
        }, 300);
    }, 2500);
}

window.navigateTo = navigateTo;
window.hideModal = hideModal;
window.showModal = showModal;

document.addEventListener('DOMContentLoaded', init);
