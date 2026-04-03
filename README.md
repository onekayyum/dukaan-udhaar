# Dukaan Udhaar (Caffeine/Motoko-free)

This project now runs as a standard Node.js application with:
- **Express** backend
- **SQLite** storage (`better-sqlite3`)
- **React + Vite** frontend (unchanged UI behavior)

## Architecture

- Backend entrypoint: `server.js`
- Frontend app: `src/frontend`
- Database file (auto-created): `data.sqlite`
- API base path: `/api`

The frontend still uses the same logical backend method contract (`getAllCustomers`, `addTransaction`, etc.) via `src/frontend/src/backend.ts`, so UI components and hooks remain unchanged.

## Local development

### 1) Install dependencies
```bash
npm install
```

### 2) Build frontend assets
```bash
npm run build
```

### 3) Start server
```bash
npm start
```

Runs on `http://localhost:3000` by default.

## Environment variables

- `PORT` (default `3000`)
- `DB_PATH` (default `./data.sqlite`)

Example:
```bash
PORT=8080 DB_PATH=/var/lib/dukaan/data.sqlite npm start
```

## API compatibility map

These endpoints preserve the same business behavior and response variant shapes expected by the frontend:

- `POST /api/addCustomer`
- `POST /api/updateCustomer`
- `POST /api/deleteCustomer`
- `GET /api/getAllCustomers`
- `GET /api/getCustomerById/:id`
- `POST /api/addProduct`
- `POST /api/updateProduct`
- `POST /api/deleteProduct`
- `GET /api/getAllProducts`
- `GET /api/getProductByBarcode/:barcode`
- `POST /api/addTransaction`
- `POST /api/deleteTransaction`
- `GET /api/getAllTransactions`
- `GET /api/getCustomerTransactions/:customerId`
- `GET /api/getCustomerBalance/:customerId`

## Ubuntu server deployment (step-by-step)

### 1) Server prep
```bash
sudo apt update
sudo apt install -y curl git build-essential
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
node -v
npm -v
```

### 2) Clone project
```bash
git clone <your-repo-url> dukaan-udhaar
cd dukaan-udhaar
```

### 3) Install dependencies
```bash
npm install
```

### 4) Build frontend
```bash
npm run build
```

### 5) Create persistent app directory for DB
```bash
sudo mkdir -p /var/lib/dukaan
sudo chown -R $USER:$USER /var/lib/dukaan
```

### 6) Run manually once (validation)
```bash
PORT=3000 DB_PATH=/var/lib/dukaan/data.sqlite npm start
```
Open `http://SERVER_IP:3000`.

### 7) Setup systemd service
Create service file:
```bash
sudo nano /etc/systemd/system/dukaan.service
```

Paste:
```ini
[Unit]
Description=Dukaan Udhaar Node Service
After=network.target

[Service]
Type=simple
User=ubuntu
WorkingDirectory=/home/ubuntu/dukaan-udhaar
Environment=NODE_ENV=production
Environment=PORT=3000
Environment=DB_PATH=/var/lib/dukaan/data.sqlite
ExecStart=/usr/bin/npm start
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```

> Replace `User` and `WorkingDirectory` to match your server.

Then enable and start:
```bash
sudo systemctl daemon-reload
sudo systemctl enable dukaan
sudo systemctl start dukaan
sudo systemctl status dukaan
```

### 8) Optional: Nginx reverse proxy + domain
Install nginx:
```bash
sudo apt install -y nginx
```

Create config:
```bash
sudo nano /etc/nginx/sites-available/dukaan
```

Paste:
```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable and reload:
```bash
sudo ln -s /etc/nginx/sites-available/dukaan /etc/nginx/sites-enabled/dukaan
sudo nginx -t
sudo systemctl reload nginx
```

### 9) Optional: HTTPS with Let's Encrypt
```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

### 10) Update workflow
```bash
cd /home/ubuntu/dukaan-udhaar
git pull
npm install
npm run build
sudo systemctl restart dukaan
```

## Notes

- Frontend calls remain unchanged at hook/component level.
- All Motoko/Caffeine runtime dependencies were removed from runtime architecture.
- Data persists in SQLite file.
