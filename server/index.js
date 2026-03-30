import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import morgan from 'morgan';
import pool from './db.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));
function authMiddleware(req, res, next) {
    const header = req.headers.authorization;

    if (!header) return res.status(401).json({ message: 'No token provided' });

    const token = header.split(' ')[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(403).json({ message: 'Invalid token' });
    }
}
// Health check
app.get('/api/health', async (req, res) => {
    try {
        const result = await pool.query('SELECT NOW()');
        res.json({
            status: 'OK',
            message: 'Server is running and database is connected',
            time: result.rows[0].now
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET all products
app.get('/api/products', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM products ORDER BY name ASC');
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// CREATE product
app.post('/api/products', async (req, res) => {
    try {
        const { name, sku, barcode, category_id, tax_rate, min_stock_level, image_url } = req.body;

        const result = await pool.query(
            `INSERT INTO products 
      (name, sku, barcode, category_id, tax_rate, min_stock_level, image_url)
      VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
            [name, sku, barcode, category_id, tax_rate, min_stock_level, image_url]
        );

        res.status(201).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// UPDATE product
app.put('/api/products/:id', async (req, res) => {
    try {
        const { name, sku, barcode, category_id, tax_rate, min_stock_level, image_url } = req.body;
        const { id } = req.params;

        const result = await pool.query(
            `UPDATE products 
       SET name=$1, sku=$2, barcode=$3, category_id=$4, tax_rate=$5, min_stock_level=$6, image_url=$7
       WHERE id=$8 RETURNING *`,
            [name, sku, barcode, category_id, tax_rate, min_stock_level, image_url, id]
        );

        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// DELETE product
app.delete('/api/products/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await pool.query('DELETE FROM products WHERE id=$1', [id]);
        res.json({ message: 'Product deleted' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Auth placeholder
app.post('/api/auth/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        const result = await pool.query(
            'SELECT * FROM users WHERE username=$1',
            [username]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({ message: 'User not found' });
        }

        const user = result.rows[0];

        const match = await bcrypt.compare(password, user.password_hash);
        if (!match) {
            return res.status(401).json({ message: 'Wrong password' });
        }

        const token = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.json({
            token,
            user: { id: user.id, username: user.username, role: user.role }
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});
app.post('/api/batches', async (req, res) => {
    try {
        console.log("REQUEST BODY:", req.body); // 👈 ADD THIS

        const { product_id, batch_code, expiry_date, current_stock, cost_price, selling_price } = req.body;

        const result = await pool.query(
            `INSERT INTO batches 
       (product_id, batch_code, expiry_date, current_stock, cost_price, selling_price)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
            [product_id, batch_code, expiry_date, current_stock, cost_price, selling_price]
        );

        res.status(201).json(result.rows[0]);

    } catch (error) {
        console.error("BATCH INSERT ERROR:", error); // 👈 FULL ERROR
        res.status(500).json({ error: error.message });
    }
});
// GET all batches
app.get('/api/batches', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT b.*, p.name AS product_name
       FROM batches b
       JOIN products p ON b.product_id = p.id
       ORDER BY b.expiry_date ASC`
        );
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});
app.get('/api/batches/:product_id', async (req, res) => {
    try {
        const { product_id } = req.params;

        const result = await pool.query(
            `SELECT * FROM batches 
       WHERE product_id = $1
       ORDER BY expiry_date ASC`,
            [product_id]
        );

        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});
app.put('/api/batches/:id', async (req, res) => {
    try {
        const { expiry_date, current_stock, cost_price, selling_price } = req.body;
        const { id } = req.params;

        const result = await pool.query(
            `UPDATE batches 
       SET expiry_date=$1, current_stock=$2, cost_price=$3, selling_price=$4
       WHERE id=$5 RETURNING *`,
            [expiry_date, current_stock, cost_price, selling_price, id]
        );

        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});
app.delete('/api/batches/:id', async (req, res) => {
    try {
        const { id } = req.params;

        await pool.query('DELETE FROM batches WHERE id=$1', [id]);

        res.json({ message: 'Batch deleted' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});
app.post('/api/sales', authMiddleware, async (req, res) => {
    const client = await pool.connect();

    try {
        const { customer_id, payment_mode, items } = req.body;
        const user_id = req.user.id; // from JWT
        if (!payment_mode) {
            return res.status(400).json({ message: "payment_mode is required" });
        }
        /*
          items = [
            { product_id: 1, quantity: 3, unit_price: 120 },
            { product_id: 2, quantity: 2, unit_price: 50 }
          ]
        */

        await client.query('BEGIN');

        let total_amount = 0;
        let tax_amount = 0;
        let discount_amount = 0;

        // Create sale
        const saleResult = await client.query(
            `INSERT INTO sales (invoice_number, customer_id, user_id, total_amount, tax_amount, discount_amount, payment_mode)
       VALUES (CONCAT('INV-', EXTRACT(EPOCH FROM NOW())), $1,$2,$3,$4,$5,$6)
       RETURNING *`,
            [customer_id, user_id, total_amount, tax_amount, discount_amount, payment_mode]
        );

        const sale_id = saleResult.rows[0].id;

        // Loop products
        for (const item of items) {
            let remainingQty = item.quantity;

            // Get batches FIFO
            const batchResult = await client.query(
                `SELECT * FROM batches
         WHERE product_id = $1 AND current_stock > 0
         ORDER BY expiry_date ASC`,
                [item.product_id]
            );

            for (const batch of batchResult.rows) {
                if (remainingQty <= 0) break;

                const usedQty = Math.min(batch.current_stock, remainingQty);

                // Insert sale item
                await client.query(
                    `INSERT INTO sale_items (sale_id, product_id, batch_id, quantity, unit_price, total)
           VALUES ($1,$2,$3,$4,$5,$6)`,
                    [sale_id, item.product_id, batch.id, usedQty, item.unit_price, usedQty * item.unit_price]
                );

                // Update batch stock
                await client.query(
                    `UPDATE batches SET current_stock = current_stock - $1 WHERE id = $2`,
                    [usedQty, batch.id]
                );

                total_amount += usedQty * item.unit_price;
                remainingQty -= usedQty;
            }

            if (remainingQty > 0) {
                throw new Error(`Not enough stock for product ${item.product_id}`);
            }
        }

        // Update totals
        await client.query(
            `UPDATE sales SET total_amount=$1, tax_amount=$2, discount_amount=$3 WHERE id=$4`,
            [total_amount, tax_amount, discount_amount, sale_id]
        );

        await client.query('COMMIT');

        res.status(201).json({
            message: 'Sale completed successfully',
            sale_id,
            total_amount
        });

    } catch (error) {
        await client.query('ROLLBACK');
        res.status(500).json({ error: error.message });
    } finally {
        client.release();
    }
});
// GET receipt for a sale
app.get('/api/sales/:id/receipt', authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;

        const saleResult = await pool.query(
            `SELECT s.*, u.username 
             FROM sales s
             JOIN users u ON s.user_id = u.id
             WHERE s.id = $1`,
            [id]
        );

        if (saleResult.rows.length === 0) {
            return res.status(404).json({ message: 'Sale not found' });
        }

        const itemsResult = await pool.query(
            `SELECT si.*, p.name AS product_name
             FROM sale_items si
             JOIN products p ON si.product_id = p.id
             WHERE si.sale_id = $1`,
            [id]
        );

        res.json({
            sale: saleResult.rows[0],
            items: itemsResult.rows
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
});
// Printable receipt (plain text)
app.get('/api/sales/:id/receipt/print', authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;

        const saleResult = await pool.query(
            `SELECT s.*, u.username
       FROM sales s
       JOIN users u ON s.user_id = u.id
       WHERE s.id = $1`,
            [id]
        );

        if (saleResult.rows.length === 0) {
            return res.status(404).send('Sale not found');
        }

        const itemsResult = await pool.query(
            `SELECT si.*, p.name AS product_name
       FROM sale_items si
       JOIN products p ON si.product_id = p.id
       WHERE si.sale_id = $1`,
            [id]
        );

        const sale = saleResult.rows[0];
        const items = itemsResult.rows;

        // Build printable text
        const lines = [];
        lines.push('        EXPRONIX POS');
        lines.push('------------------------------');
        lines.push(`Invoice: ${sale.invoice_number}`);
        lines.push(`Cashier: ${sale.username}`);
        lines.push(`Payment: ${sale.payment_mode}`);
        lines.push(`Date   : ${new Date(sale.created_at).toLocaleString()}`);
        lines.push('------------------------------');
        lines.push('Item                Qty   Amt');

        for (const it of items) {
            const name = (it.product_name || '').slice(0, 18).padEnd(18, ' ');
            const qty = String(it.quantity).padStart(3, ' ');
            const amt = Number(it.total).toFixed(2).padStart(6, ' ');
            lines.push(`${name}  ${qty}  ${amt}`);
        }

        lines.push('------------------------------');
        lines.push(`TOTAL: ${Number(sale.total_amount).toFixed(2)}`);
        lines.push('------------------------------');
        lines.push('  Thank you! Visit again :)');

        const receiptText = lines.join('\n');

        // Return plain text (best for printing)
        res.setHeader('Content-Type', 'text/plain');
        res.send(receiptText);

    } catch (error) {
        console.error("PRINT RECEIPT ERROR:", error);
        res.status(500).json({ error: error.message });
    }
});
app.get('/api/alerts/expired', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT b.*, p.name AS product_name
       FROM batches b
       JOIN products p ON b.product_id = p.id
       WHERE b.expiry_date < CURRENT_DATE
       ORDER BY b.expiry_date ASC`
        );

        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});
app.get('/api/alerts/near-expiry', async (req, res) => {
    try {
        const days = req.query.days || 7;

        const result = await pool.query(
            `SELECT b.*, p.name AS product_name
       FROM batches b
       JOIN products p ON b.product_id = p.id
       WHERE b.expiry_date BETWEEN CURRENT_DATE AND CURRENT_DATE + $1::int
       ORDER BY b.expiry_date ASC`,
            [days]
        );

        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});
app.post('/api/auth/register', async (req, res) => {
    try {
        const { username, password, role } = req.body;

        const hash = await bcrypt.hash(password, 10);

        const result = await pool.query(
            `INSERT INTO users (username, password_hash, role)
       VALUES ($1,$2,$3) RETURNING id, username, role`,
            [username, hash, role]
        );

        res.status(201).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});
app.post('/api/auth/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        const result = await pool.query(
            'SELECT * FROM users WHERE username=$1',
            [username]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({ message: 'User not found' });
        }

        const user = result.rows[0];

        const match = await bcrypt.compare(password, user.password_hash);
        if (!match) {
            return res.status(401).json({ message: 'Wrong password' });
        }

        const token = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.json({
            token,
            user: { id: user.id, username: user.username, role: user.role }
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Start server LAST
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});