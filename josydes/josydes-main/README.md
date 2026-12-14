# JOSYDES – Public Storefront (`josydes-main`)

React 18 + Vite + Bootstrap 5 public website for JOSYDES — fashion design, candle scents, and mental wellness sessions.

---

## How the 3 Projects Fit Together (Read First!)

JOSYDES is split into **three separate repositories** plus PostgreSQL. Always start them in this order:

| Start Order | Project / Service | Default URL / Port | Purpose |
| --- | --- | --- | --- |
| **1** | **PostgreSQL 16+** | `localhost:5432` (DB: `josydes`) | Stores all products, sessions, slots, bookings, orders, users, and messages |
| **2** | **`demo` (Spring Boot Backend)** | `http://localhost:8080` | REST API (`/api/v1/*`) + uploaded images (`/uploads/*`) |
| **3** | **`josydes-main` (This Repo)** | `http://localhost:5173` | Customer-facing shop, cart/orders, wellness booking, contact form |
| **4** | **`josydes-admin` (Admin Panel)** | `http://localhost:5174` | Staff dashboard to manage catalog, bookings, orders, users, and messages |

```text
[ josydes-main :5173 ] ──┐
                          ├──► HTTP / JSON (/api/v1/*) ──► [ demo Spring Boot :8080 ] ──► [ PostgreSQL :5432 ]
[ josydes-admin :5174 ] ──┘
```

---

## Step-by-Step: Connect `josydes-main` to the Backend

### Step 1: Start PostgreSQL and the `demo` Backend First
Because PostgreSQL is the sole source of truth for products, wellness sessions, and time slots, **the shop and booking pages need the backend running**.

Verify the backend is up by opening these URLs in your browser:
1. `http://localhost:8080/actuator/health` → `{"status":"UP"}`
2. `http://localhost:8080/api/v1/products` → JSON array of 16 seeded products

---

### Step 2: Install Dependencies

Open a terminal inside the `josydes-main` folder and run:

- **Windows (PowerShell):**
  ```powershell
  npm.cmd install
  ```
  *(Tip: Use `npm.cmd` instead of `npm` if PowerShell says `running scripts is disabled on this system`.)*
- **macOS / Linux / Git Bash:**
  ```bash
  npm install
  ```

---

### Step 3: Create Your `.env` File

Because `.env` is ignored by Git (`.gitignore`), **you must create `.env` locally after cloning** by copying `.env.example`:

- **Windows (PowerShell):**
  ```powershell
  Copy-Item .env.example .env
  ```
- **macOS / Linux / Git Bash:**
  ```bash
  cp .env.example .env
  ```

Check `.env` — it should point to the root URL of your running backend (**include `http://` and do NOT add `/api/v1` or a trailing `/`**):

```ini
VITE_API_URL=http://localhost:8080
```

*(If your backend had to run on another port such as `8081`, change this to `VITE_API_URL=http://localhost:8081`.)*

---

### Step 4: Start the Storefront Dev Server

- **Windows (PowerShell):**
  ```powershell
  npm.cmd run dev
  ```
- **macOS / Linux / Git Bash:**
  ```bash
  npm run dev
  ```

Open **`http://localhost:5173`** in your browser.

> **Important:** Vite only loads `.env` at startup. Whenever you change `.env`, stop the terminal (`Ctrl + C`) and run `npm run dev` again.

---

### Step 5: Quick End-to-End Test (Verify Everything Talks Together)

1. **Shop (`/shop`):** Confirm the 16 seeded fashion & candle items load with photos and **Rwandan Francs (`FRw`)** prices.
2. **Place an Order (Bag icon → Place order):** Add an item to your bag, enter a name & email, and click **Confirm order**. You should receive an order reference (`ORD-XXXXXX`) — and if you open `josydes-admin` (`http://localhost:5174/#/orders`), that exact order appears immediately!
3. **Book a Session (`/wellness`):** Pick a session, pick one of the real database dates & times, submit your details, and verify the booking appears in `josydes-admin` (`http://localhost:5174/#/bookings`).
4. **Send a Message (`/contact`):** Submit the contact form and verify it appears under **Messages** in `josydes-admin`.

