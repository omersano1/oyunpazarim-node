const app = document.getElementById('app');
let currentUser = null;
let cart = [];
let products = [];

// --- INIT ---
async function init() {
    await checkSession();
    await fetchProducts();
    renderHome();
    updateAuthUI();
}

// --- API CALLS ---
async function checkSession() {
    try {
        const res = await fetch('/api/me');
        if (res.ok) {
            currentUser = await res.json();
        }
    } catch (e) { console.error(e); }
}

async function fetchProducts() {
    const res = await fetch('/api/products');
    products = await res.json();
}

// --- AUTH UI UPDATE ---
function updateAuthUI() {
    const authLinks = document.getElementById('auth-links');
    if (currentUser) {
        let adminLink = currentUser.isAdmin ? `<button onclick="renderAdminPanel()" class="px-4 py-2 bg-gradient-to-r from-rose-500 to-violet-600 rounded-lg font-bold hover:shadow-lg hover:shadow-rose-500/20 transition">Admin Panel</button>` : '';
        authLinks.innerHTML = `
            ${adminLink}
            <span class="text-gray-300 font-medium">Merhaba, <b class="text-white">${currentUser.username}</b></span>
            <button onclick="renderOrders()" class="text-gray-300 hover:text-white font-medium transition">Siparişlerim</button>
            <button onclick="logout()" class="text-red-400 hover:text-red-300 font-medium transition">Çıkış</button>
        `;
    } else {
        authLinks.innerHTML = `
            <button onclick="renderLogin()" class="text-gray-300 hover:text-white font-medium transition">Giriş Yap</button>
            <button onclick="renderRegister()" class="px-5 py-2.5 bg-gradient-to-r from-rose-600 to-violet-600 rounded-lg font-bold hover:shadow-lg hover:shadow-rose-500/20 transition transform hover:scale-105">Kayıt Ol</button>
        `;
    }
}

