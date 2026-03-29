# Dukaan Udhaar - Shop Credit Manager

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- Customer management: add/edit/delete customers with name + 10-digit mobile
- Customer list on home screen with search by name or mobile
- Customer profile page showing total udhaar, total paid, remaining balance
- Add Udhaar flow: scan barcode (camera) or manual product entry
- Product/Inventory system: add/edit/delete products with name, price, barcode (unique)
- Payment system: record payments against a customer
- Transaction history per customer: date, product/note, amount, type (udhaar/payment)
- Customer status indicators: high balance, no recent payment (7+ days)
- Reminder toggle: shows reminder suggestion text (no auto-send)
- Data stored in ICP backend (canister stable storage), localStorage cache for offline
- Mobile-first UI: large buttons, minimal taps, clean layout

### Modify
N/A

### Remove
N/A

## Implementation Plan

### Backend (Motoko)
- Customer record: id, name, mobile (unique), reminderEnabled, createdAt
- Product record: id, name, price, barcode (unique), createdAt
- Transaction record: id, customerId, type (udhaar/payment), amount, productName, note, timestamp
- CRUD for customers, products, transactions
- Query: getCustomerBalance(customerId) → {totalUdhaar, totalPaid, remaining}
- Query: getCustomerHistory(customerId) → [Transaction]
- Query: getAllCustomers() → [Customer]
- Query: getProductByBarcode(barcode) → ?Product
- Query: getAllProducts() → [Product]

### Frontend
- Mobile-first layout (max-width 430px centered)
- Bottom nav: Home (customers), Inventory, Settings (reminder/backup hint)
- Home: search bar + customer list cards with status badges
- Customer Profile page: balance summary, action buttons (Add Udhaar, Add Payment, History, Call)
- Add Udhaar modal: barcode scanner (camera component) → auto-fill or manual fallback
- Add Payment modal: amount input + confirmation
- History page: transaction list + total due footer
- Inventory page: product list + add/edit/delete
- Status indicators: red badge for high balance (>500), yellow for no recent payment
- Reminder suggestion modal (read-only suggestion text, no send)