---

## Troubleshooting Common Issues

| Symptom / Error | Why It Happens | How to Fix It |
| --- | --- | --- |
| `"Cannot reach the server. Please try again shortly."` on Shop / Wellness / Contact | Backend isn't running, `.env` has the wrong port, or browser **CORS** blocked the call. | 1. Confirm `http://localhost:8080/actuator/health` works.<br>2. Check `.env` matches the backend port and restart `npm run dev`.<br>3. Press `F12` → Console: if Vite started on e.g. `http://localhost:5175` because `5173` was already in use, either stop the other `5173` terminal or add `http://localhost:5175` to `app.cors.allowed-origins` in `demo` and restart Spring Boot. |
| Shop loads text/prices, or images don't show | Backend stopped after page load, or `VITE_API_URL` points to the wrong host/port. | Product photos are served from `<VITE_API_URL>/uploads/...` — make sure the Spring Boot backend stays running. |
| `npm : File ...\npm.ps1 cannot be loaded` | Windows PowerShell execution policy blocks `.ps1` wrappers. | Run `npm.cmd install` and `npm.cmd run dev`, or use Git Bash / Command Prompt. |

---

## Backend Endpoints Used by Each Page

All HTTP calls, customer JWT storage, asset URL resolution (`/uploads/**`), and RFC 7807 `ProblemDetail` error parsing live in **`src/api.js`**. Prices across the storefront are formatted in **Rwandan Francs (`FRw`)** via `src/utils.js`.

| Page / Component | Backend Endpoints Used |
| --- | --- |
| **Home** (`src/pages/Home.jsx`) | Fetches active featured products from `GET /api/v1/products?active=true` |
| **Shop** (`src/pages/Shop.jsx`) | Fetches active products by category (`GET /api/v1/products?category=&active=true`) with size selection (`XS`–`XXL`) and RWF price sorting |
| **Bag / Order Drawer** (`src/components/CartDrawer.jsx`) | Persists cart items in `localStorage` and submits customer orders to `POST /api/v1/orders` for admin review (no payment gateway required) |
| **Wellness** (`src/pages/Wellness.jsx`) | Loads active sessions (`GET /api/v1/sessions?active=true`) and upcoming time slots (`GET /api/v1/slots?from=...`), books via `POST /api/v1/bookings`, handles `409` slot conflicts, and exports `.ics` calendar invites |
| **Contact** (`src/pages/Contact.jsx`) | Submits enquiries to `POST /api/v1/messages` |
| **Register & Log in** (`src/pages/Register.jsx`, `src/pages/Login.jsx`) | Customer registration (`POST /api/v1/auth/register`) and sign-in (`POST /api/v1/auth/customer/login`), pre-filling customer details on orders and bookings when signed in |

---

## Project Structure & Production Build

```powershell
npm.cmd run build      # outputs production files to /dist
```

- `src/api.js` – REST client for `/api/v1/*`, Bearer token management, and `ProblemDetail` error handling
- `src/utils.js` – `FRw` money formatter (`Free` when `0`)
- `src/data/site.js` – static brand copy, editorial/hero images, contact hours/details, and FAQs (catalog products, sessions, and slots come from PostgreSQL)
- `src/pages/` – `Home`, `About`, `Shop`, `Wellness`, `Contact`, `Login`, `Register`, `NotFound`
- `src/components/` – `Navbar`, `Footer`, `CartContext`, `CartDrawer`, `ProductCard`, `Photo`, `Accordion`, `Field`
- `src/styles/style.css` – brand palette, typography, and layout

When hosting in production, set `VITE_API_URL` to your live backend domain before `npm run build`, and route all paths to `index.html` (`public/_redirects` configures this automatically for Netlify).
