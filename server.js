const express = require('express');
const cookieSession = require('cookie-session');
const bcrypt = require('bcrypt');
const path = require('path');
const db = require('./database');

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(cookieSession({
    name: 'session',
    keys: ['secret-key-1', 'secret-key-2'],
    maxAge: 24 * 60 * 60 * 1000
}));

// Auth
app.post('/api/register', (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ error: 'Missing fields' });
    const hash = bcrypt.hashSync(password, 10);
    db.run("INSERT INTO users (username, password) VALUES (?, ?)", [username, hash], function (err) {
        if (err) {
            if (err.message.includes('UNIQUE')) return res.status(400).json({ error: 'Username taken' });
            return res.status(500).json({ error: err.message });
        }
        req.session.userId = this.lastID;
        res.json({ success: true, userId: this.lastID });
    });
});

app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    db.get("SELECT * FROM users WHERE username = ?", [username], (err, user) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!user) return res.status(401).json({ error: 'User not found' });
        if (bcrypt.compareSync(password, user.password)) {
            req.session.userId = user.id;
            req.session.isAdmin = user.is_admin;
            res.json({ success: true, user: { id: user.id, username: user.username, isAdmin: user.is_admin } });
        } else {
            res.status(401).json({ error: 'Invalid password' });
        }
    });
});

app.post('/api/logout', (req, res) => {
    req.session = null;
    res.json({ success: true });
});

app.get('/api/me', (req, res) => {
    if (!req.session.userId) return res.status(401).json({ error: 'Not logged in' });
    db.get("SELECT id, username, balance, is_admin FROM users WHERE id = ?", [req.session.userId], (err, user) => {
        if (user) res.json({ ...user, isAdmin: user.is_admin });
        else res.status(401).json({ error: 'User not found' });
    });
});

// Admin Middleware
const requireAdmin = (req, res, next) => {
    if (!req.session.userId || !req.session.isAdmin) {
        return res.status(403).json({ error: 'Admin access required' });
    }
    next();
};

// Admin Stats
app.get('/api/admin/stats', requireAdmin, (req, res) => {
    const stats = {};
    db.serialize(() => {
        db.get("SELECT COUNT(*) as count FROM users", (err, row) => stats.users = row.count);
        db.get("SELECT COUNT(*) as count FROM orders", (err, row) => stats.orders = row.count);
        db.get("SELECT SUM(total) as total FROM orders", (err, row) => {
            stats.revenue = row.total || 0;
            res.json(stats);
        });
    });
});

// Admin Orders
app.get('/api/admin/orders', requireAdmin, (req, res) => {
    db.all(`SELECT o.*, u.username FROM orders o JOIN users u ON o.user_id = u.id ORDER BY o.date DESC`,
        [], (err, rows) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(rows);
        }
    );
});

// Product Management
app.post('/api/products', requireAdmin, (req, res) => {
    const { title, description, price, image_url, category, stock_key } = req.body;
    db.run("INSERT INTO products (title, description, price, image_url, category, stock_key) VALUES (?, ?, ?, ?, ?, ?)",
        [title, description, price, image_url, category, stock_key],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true, id: this.lastID });
        }
    );
});

app.delete('/api/products/:id', requireAdmin, (req, res) => {
    db.run("DELETE FROM products WHERE id = ?", [req.params.id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

// Products (Public)
app.get('/api/products', (req, res) => {
    db.all("SELECT * FROM products", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Checkout
app.post('/api/checkout', (req, res) => {
    if (!req.session.userId) return res.status(401).json({ error: 'Login required' });
    const { cart, gameUid } = req.body;
    if (!cart || cart.length === 0) return res.status(400).json({ error: 'Cart is empty' });
    if (!gameUid) return res.status(400).json({ error: 'Game UID is required' });

    const placeholders = cart.map(() => '?').join(',');
    db.all(`SELECT * FROM products WHERE id IN (${placeholders})`, cart, (err, products) => {
        if (err) return res.status(500).json({ error: err.message });

        const total = products.reduce((sum, p) => sum + p.price, 0);
        const itemNames = products.map(p => p.title).join(', ');
        const keys = products.map(p => p.stock_key || 'PENDING').join(', ');

        db.run(`INSERT INTO orders (user_id, date, total, items, keys, game_uid) VALUES (?, ?, ?, ?, ?, ?)`,
            [req.session.userId, new Date().toISOString(), total, itemNames, keys, gameUid],
            function (err) {
                if (err) return res.status(500).json({ error: err.message });
                const orderId = this.lastID;

                // Insert order items
                const stmt = db.prepare('INSERT INTO order_items (order_id, product_id) VALUES (?, ?)');
                products.forEach(p => stmt.run(orderId, p.id));
                stmt.finalize();

                res.json({ success: true, orderId: orderId });
            }
        );
    });
});

// User Orders
app.get('/api/orders', (req, res) => {
    if (!req.session.userId) return res.status(401).json({ error: 'Login required' });
    db.all(`SELECT * FROM orders WHERE user_id = ? ORDER BY date DESC`,
        [req.session.userId],
        (err, rows) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(rows);
        }
    );
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