// --- RENDER HOME ---
function renderHome() {
    const featuredProducts = products.slice(0, 3);
    const allProducts = products;

    let html = `
        <!-- Hero Section -->
        <div class="relative mb-16 -mx-6 px-6 py-20 bg-gradient-to-br from-rose-600/10 via-transparent to-violet-600/10 border-y border-white/5 overflow-hidden">
            <div class="absolute inset-0 opacity-10">
                <div class="absolute top-0 left-0 w-96 h-96 bg-rose-500 rounded-full blur-[150px]"></div>
                <div class="absolute bottom-0 right-0 w-96 h-96 bg-violet-500 rounded-full blur-[150px]"></div>
            </div>
            
            <div class="relative z-10 max-w-4xl mx-auto text-center">
                <h1 class="text-6xl font-black mb-6 leading-tight">
                    Dijital Oyun <span class="gradient-text">Cenneti</span>
                </h1>
                <p class="text-xl text-gray-400 mb-10 max-w-2xl mx-auto">
                    En popüler oyunları, en uygun fiyatlarla satın alın. Anında teslimat, güvenli ödeme.
                </p>
                <div class="flex gap-4 justify-center items-center">
                    <button onclick="document.getElementById('products-section').scrollIntoView({behavior: 'smooth'})" class="px-8 py-4 bg-white text-black rounded-xl font-bold hover:bg-gray-100 transition transform hover:scale-105 flex items-center gap-2">
                        <span>Alışverişe Başla</span>
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                        </svg>
                    </button>
                    <div class="flex items-center gap-2 text-sm text-gray-400">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>Güvenli Ödeme</span>
                    </div>
                </div>
            </div>
        </div>

        <!-- Featured Products -->
        ${featuredProducts.length > 0 ? `
        <div class="mb-16">
            <div class="flex items-center justify-between mb-8">
                <h2 class="text-3xl font-bold">⭐ Öne Çıkanlar</h2>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                ${featuredProducts.map(p => `
                    <div class="product-card glass-card rounded-2xl p-6 group cursor-pointer" onclick="addToCart(${p.id})">
                        <div class="aspect-square rounded-xl overflow-hidden mb-4 bg-gray-800">
                            <img src="${p.image_url}" alt="${p.title}" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500">
                        </div>
                        <h3 class="font-bold text-lg mb-2 line-clamp-1">${p.title}</h3>
                        <p class="text-gray-400 text-sm mb-4 line-clamp-2">${p.description || 'Digital Key'}</p>
                        <div class="flex items-center justify-between">
                            <span class="text-2xl font-bold text-rose-400">${p.price.toFixed(2)} ₺</span>
                            <button class="px-4 py-2 bg-gradient-to-r from-rose-600 to-violet-600 rounded-lg font-medium text-sm hover:shadow-lg hover:shadow-rose-500/30 transition transform group-hover:scale-105">
                                Sepete Ekle
                            </button>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
        ` : ''}

        <!-- All Products -->
        <div id="products-section">
            <div class="flex items-center justify-between mb-8">
                <h2 class="text-3xl font-bold">🎮 Tüm Ürünler</h2>
                <span class="text-gray-400">${allProducts.length} ürün</span>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                ${allProducts.map(p => `
                    <div class="product-card glass-card rounded-2xl p-5 group cursor-pointer" onclick="addToCart(${p.id})">
                        <div class="aspect-square rounded-xl overflow-hidden mb-4 bg-gray-800">
                            <img src="${p.image_url}" alt="${p.title}" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500">
                        </div>
                        <h3 class="font-bold text-base mb-2 line-clamp-1">${p.title}</h3>
                        <div class="flex items-center justify-between">
                            <span class="text-xl font-bold text-rose-400">${p.price.toFixed(2)} ₺</span>
                            <button class="p-2 bg-rose-600/10 hover:bg-rose-600 text-rose-400 hover:text-white rounded-lg transition">
                                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                </svg>
                            </button>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;

    app.innerHTML = html;
}

// --- RENDER LOGIN ---
function renderLogin() {
    app.innerHTML = `
        <div class="min-h-[70vh] flex items-center justify-center py-12">
            <div class="glass-card w-full max-w-md p-8 rounded-2xl">
                <div class="text-center mb-8">
                    <div class="inline-block p-4 bg-gradient-to-br from-rose-500 to-violet-600 rounded-2xl mb-4">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                    </div>
                    <h2 class="text-3xl font-bold">Hoş Geldin!</h2>
                    <p class="text-gray-400 mt-2">Hesabına giriş yap</p>
                </div>

                <form onsubmit="event.preventDefault(); handleLogin()" class="space-y-5">
                    <div>
                        <label class="block text-sm font-medium text-gray-300 mb-2">Kullanıcı Adı</label>
                        <input type="text" id="login-username" class="w-full bg-[#0f172a] border border-white/10 rounded-xl p-4 text-white focus:border-rose-500 focus:ring-1 focus:ring-rose-500 focus:outline-none transition" required>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-300 mb-2">Şifre</label>
                        <input type="password" id="login-password" class="w-full bg-[#0f172a] border border-white/10 rounded-xl p-4 text-white focus:border-rose-500 focus:ring-1 focus:ring-rose-500 focus:outline-none transition" required>
                    </div>
                    <button type="submit" class="w-full bg-gradient-to-r from-rose-600 to-violet-600 hover:from-rose-500 hover:to-violet-500 text-white py-4 rounded-xl font-bold transition transform hover:scale-[1.02]">
                        Giriş Yap
                    </button>
                </form>

                <p class="text-center text-gray-400 mt-6">
                    Hesabın yok mu? <button onclick="renderRegister()" class="text-rose-400 hover:text-rose-300 font-medium">Kayıt Ol</button>
                </p>
            </div>
        </div>
    `;
}

// --- RENDER REGISTER ---
function renderRegister() {
    app.innerHTML = `
        <div class="min-h-[70vh] flex items-center justify-center py-12">
            <div class="glass-card w-full max-w-md p-8 rounded-2xl">
                <div class="text-center mb-8">
                    <div class="inline-block p-4 bg-gradient-to-br from-rose-500 to-violet-600 rounded-2xl mb-4">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                        </svg>
                    </div>
                    <h2 class="text-3xl font-bold">Hesap Oluştur</h2>
                    <p class="text-gray-400 mt-2">Hemen üye ol, alışverişe başla</p>
                </div>

                <form onsubmit="event.preventDefault(); handleRegister()" class="space-y-5">
                    <div>
                        <label class="block text-sm font-medium text-gray-300 mb-2">Kullanıcı Adı</label>
                        <input type="text" id="reg-username" class="w-full bg-[#0f172a] border border-white/10 rounded-xl p-4 text-white focus:border-rose-500 focus:ring-1 focus:ring-rose-500 focus:outline-none transition" required>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-300 mb-2">Şifre</label>
                        <input type="password" id="reg-password" class="w-full bg-[#0f172a] border border-white/10 rounded-xl p-4 text-white focus:border-rose-500 focus:ring-1 focus:ring-rose-500 focus:outline-none transition" required>
                    </div>
                    <button type="submit" class="w-full bg-gradient-to-r from-rose-600 to-violet-600 hover:from-rose-500 hover:to-violet-500 text-white py-4 rounded-xl font-bold transition transform hover:scale-[1.02]">
                        Kayıt Ol
                    </button>
                </form>

                <p class="text-center text-gray-400 mt-6">
                    Zaten hesabın var mı? <button onclick="renderLogin()" class="text-rose-400 hover:text-rose-300 font-medium">Giriş Yap</button>
                </p>
            </div>
        </div>
    `;
}

// --- AUTH HANDLERS ---
async function handleLogin() {
    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;

    const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
    });

    const data = await res.json();
    if (data.success) {
        currentUser = data.user;
        updateAuthUI();
        renderHome();
    } else {
        alert('❌ ' + (data.error || 'Giriş başarısız'));
    }
}

async function handleRegister() {
    const username = document.getElementById('reg-username').value;
    const password = document.getElementById('reg-password').value;

    const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
    });

    const data = await res.json();
    if (data.success) {
        alert('✅ Kayıt başarılı! Şimdi giriş yapabilirsiniz.');
        renderLogin();
    } else {
        alert('❌ ' + (data.error || 'Kayıt başarısız'));
    }
}

async function logout() {
    await fetch('/api/logout', { method: 'POST' });
    currentUser = null;
    updateAuthUI();
    renderHome();
}

// --- RENDER ORDERS ---
async function renderOrders() {
    const res = await fetch('/api/orders');
    const orders = await res.json();

    let html = `
        <div class="max-w-4xl mx-auto">
            <h2 class="text-4xl font-bold mb-8 flex items-center gap-3">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-10 w-10 text-rose-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                Siparişlerim
            </h2>
    `;

    if (orders.length === 0) {
        html += `
            <div class="glass-card rounded-2xl p-12 text-center">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-20 w-20 mx-auto mb-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                </svg>
                <p class="text-gray-400 text-lg">Henüz hiç siparişiniz yok</p>
            </div>
        `;
    } else {
        html += `<div class="space-y-6">`;
        orders.forEach(o => {
            const items = o.items.split(',');
            const keys = o.keys.split(',');

            html += `
                <div class="glass-card rounded-2xl p-6 border-l-4 border-rose-500">
                    <div class="flex justify-between items-start mb-4 pb-4 border-b border-white/5">
                        <div>
                            <span class="text-gray-400 text-sm">Sipariş #${o.id}</span>
                            <div class="text-sm text-gray-500">${new Date(o.date).toLocaleString('tr-TR')}</div>
                        </div>
                        <div class="text-right">
                            <div class="text-2xl font-bold text-rose-400">${o.total.toFixed(2)} ₺</div>
                            <span class="inline-block px-3 py-1 bg-green-500/10 text-green-400 text-xs font-medium rounded-full mt-1">Tamamlandı</span>
                        </div>
                    </div>
                    <div class="space-y-3">
            `;

            items.forEach((item, i) => {
                html += `
                    <div class="flex justify-between items-center bg-[#0f172a] p-4 rounded-xl">
                        <div>
                            <div class="font-semibold text-white mb-1">${item}</div>
                            <code class="text-xs text-gray-500">Kod:</code>
                        </div>
                        <code class="bg-gray-800 px-4 py-2 rounded-lg text-green-400 font-mono text-sm select-all border border-green-500/20">${keys[i]}</code>
                    </div>
                `;
            });

            html += `
                    </div>
                </div>
            `;
        });
        html += `</div>`;
    }

    html += `</div>`;
    app.innerHTML = html;
}

// --- ADMIN PANEL ---
async function renderAdminPanel() {
    if (!currentUser || !currentUser.isAdmin) return renderHome();

    const statsRes = await fetch('/api/admin/stats');
    const stats = await statsRes.json();

    const ordersRes = await fetch('/api/admin/orders');
    const orders = await ordersRes.json();

    let html = `
        <div class="mb-8 flex justify-between items-center">
            <h2 class="text-4xl font-bold flex items-center gap-3">
                <span class="p-2 bg-rose-500/10 rounded-xl">⚡</span>
                Admin Paneli
            </h2>
            <button onclick="openProductModal()" class="px-6 py-3 bg-green-600 hover:bg-green-500 text-white rounded-xl font-bold transition flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Yeni Ürün Ekle
            </button>
        </div>

        <!-- Stats -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            <div class="glass-card p-6 rounded-2xl border-l-4 border-green-500">
                <div class="flex items-center justify-between">
                    <div>
                        <h3 class="text-gray-400 text-sm uppercase tracking-wide mb-2">Toplam Ciro</h3>
                        <p class="text-3xl font-bold text-green-400">${stats.revenue.toFixed(2)} ₺</p>
                    </div>
                    <div class="p-3 bg-green-500/10 rounded-xl">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                </div>
            </div>
            <div class="glass-card p-6 rounded-2xl border-l-4 border-blue-500">
                <div class="flex items-center justify-between">
                    <div>
                        <h3 class="text-gray-400 text-sm uppercase tracking-wide mb-2">Toplam Sipariş</h3>
                        <p class="text-3xl font-bold text-blue-400">${stats.orders}</p>
                    </div>
                    <div class="p-3 bg-blue-500/10 rounded-xl">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                        </svg>
                    </div>
                </div>
            </div>
            <div class="glass-card p-6 rounded-2xl border-l-4 border-violet-500">
                <div class="flex items-center justify-between">
                    <div>
                        <h3 class="text-gray-400 text-sm uppercase tracking-wide mb-2">Kullanıcılar</h3>
                        <p class="text-3xl font-bold text-violet-400">${stats.users}</p>
                    </div>
                    <div class="p-3 bg-violet-500/10 rounded-xl">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 text-violet-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                    </div>
                </div>
            </div>
        </div>

        <!-- Product Management -->
        <div class="mb-10">
            <h3 class="text-2xl font-bold mb-6">Ürün Yönetimi</h3>
            <div class="glass-card rounded-2xl overflow-hidden">
                <table class="w-full">
                    <thead class="bg-[#0f172a] text-gray-400 text-sm uppercase tracking-wider">
                        <tr>
                            <th class="p-4 text-left">ID</th>
                            <th class="p-4 text-left">Ürün</th>
                            <th class="p-4 text-left">Fiyat</th>
                            <th class="p-4 text-left">Stok Kodu</th>
                            <th class="p-4 text-right">İşlemler</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-white/5">
                        ${products.map(p => `
                            <tr class="hover:bg-white/5 transition">
                                <td class="p-4 text-gray-500 font-mono">#${p.id}</td>
                                <td class="p-4 font-semibold">${p.title}</td>
                                <td class="p-4 text-green-400 font-bold">${p.price.toFixed(2)} ₺</td>
                                <td class="p-4 font-mono text-xs text-gray-400">${p.stock_key || 'N/A'}</td>
                                <td class="p-4 text-right">
                                    <button onclick="deleteProduct(${p.id})" class="px-3 py-1.5 bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white rounded-lg text-sm font-medium transition">
                                        Sil
                                    </button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>

        <!-- Orders -->
        <div>
            <h3 class="text-2xl font-bold mb-6">Son Siparişler</h3>
            <div class="space-y-4">
                ${orders.map(o => `
                    <div class="glass-card p-5 rounded-2xl flex justify-between items-center hover:border-rose-500/30 transition">
                        <div>
                            <div class="flex items-center gap-3 mb-2">
                                <span class="font-bold text-white">#${o.id}</span>
                                <span class="text-gray-400 text-sm">${o.username}</span>
                            </div>
                            <div class="text-sm text-gray-500">${o.items}</div>
                            <div class="text-xs text-rose-400 mt-1">Game UID: ${o.game_uid || 'N/A'}</div>
                        </div>
                        <div class="text-right">
                            <div class="font-bold text-green-400 text-xl">${o.total.toFixed(2)} ₺</div>
                            <div class="text-xs text-gray-500">${new Date(o.date).toLocaleDateString('tr-TR')}</div>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;

    app.innerHTML = html;
}

// --- PRODUCT MANAGEMENT ---
function openProductModal() {
    document.getElementById('product-modal').classList.remove('hidden');
}

async function saveProduct() {
    const data = {
        title: document.getElementById('prod-title').value,
        description: document.getElementById('prod-desc').value,
        price: parseFloat(document.getElementById('prod-price').value),
        image_url: document.getElementById('prod-img').value,
        category: document.getElementById('prod-cat').value,
        stock_key: document.getElementById('prod-key').value
    };

    const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });

    if (res.ok) {
        document.getElementById('product-modal').classList.add('hidden');
        await fetchProducts();
        renderAdminPanel();
    } else {
        alert('❌ Hata oluştu');
    }
}

async function deleteProduct(id) {
    if (!confirm('Bu ürünü silmek istediğinize emin misiniz?')) return;
    const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
    if (res.ok) {
        await fetchProducts();
        renderAdminPanel();
    }
}

// --- PAYMENT LOGIC ---
function openPaymentModal() {
    if (!currentUser) {
        alert('⚠️ Satın almak için giriş yapmalısınız.');
        renderLogin();
        toggleCart();
        return;
    }
    if (cart.length === 0) return;

    const total = cart.reduce((sum, p) => sum + p.price, 0);
    document.getElementById('payment-total').textContent = total.toFixed(2) + ' ₺';
    document.getElementById('game-uid').value = currentUser.username;

    toggleCart();
    document.getElementById('payment-modal').classList.remove('hidden');
}

function closePaymentModal() {
    document.getElementById('payment-modal').classList.add('hidden');
}

async function processPayment() {
    const btn = document.getElementById('pay-btn');
    const originalText = btn.innerHTML;
    const gameUid = document.getElementById('game-uid').value;

    btn.disabled = true;
    btn.innerHTML = `<div class="spinner"></div> İşleniyor...`;

    try {
        const orderRes = await fetch('/api/checkout', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                cart: cart.map(p => p.id),
                gameUid: gameUid
            })
        });

        const orderData = await orderRes.json();

        if (orderData.success) {
            closePaymentModal();
            alert('✅ Siparişiniz Alındı! Ödeme kontrol edildikten sonra kodlarınız teslim edilecektir.');
            cart = [];
            updateCartUI();
            renderOrders();
        } else {
            throw new Error(orderData.error);
        }

    } catch (err) {
        alert('❌ Hata: ' + err.message);
    } finally {
        btn.disabled = false;
        btn.innerHTML = originalText;
    }
}


