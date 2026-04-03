import express from 'express';
import cors from 'cors';
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const PORT = Number(process.env.PORT || 3000);
const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'data.sqlite');

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');

db.exec(`
CREATE TABLE IF NOT EXISTS customers (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  mobile TEXT NOT NULL UNIQUE,
  reminderEnabled INTEGER NOT NULL,
  createdAt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  price REAL NOT NULL,
  barcode TEXT NOT NULL UNIQUE,
  createdAt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS transactions (
  id INTEGER PRIMARY KEY,
  customerId INTEGER NOT NULL,
  transactionType TEXT NOT NULL,
  amount REAL NOT NULL,
  productName TEXT NOT NULL,
  note TEXT NOT NULL,
  timestamp TEXT NOT NULL,
  FOREIGN KEY(customerId) REFERENCES customers(id)
);

CREATE TABLE IF NOT EXISTS counters (
  name TEXT PRIMARY KEY,
  value INTEGER NOT NULL
);
`);

for (const name of ['customerIdCounter', 'productIdCounter', 'transactionIdCounter']) {
  db.prepare('INSERT OR IGNORE INTO counters (name, value) VALUES (?, 0)').run(name);
}

const getCounter = db.prepare('SELECT value FROM counters WHERE name = ?');
const bumpCounter = db.prepare('UPDATE counters SET value = value + 1 WHERE name = ?');

const getNextId = (name) => {
  const row = getCounter.get(name);
  if (!row) throw new Error(`Missing counter: ${name}`);
  const id = row.value;
  bumpCounter.run(name);
  return id;
};

const asCustomer = (row) => ({ ...row, id: BigInt(row.id), createdAt: BigInt(row.createdAt), reminderEnabled: !!row.reminderEnabled });
const asProduct = (row) => ({ ...row, id: BigInt(row.id), createdAt: BigInt(row.createdAt) });
const asTransaction = (row) => ({ ...row, id: BigInt(row.id), customerId: BigInt(row.customerId), timestamp: BigInt(row.timestamp) });

const jsonReplacer = (_key, value) => (typeof value === 'bigint' ? value.toString() : value);

app.use(cors());
app.use(express.json());

app.post('/api/addCustomer', (req, res) => {
  const { name, mobile } = req.body;
  const exists = db.prepare('SELECT 1 FROM customers WHERE mobile = ?').get(mobile);
  if (exists) return res.json({ __kind__: 'mobileNotUnique', mobileNotUnique: 'Mobile number already exists' });

  const customer = {
    id: getNextId('customerIdCounter'),
    name,
    mobile,
    reminderEnabled: true,
    createdAt: Date.now() * 1_000_000,
  };
  db.prepare('INSERT INTO customers (id, name, mobile, reminderEnabled, createdAt) VALUES (?, ?, ?, ?, ?)')
    .run(customer.id, customer.name, customer.mobile, customer.reminderEnabled ? 1 : 0, String(customer.createdAt));
  return res.json({ __kind__: 'ok', ok: { ...customer, id: String(customer.id), createdAt: String(customer.createdAt) } });
});

app.post('/api/updateCustomer', (req, res) => {
  const { id, input } = req.body;
  const numericId = Number(id);
  const existing = db.prepare('SELECT * FROM customers WHERE id = ?').get(numericId);
  if (!existing) return res.json({ __kind__: 'notFoundError', notFoundError: 'Customer does not exist' });

  if (existing.mobile !== input.mobile) {
    const exists = db.prepare('SELECT 1 FROM customers WHERE mobile = ?').get(input.mobile);
    if (exists) return res.json({ __kind__: 'mobileNotUnique', mobileNotUnique: 'Mobile number already exists' });
  }

  db.prepare('UPDATE customers SET name = ?, mobile = ?, reminderEnabled = ? WHERE id = ?')
    .run(input.name, input.mobile, input.reminderEnabled ? 1 : 0, numericId);
  const updated = db.prepare('SELECT * FROM customers WHERE id = ?').get(numericId);
  return res.json({ __kind__: 'ok', ok: { ...updated, id: String(updated.id), createdAt: String(updated.createdAt), reminderEnabled: !!updated.reminderEnabled } });
});

app.post('/api/deleteCustomer', (req, res) => {
  const numericId = Number(req.body.id);
  const existing = db.prepare('SELECT * FROM customers WHERE id = ?').get(numericId);
  if (!existing) return res.json({ __kind__: 'notFoundError', notFoundError: 'Customer does not exist' });

  db.prepare('DELETE FROM customers WHERE id = ?').run(numericId);
  db.prepare('DELETE FROM transactions WHERE customerId = ?').run(numericId);
  return res.json({ __kind__: 'ok', ok: { ...existing, id: String(existing.id), createdAt: String(existing.createdAt), reminderEnabled: !!existing.reminderEnabled } });
});

app.get('/api/getAllCustomers', (_req, res) => {
  const rows = db.prepare('SELECT * FROM customers ORDER BY id ASC').all();
  res.send(JSON.stringify(rows.map((r) => ({ ...r, id: String(r.id), createdAt: String(r.createdAt), reminderEnabled: !!r.reminderEnabled })), jsonReplacer));
});

app.get('/api/getCustomerById/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM customers WHERE id = ?').get(Number(req.params.id));
  if (!row) return res.json(null);
  return res.json({ ...row, id: String(row.id), createdAt: String(row.createdAt), reminderEnabled: !!row.reminderEnabled });
});

