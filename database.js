const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcrypt');

const db = new sqlite3.Database('./shop.db', (err) => {
    if (err) {
        console.error('Error opening database', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        initDb();
    }
});

function initDb() {
    db.serialize(() => {
        // Users Table
        db.run(`CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE,
            password TEXT,
            balance REAL DEFAULT 0,
            is_admin INTEGER DEFAULT 0
        )`, () => {
            // Seed Admin User
            const adminPass = bcrypt.hashSync('admin123', 10);
            db.run("INSERT OR IGNORE INTO users (username, password, is_admin) VALUES (?, ?, ?)", ['admin', adminPass, 1]);
        });

        // Products Table
        db.run(`CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT,
            description TEXT,
            price REAL,
            image_url TEXT,
            category TEXT,
            stock_key TEXT
        )`);

        // Orders Table
        db.run(`CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            total REAL,
            items TEXT,
            keys TEXT,
            game_uid TEXT,
            FOREIGN KEY (user_id) REFERENCES users (id)
        )`);

        // Order Items Table
        db.run(`CREATE TABLE IF NOT EXISTS order_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            order_id INTEGER,
            product_id INTEGER,
            FOREIGN KEY (order_id) REFERENCES orders (id),
            FOREIGN KEY (product_id) REFERENCES products (id)
        )`);

        // Seed Products if empty
        db.get("SELECT count(*) as count FROM products", (err, row) => {
            if (row && row.count === 0) {
                console.log("Seeding database...");
                const products = [
                    { title: "Valorant 175 VP", desc: "Instant Delivery", price: 35.00, img: "https://images.unsplash.com/photo-1624138784181-dc7f5b75e52e?w=500&auto=format&fit=crop&q=60", cat: "Valorant", key: "VP-175-XXXX-YYYY" },
                    { title: "Valorant 1450 VP", desc: "Best Seller", price: 250.00, img: "https://images.unsplash.com/photo-1624138784181-dc7f5b75e52e?w=500&auto=format&fit=crop&q=60", cat: "Valorant", key: "VP-1450-AAAA-BBBB" },
                    { title: "Steam Random Key (Gold)", desc: "High value games guaranteed", price: 15.00, img: "https://images.unsplash.com/photo-1612287230217-969b698cb8d1?w=500&auto=format&fit=crop&q=60", cat: "Steam", key: "STEAM-GOLD-1234-5678" },
                    { title: "Steam Random Key (Diamond)", desc: "AAA Games chance", price: 45.00, img: "https://images.unsplash.com/photo-1612287230217-969b698cb8d1?w=500&auto=format&fit=crop&q=60", cat: "Steam", key: "STEAM-DIAMOND-9999-8888" },
                    { title: "League of Legends 840 RP", desc: "TR Server", price: 80.00, img: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=500&auto=format&fit=crop&q=60", cat: "LoL", key: "RP-840-QWER-TYUI" },
                    { title: "Netflix 1 Month UHD", desc: "Shared Account", price: 25.00, img: "https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?w=500&auto=format&fit=crop&q=60", cat: "Accounts", key: "user:pass@netflix.com" },
                ];

                const stmt = db.prepare("INSERT INTO products (title, description, price, image_url, category, stock_key) VALUES (?, ?, ?, ?, ?, ?)");
                products.forEach(p => {
                    stmt.run(p.title, p.desc, p.price, p.img, p.cat, p.key);
                });
                stmt.finalize();
            }
        });
    });
}

module.exports = db;
