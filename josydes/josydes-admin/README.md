# JOSYDES Admin – Front End (`josydes-admin`)

React 18 + Vite admin dashboard for managing the JOSYDES shop, orders, wellness sessions/slots/bookings, customer accounts, and contact enquiries.

---

## How the 3 Projects Fit Together (Read First!)

JOSYDES is split into **three separate repositories** plus PostgreSQL. Always start them in this order:

| Start Order | Project / Service | Default URL / Port | Purpose |
| --- | --- | --- | --- |
| **1** | **PostgreSQL 16+** | `localhost:5432` (DB: `josydes`) | Stores all products, sessions, slots, bookings, orders, users, and messages |
| **2** | **`demo` (Spring Boot Backend)** | `http://localhost:8080` | REST API (`/api/v1/*`) + uploaded images (`/uploads/*`) |
| **3** | **`josydes-main` (Public Website)** | `http://localhost:5173` | Customer-facing shop, cart/orders, wellness booking, contact form |
| **4** | **`josydes-admin` (This Repo)** | `http://localhost:5174` | Staff dashboard to manage everything in the database |

```text
[ josydes-main :5173 ] ──┐
                          ├──► HTTP / JSON (/api/v1/*) ──► [ demo Spring Boot :8080 ] ──► [ PostgreSQL :5432 ]
[ josydes-admin :5174 ] ──┘
```

---

## Step-by-Step: Connect `josydes-admin` to the Backend

### Step 1: Make sure the Backend is already running
Before starting this admin app, start PostgreSQL and the `demo` backend, then open this URL in your browser to confirm it is alive:

- `http://localhost:8080/actuator/health` → you should see `{"status":"UP"}`

*(If the backend had to run on another port like `8081` because `8080` was busy, remember that port for Step 3!)*

---

### Step 2: Install dependencies

Open a terminal inside the `josydes-admin` folder and run:

- **Windows (PowerShell):**
  ```powershell
  npm.cmd install
  ```
  *(Tip: Use `npm.cmd` instead of `npm` if PowerShell gives a `running scripts is disabled on this system` error.)*
- **macOS / Linux / Git Bash:**
  ```bash
  npm install
  ```

---

### Step 3: Create your `.env` file (only if the backend is not on `localhost:8080`)

The admin panel talks to **`http://localhost:8080` by default**, so it is already connected after `npm install` and `npm run dev` when the backend runs on its normal port.

If your backend runs on another host or port, copy `.env.example` to `.env` and change the URL:

- **Windows (PowerShell):**
  ```powershell
  Copy-Item .env.example .env
  ```
- **macOS / Linux / Git Bash:**
  ```bash
  cp .env.example .env
  ```

Open `.env` and verify it points to your running backend URL (**include `http://` and do NOT add `/api/v1` or a trailing `/` at the end**):

```ini
# Correct:
VITE_API_URL=http://localhost:8080

# Wrong (do NOT include /api/v1 — the code adds /api/v1/... automatically):
# VITE_API_URL=http://localhost:8080/api/v1
```

*(If your backend is running on port `8081`, set `VITE_API_URL=http://localhost:8081` instead.)*

---

### Step 4: Start the Admin dev server

- **Windows (PowerShell):**
  ```powershell
  npm.cmd run dev
  ```
- **macOS / Linux / Git Bash:**
  ```bash
  npm run dev
  ```

Open **`http://localhost:5174`** in your browser.

> **Important:** Vite only reads `.env` when `npm run dev` starts. Every time you edit `.env`, you **must** press `Ctrl + C` in the terminal and run `npm run dev` again!

---

### Step 5: Sign in & Verify the Connection Works

Sign in with the default admin account seeded by the `demo` backend:

- **Email:** `admin@josydes.com`
- **Password:** `Admin123!`

**How to be 100% sure you are connected to the real backend (and not offline mock mode):**
1. Try signing in with a wrong password (e.g. `123456`) — the backend will reject it with `Invalid email or password.`
2. Sign in with `admin@josydes.com` / `Admin123!`, press `F12` → **Network** tab, and click **Products**: you should see a `200 OK` request to `http://localhost:8080/api/v1/products`.
3. Edit a product's RWF price in **Products**, then open/refresh the public website (`http://localhost:5173/shop`) — you will immediately see the updated price there too!

---

## Troubleshooting Common Issues

| Symptom / Error | Why It Happens | How to Fix It |
| --- | --- | --- |
| Changes made in Admin do **not** show up on `josydes-main` | The backend is not running, or the admin panel points at a different backend URL. | Check `http://localhost:8080/actuator/health`, then set `VITE_API_URL` in `.env` to the same backend URL the storefront uses and restart `npm run dev`. |
| `"Cannot reach the server. Check that the backend is running."` | Either the `demo` backend isn't running, the port in `.env` doesn't match the backend port, or **CORS** blocked the request. | 1. Check `http://localhost:8080/actuator/health`.<br>2. Open browser DevTools (`F12` → Console). If you see a **CORS policy** error because Vite opened on e.g. `http://localhost:5175` instead of `5174`, close the other terminal using `5174` (or add `http://localhost:5175` to `app.cors.allowed-origins` in `demo` and restart Spring Boot). |
| `"Your session expired. Please sign in again."` (`401`) | Your JWT token expired (tokens last 1 hour by default) or the backend restarted with a different `APP_JWT_SECRET`. | Sign in again with `admin@josydes.com` / `Admin123!`. |
| `npm : File ...\npm.ps1 cannot be loaded because running scripts is disabled` | Windows PowerShell script execution policy restriction. | Run `npm.cmd install` and `npm.cmd run dev` (with `.cmd`), or use Git Bash / Command Prompt. |
| Product images look broken | Backend is stopped or `VITE_API_URL` points to the wrong port (images are served from `<VITE_API_URL>/uploads/...`). | Make sure the Spring Boot backend is running on the exact URL set in `VITE_API_URL`. |