app.post('/api/addProduct', (req, res) => {
  const { name, price, barcode } = req.body;
  const exists = db.prepare('SELECT 1 FROM products WHERE barcode = ?').get(barcode);
  if (exists) return res.json({ __kind__: 'barcodeNotUnique', barcodeNotUnique: 'Barcode already exists' });

  const product = { id: getNextId('productIdCounter'), name, price, barcode, createdAt: Date.now() * 1_000_000 };
  db.prepare('INSERT INTO products (id, name, price, barcode, createdAt) VALUES (?, ?, ?, ?, ?)').run(product.id, product.name, product.price, product.barcode, String(product.createdAt));
  return res.json({ __kind__: 'ok', ok: { ...product, id: String(product.id), createdAt: String(product.createdAt) } });
});

app.post('/api/updateProduct', (req, res) => {
  const { id, input } = req.body;
  const numericId = Number(id);
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(numericId);
  if (!existing) return res.json({ __kind__: 'notFoundError', notFoundError: 'Product does not exist' });

  if (existing.barcode !== input.barcode) {
    const exists = db.prepare('SELECT 1 FROM products WHERE barcode = ?').get(input.barcode);
    if (exists) return res.json({ __kind__: 'barcodeNotUnique', barcodeNotUnique: 'Barcode already exists' });
  }

  db.prepare('UPDATE products SET name = ?, price = ?, barcode = ? WHERE id = ?').run(input.name, input.price, input.barcode, numericId);
  const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(numericId);
  return res.json({ __kind__: 'ok', ok: { ...updated, id: String(updated.id), createdAt: String(updated.createdAt) } });
});

app.post('/api/deleteProduct', (req, res) => {
  const numericId = Number(req.body.id);
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(numericId);
  if (!existing) return res.json({ __kind__: 'notFoundError', notFoundError: 'Product does not exist' });
  db.prepare('DELETE FROM products WHERE id = ?').run(numericId);
  return res.json({ __kind__: 'ok', ok: { ...existing, id: String(existing.id), createdAt: String(existing.createdAt) } });
});

app.get('/api/getAllProducts', (_req, res) => {
  const rows = db.prepare('SELECT * FROM products ORDER BY id ASC').all();
  return res.send(JSON.stringify(rows.map((r) => ({ ...r, id: String(r.id), createdAt: String(r.createdAt) }))));
});

app.get('/api/getProductByBarcode/:barcode', (req, res) => {
  const row = db.prepare('SELECT * FROM products WHERE barcode = ?').get(req.params.barcode);
  if (!row) return res.json(null);
  return res.json({ ...row, id: String(row.id), createdAt: String(row.createdAt) });
});

app.post('/api/addTransaction', (req, res) => {
  const { customerId, transactionType, amount, productName, note } = req.body;
  const customer = db.prepare('SELECT 1 FROM customers WHERE id = ?').get(Number(customerId));
  if (!customer) return res.json({ __kind__: 'notFoundError', notFoundError: `Customer with id ${customerId} does not exist.` });
  if (!(transactionType === 'udhaar' || transactionType === 'payment')) {
    return res.status(400).json({ error: "Invalid transaction type. Must be 'udhaar' or 'payment'." });
  }

  const transaction = {
    id: getNextId('transactionIdCounter'), customerId: Number(customerId), transactionType, amount, productName, note,
    timestamp: Date.now() * 1_000_000,
  };
  db.prepare('INSERT INTO transactions (id, customerId, transactionType, amount, productName, note, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .run(transaction.id, transaction.customerId, transaction.transactionType, transaction.amount, transaction.productName, transaction.note, String(transaction.timestamp));
  return res.json({ __kind__: 'ok', ok: { ...transaction, id: String(transaction.id), customerId: String(transaction.customerId), timestamp: String(transaction.timestamp) } });
});

app.post('/api/deleteTransaction', (req, res) => {
  const numericId = Number(req.body.id);
  const existing = db.prepare('SELECT * FROM transactions WHERE id = ?').get(numericId);
  if (!existing) return res.json({ __kind__: 'notFoundError', notFoundError: 'Transaction does not exist' });
  db.prepare('DELETE FROM transactions WHERE id = ?').run(numericId);
  return res.json({ __kind__: 'ok', ok: { ...existing, id: String(existing.id), customerId: String(existing.customerId), timestamp: String(existing.timestamp) } });
});

app.get('/api/getAllTransactions', (_req, res) => {
  const rows = db.prepare('SELECT * FROM transactions ORDER BY id ASC').all();
  return res.send(JSON.stringify(rows.map((r) => ({ ...r, id: String(r.id), customerId: String(r.customerId), timestamp: String(r.timestamp) }))));
});

app.get('/api/getCustomerTransactions/:customerId', (req, res) => {
  const rows = db.prepare('SELECT * FROM transactions WHERE customerId = ? ORDER BY id ASC').all(Number(req.params.customerId));
  return res.send(JSON.stringify(rows.map((r) => ({ ...r, id: String(r.id), customerId: String(r.customerId), timestamp: String(r.timestamp) }))));
});

app.get('/api/getCustomerBalance/:customerId', (req, res) => {
  const customerId = Number(req.params.customerId);
  const customer = db.prepare('SELECT 1 FROM customers WHERE id = ?').get(customerId);
  if (!customer) return res.status(404).json({ error: `Customer with id ${customerId} does not exist.` });
  const rows = db.prepare('SELECT transactionType, amount FROM transactions WHERE customerId = ?').all(customerId);
  let totalUdhaar = 0;
  let totalPaid = 0;
  for (const tx of rows) {
    if (tx.transactionType === 'udhaar') totalUdhaar += tx.amount;
    if (tx.transactionType === 'payment') totalPaid += tx.amount;
  }
  return res.json({ totalUdhaar, totalPaid, remaining: totalUdhaar - totalPaid });
});

const frontendDist = path.join(__dirname, 'src/frontend/dist');
app.use(express.static(frontendDist));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  return res.sendFile(path.join(frontendDist, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`);
});
