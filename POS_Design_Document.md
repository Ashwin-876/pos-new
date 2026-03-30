# Modern Point of Sale (POS) System Design Document

## 1. POS System Overview
**System Name:** Expronix (Enterprise Edition)  
**Type:** Hybrid Cloud/Local Retail Management System  
**Description:** A comprehensive, modern Point of Sale solution designed for small to medium retail businesses. While it offers standard POS features like billing and inventory, its unique selling proposition (USP) is robust **expiry tracking** and **batch management** to minimize food waste and optimize stock rotation. The system features a modern, touch-friendly UI, real-time analytics, and seamless hardware integration (scanners, printers).

---

## 2. Target Users and Use Cases
| User Role | Responsibilities | Use Cases |
| :--- | :--- | :--- |
| **Store Manager/Admin** | Full System Control | Manage users, view profit/loss reports, configure tax settings, oversee inventory audits. |
| **Cashier/Operator** | Daily Operations | Scan items, process payments (Cash/Card/UPI), generate bills, handle returns. |
| **Inventory Manager** | Stock Control | Add products, manage batches, handle supplier orders, rack stock taking, monitor expiry dates. |
| **Customer** | End User | Receive digital receipts (QR/SMS), loyalty points tracking. |

---

## 3. System Architecture
The system follows a **Microservices-ready Monolithic** architecture for the MVP, decomposable into services later.

*   **Frontend (Client):** Single Page Application (SPA) running on a browser or wrapped as an Electron app for desktop.
*   **Backend (Server):** RESTful API handling business logic, authentication, and database transactions.
*   **Database:** Relational database for structured transactional data.
*   **Offline Sync Layer:** Local storage (IndexDB/PouchDB) on the client to allow billing when internet is down, syncing when online.

---

## 4. Technology Stack Recommendation
*   **Frontend:** React.js + Vite (Build Tool) + Tailwind CSS (Styling)
*   **State Management:** Redux Toolkit or React Query
*   **Backend:** Node.js with Express.js (High concurrency, good for I/O)
*   **Database:** PostgreSQL (Robust, ACID compliance)
*   **Authentication:** JWT (JSON Web Tokens) with refresh mechanism
*   **Deployment:** Docker containers, hosted on AWS/DigitalOcean or on-premise servers.

---

## 5. Complete Module List
1.  **Authentication & Security** (Login, Roles, Audit Logs)
2.  **Inventory & Stock** (Products, Batches, Categories, Expiry)
3.  **Sales & Billing** (POS Interface, Cart, Discounts, Taxes)
4.  **Customer Management** (CRM, Loyalty)
5.  **Supplier & Purchasing** (GRN, Purchase Orders)
6.  **Reporting & Analytics** (Sales, P&L, Expiry Alerts)
7.  **System Settings** (Store config, Hardware, Backup)

---

## 6. Detailed Explanation of Each Module

### A. Login & Role Management
*   **Features:** Secure login screen, Forgot Password flow.
*   **Roles:** Super Admin, Store Manager, Cashier.
*   **Permissions:** Granular access control (e.g., Cashier can bill but cannot delete products).

### B. Product & Category Management
*   **Features:** CRUD operations for products.
*   **Attributes:** Name, Barcode/SKU, Category, Brand, Unit (kg, pcs), HSN Code, Tax Rate.
*   **Image Handling:** Upload product images.

### C. Inventory Management (Core USP)
*   **Batch Tracking:** Every product entry is tied to a specific batch number and expiry date.
*   **Stock Adjustments:** Module for manual corrections (damages, theft).
*   **Low Stock Alerts:** Automated warnings when stock dips below threshold.

### D. Billing & Invoice System
*   **UI:** Fast, keyboard-navigable POS screen.
*   **Process:** Scan item -> Add to cart -> Apply Discount -> Checkout.
*   **Hold Bill:** Save a transaction temporarily to serve another customer.

### E. Tax & Discount Management
*   **Tax:** Configurable tax rules (GST/VAT) per product category.
*   **Discounts:** Line-item discount (flat or %) and Bill-level discount.

### F. Customer Management
*   **Database:** Store Name, Phone, Email, Address.
*   **History:** View past purchase history and frequent items.

### G. Supplier Management
*   **Directory:** Manage supplier contact details.
*   **Ledger:** Track payments due and purchase history.

### H. Purchase Management
*   **PO Generation:** Create Purchase Orders.
*   **GRN (Goods Received Note):** Verify received stock against PO, auto-update inventory.

### I. Barcode & QR Support
*   **Scanning:** Support for USB/Bluetooth barcode scanners.
*   **Generation:** Generate internal barcodes for loose items.
*   **QR:** Print QR on receipt for digital invoice download.

### J. Payment Methods
*   **Multi-mode:** Split payments (e.g., ₹500 Cash + ₹200 Card).
*   **Integrated:** Support for Payment Gateway terminals (optional).

### K. Return & Refund Handling
*   **Validation:** Require original bill number.
*   **Stock:** Auto-restock returned items (optional per condition).
*   **Refund:** Cash refund or Store Credit issuance.