---

## Building for Production

```powershell
npm.cmd run build      # outputs static files to /dist (relative base './' works from any sub-folder, e.g. /admin/)
```

Before running `npm run build` for staging/production, set `VITE_API_URL` to the production backend domain (e.g. `VITE_API_URL=https://api.josydes.com`).

---

## Pages

| Page | What the admin can do |
| --- | --- |
| **Dashboard** | Totals and live overview computed from `/api/v1/*` endpoints: pending orders, orders today, revenue in **RWF (`FRw`)**, pending bookings, new messages, user account counts, newest orders, upcoming bookings, and newest accounts. |
| **Orders** | View orders submitted from the storefront (`POST /api/v1/orders`); filter by status (`pending`, `paid`, `shipped`, `delivered`, `cancelled`), payment (`unpaid`, `paid`, `refunded`), or search; update status, payment, and internal notes; email the customer; delete. |
| **Bookings** | Three tabs: **Bookings** (confirm, cancel, reschedule to another slot, edit format/internal note, delete), **Sessions and prices** (CRUD for wellness offerings in RWF + optional USD), and **Time slots** (CRUD for bookable `/api/v1/slots` windows). |
| **User accounts** | View customers registered on the website; search and filter by role (`customer`, `staff`) and status (`active`, `suspended`); add, edit, upload profile picture, suspend/reactivate, or delete. |
| **Products** | Add, edit, show/hide (`active`), and delete shop items (`fashion` and `candles`); set **RWF (`FRw`)** price and optional **USD** price, stock count, and multi-size availability (`XS`–`XXL`); upload product photos directly to the backend (`POST /api/v1/uploads`). |
| **Messages** | Read enquiries sent from the storefront contact form; reply via email, mark `read` / `replied` / `archived`, or delete. |

*(Standalone **Pictures** and **Website content** tabs are hidden from the sidebar: product photos are uploaded directly inside **Products**, and static marketing copy lives in `josydes-main/src/data/site.js`.)*

---

## Endpoints Used (`/api/v1/*`)

All API calls live in **`src/api/index.js`**:

| Function | Backend Endpoint |
| --- | --- |
| `login(email, password)` | `POST /api/v1/auth/login` → `{ accessToken, tokenType, expiresIn, user }` |
| `currentAdmin()` | `GET /api/v1/auth/me` → `{ id, name, email, role }` |
| `uploadImage(file)` | `POST /api/v1/uploads` (`multipart/form-data`) → `{ url }` |
| `listProducts({ category, size, search, active })` | `GET /api/v1/products?category=&size=&active=&search=` |
| `createProduct({ file, ...data })` | `POST /api/v1/uploads` (if `file`) then `POST /api/v1/products` |
| `updateProduct(id, { file, ...data })` | `POST /api/v1/uploads` (if `file`) then `PUT /api/v1/products/:id` |
| `deleteProduct(id)` | `DELETE /api/v1/products/:id` |
| `listSessions()` / `createSession` / `updateSession` / `deleteSession` | `GET` / `POST` / `PUT` / `DELETE /api/v1/sessions(/:id)` |
| `listSlots()` / `createSlot` / `updateSlot` / `deleteSlot` | `GET` / `POST` / `PUT` / `DELETE /api/v1/slots(/:id)` |
| `listBookings({ status })` / `updateBooking` / `deleteBooking` | `GET` / `PATCH` / `DELETE /api/v1/bookings(/:id)` |
| `listOrders({ search, status, payment })` / `getOrder` / `updateOrder` / `deleteOrder` | `GET` / `PATCH` / `DELETE /api/v1/orders(/:id)` |
| `listMessages({ status })` / `updateMessage` / `deleteMessage` | `GET` / `PATCH` / `DELETE /api/v1/messages(/:id)` |
| `listUsers({ search, status, role })` / `createUser` / `updateUser` / `deleteUser` | `GET` / `POST` / `PATCH` / `DELETE /api/v1/users(/:id)` |
| `getStats()` | Computed client-side via `Promise.all` across orders, bookings, users, products, and messages |

---

## Core Data Shapes

```text
Price    { rwf: number, usd?: number | null }

Product  { id, name, category: 'fashion'|'candles', price: Price, stock,
           sizes: ('XS'|'S'|'M'|'L'|'XL'|'XXL')[], note, image (url), active, createdAt }

Session  { id, name, minutes, price: Price, blurb, active }

Slot     { id, beginTime (ISO), endTime (ISO), available }

Booking  { id, ref, sessionId, session, slotId, slotBeginTime, slotEndTime,
           date ('YYYY-MM-DD'), time ('HH:MM'), mode: 'online'|'in-person',
           name, email, phone, notes, note, price: Price,
           status: 'pending'|'confirmed'|'completed'|'cancelled', createdAt, updatedAt }

Order    { id, ref, customer { name, email, phone, address },
           items [{ productId, name, price (RWF), qty, size, image }],
           subtotal, shipping, total, currency ('RWF'),
           status: 'pending'|'paid'|'shipped'|'delivered'|'cancelled',
           payment: 'unpaid'|'paid'|'refunded', note, createdAt, updatedAt }

Message  { id, name, email, phone, topic, message,
           status: 'new'|'read'|'replied'|'archived', createdAt }

User     { id, name, email, phone, role: 'customer'|'staff',
           status: 'active'|'suspended', avatar (url), createdAt }
```