// --- CART LOGIC ---
function addToCart(id) {
    const product = products.find(p => p.id === id);
    if (product) {
        cart.push(product);
        updateCartUI();

        // Show notification
        const toast = document.createElement('div');
        toast.className = 'fixed top-24 right-6 glass-card p-4 rounded-xl z-50 animate-slide-in-right';
        toast.innerHTML = `
            <div class="flex items-center gap-3">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span class="font-medium">Sepete eklendi!</span>
            </div>
        `;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 2000);
    }
}

function removeFromCart(index) {
    cart.splice(index, 1);
    updateCartUI();
}

function updateCartUI() {
    const countEl = document.getElementById('cart-count');
    const itemsEl = document.getElementById('cart-items');
    const totalEl = document.getElementById('cart-total');

    countEl.textContent = cart.length;
    countEl.classList.toggle('hidden', cart.length === 0);

    if (cart.length === 0) {
        itemsEl.innerHTML = `
            <div class="flex flex-col items-center justify-center h-full text-gray-500 opacity-50">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-16 w-16 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                <p>Sepetiniz boş</p>
            </div>
        `;
        totalEl.textContent = '0.00 ₺';
        return;
    }

    let html = '';
    let total = 0;

    cart.forEach((p, i) => {
        total += p.price;
        html += `
            <div class="flex items-center gap-3 bg-[#0f172a] p-3 rounded-xl">
                <img src="${p.image_url}" class="w-12 h-12 rounded-lg object-cover">
                <div class="flex-1">
                    <div class="font-semibold text-sm line-clamp-1">${p.title}</div>
                    <div class="text-xs text-rose-400 font-bold">${p.price.toFixed(2)} ₺</div>
                </div>
                <button onclick="removeFromCart(${i})" class="p-2 hover:bg-red-500/10 text-red-400 rounded-lg transition">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                </button>
            </div>
        `;
    });

    itemsEl.innerHTML = html;
    totalEl.textContent = total.toFixed(2) + ' ₺';
}

function toggleCart() {
    const modal = document.getElementById('cart-modal');
    const panel = document.getElementById('cart-panel');

    if (modal.classList.contains('hidden')) {
        modal.classList.remove('hidden');
        setTimeout(() => panel.classList.remove('translate-x-full'), 10);
    } else {
        panel.classList.add('translate-x-full');
        setTimeout(() => modal.classList.add('hidden'), 300);
    }
}

// Start
init();