### L. Reporting
*   **Daily Sales:** Total sales, payment breakdown, distinct customer count.
*   **Profit/Loss:** Sales - (COGS + OpEx).
*   **Expiry Report:** List of items expiring in 7/15/30 days.

### M. Audit & Security
*   **Audit Log:** Track *who* changed *what* and *when* (e.g. "Admin changed price of Milk from 50 to 55").
*   **Backup:** Automated daily cloud backups; ease of restore.

---

## 7. Database Schema (Schema Design)

**Users**
`id, username, password_hash, role, created_at`

**Products**
`id, name, sku, barcode, category_id, tax_rate, min_stock_level, image_url`

**Batches** (Crucial for Expiry)
`id, product_id, batch_code, expiry_date, current_stock, cost_price, selling_price`

**Customers**
`id, name, phone, email, loyalty_points`

**Sales**
`id, invoice_number, customer_id, user_id, total_amount, tax_amount, discount_amount, payment_mode, created_at`

**Sale_Items**
`id, sale_id, product_id, batch_id, quantity, unit_price, total`

**Suppliers**
`id, name, contact_person, phone, email`

---

## 8. API Endpoints (REST)

*   `POST /api/auth/login` - Authenticate user
*   `GET /api/products` - List all products (with pagination)
*   `POST /api/sales` - Create a new transaction
*   `GET /api/inventory/low-stock` - Get low stock items
*   `GET /api/reports/daily-sales?date=2023-10-27` - Get daily report
*   `POST /api/customers` - Add new customer

---

## 9. POS Screen Designs (Text-Based Layout)

**Screen: Billing / POS**
```
+---------------------------------------------------------------+
| [Menu]  [Search Products...]         [User: Admin] [Network: OK]|
+------------------------------------+--------------------------+
|  GRID OF PRODUCT CATEGORIES        |      CURRENT CART        |
|  [Dairy] [Bakery] [Drinks] ...     |                          |
|                                    | 1. Milk (1L)     x2  100 |
|  PRODUCT LIST (Filter: Dairy)      | 2. Bread         x1   40 |
|  [Milk 1L]  [Cheese]  [Yogurt]     |                          |
|  $50        $120      $30          | ------------------------ |
|  (Stock:20) (Stock:5) (Stock:50)   | Subtotal:          140   |
|                                    | Tax (5%):            7   |
|                                    | Total:             147   |
+------------------------------------+--------------------------+
| [Quick Keys: F1 Cash, F2 Card]     | [ DISCARD ] [ CHECKOUT ] |
+------------------------------------+--------------------------+
```

---

## 10. Workflow Diagram (Sales Process)
1.  **Start:** Cashier opens POS screen.
2.  **Input:** Cashier scans item OR searches by name.
3.  **System:** Checks stock in 'Batches' table (FIFO logic usually).
4.  **Action:** Item added to Cart Grid.
5.  **Checkout:** Cashier clicks 'Checkout'.
6.  **Payment:** Selects mode (Cash/Card).
7.  **Finalize:** System deducts stock, creates 'Sale' record, prints receipt.
8.  **End:** Ready for next customer.

---

## 11. Security Features
*   **HTTPS/SSL:** Mandatory for data in transit.
*   **Password Hashing:** Bcrypt for storing passwords.
*   **Session Timeout:** Auto-lock screen after 10 mins of inactivity.
*   **Input Sanitization:** Prevent SQL Injection and XSS attacks.
*   **CSRF Protection:** Anti-CSRF tokens for form submissions.

---

## 12. Future Enhancements
*   **E-commerce Integration:** Sync inventory with Shopify/WooCommerce.
*   **AI Forecasting:** Predict stock requirements based on historical sales.
*   **Self-Checkout Module:** Kiosk mode for customers.
*   **Mobile App:** Manager app for remote monitoring.

---

## 13. Deployment Plan
1.  **Development Phase:** Localhost, unit testing.
2.  **Staging:** Deploy to a test server (e.g., Vercel + Heroku), User Acceptance Testing (UAT).
3.  **Production:** Deploy to AWS EC2 (Backend) + S3/CloudFront (Frontend).
4.  **Maintenance:** Weekly maintenance windows for updates.

---

## 14. Sample Code Snippets

**A. Login Component (React)**
```javascript
const handleLogin = async (e) => {
  e.preventDefault();
  try {
    const res = await api.post('/auth/login', { email, password });
    localStorage.setItem('token', res.data.token);
    setUser(res.data.user);
    navigate('/dashboard');
  } catch (err) {
    alert('Invalid credentials');
  }
};
```

**B. Billing Logic (Calculation)**
```javascript
const calculateTotal = (cart) => {
  const subtotal = cart.reduce((acc, item) => acc + (item.price * item.qty), 0);
  const tax = subtotal * 0.18; // 18% GST example
  const total = subtotal + tax;
  return { subtotal, tax, total };
};
```

**C. SQL for Daily Report**
```sql
SELECT 
  DATE(created_at) as sale_date, 
  COUNT(id) as total_bills, 
  SUM(total_amount) as revenue 
FROM sales 
WHERE created_at >= NOW() - INTERVAL '1 DAY'
GROUP BY sale_date;
```
