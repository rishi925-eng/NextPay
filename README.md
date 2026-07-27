# 🚀 NexPay — Instant Digital Wallet & Payment System

Welcome to **NexPay**! This is a complete, production-grade Digital Wallet and Payment System designed to be fast, secure, and user-friendly. Just like Stripe, PayPal, or Paytm, it supports real-time money transfers, group split bills, recurring scheduled payments, merchant webhooks, PDF receipts, and dual light/dark themes.

---

## 🌟 Key Features

- **💰 Add & Withdraw Funds**: Add fake money to your wallet instantly or withdraw it to a bank account with zero fees.
- **⚡ Real-Time Transactions**: Transfer money instantly to any registered email ID. Balance updates are pushed in real-time to both sender and receiver screens using WebSockets.
- **🔒 Security PIN Authorization**: Secure your account with a 4-digit Transaction PIN. The modal locks in during attempts to prevent unauthorized actions.
- **👥 Split Bills (Group Expenses)**: Split food, rent, or trip bills with friends. Track who has paid and who is pending. You can pay your share in one click.
- **⏰ Scheduled Payments**: Schedule payments to run monthly, weekly, or one-time. If a payment fails (e.g., due to insufficient funds), you can click it to see the exact failure reason.
- **⚓ Merchant Webhooks**: Register URL endpoints to receive instant POST alerts on transaction events. View live delivery logs with HTTP statuses.
- **📄 PDF Receipts**: Download clean, professionally aligned PDF receipts for any successful transaction.
- **🌗 Dark Mode**: Easily toggle between premium Light Mode and Dark Mode. Contrast is fully optimized so all text remains crisp and visible.
- **🛡️ Admin Oversight**: Admins get access to platform stats, total volume, and automated rapid-activity fraud flaggers.

---

## 📂 Project Structure

```
nexpay/
├── backend/                  # Node.js + Express + Prisma API
│   ├── prisma/               # Database Schema (SQLite by default) & Seed script
│   ├── src/
│   │   ├── config/           # Database & Redis client settings
│   │   ├── controllers/      # Route handler logic (Express)
│   │   ├── middleware/       # Auth validation, Rate limiting, Idempotency checks
│   │   ├── routes/           # Server API routes
│   │   ├── services/         # Core business logic (transfers, ledgers, split bills)
│   │   ├── sockets/          # Socket.io real-time websocket server
│   │   └── utils/            # Shared loggers and tools
│   ├── tests/                # Automated API integration tests
│   └── server.js             # API entrypoint
│
└── frontend/                 # React 19 + Redux + Vite Client
    ├── public/               # Static assets (logo, etc.)
    └── src/
        ├── components/       # Pages, forms, widgets, and portals
        ├── pages/            # Core views (Landing, Dashboard, Login, Signup)
        ├── redux/            # Global state (slices for auth & wallet)
        ├── services/         # Axios config & socket client connections
        └── utils/            # Helper files for currency & PDF receipts
```

---

## 🛠️ Tech Stack Used

- **Frontend**: React 19, Redux Toolkit (state), Vite (builder), Lucide React (icons), Vanilla CSS variables (theme styling).
- **Backend**: Node.js, Express 5, Socket.io (websockets), Zod (input validation), bcryptjs (password hashing).
- **Database & Cache**: SQLite (via Prisma ORM), Redis (with local In-Memory Map fallback if Redis is not installed).

---

## 🚀 How to Set Up and Run

Make sure you have [Node.js](https://nodejs.org) installed on your system.

### Step 1: Set Up Backend

1. Go to the `backend` directory:
   ```bash
   cd backend
   ```
2. Install the node packages:
   ```bash
   npm install
   ```
3. Initialize the database and generate the Prisma Client:
   ```bash
   npx prisma generate
   ```
4. Seed the database with demo accounts:
   ```bash
   npm run db:seed
   ```
5. Start the backend developer server:
   ```bash
   npm run dev
   ```
   *The backend will boot up on http://localhost:3001.*

---

### Step 2: Set Up Frontend

1. Open a new terminal window, navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install the node packages:
   ```bash
   npm install
   ```
3. Start the frontend developer server:
   ```bash
   npm run dev
   ```
   *The frontend will run on http://localhost:5173.*

---

### Step 3: Login to Demo Accounts

You can visit **http://localhost:5173** and login using these pre-seeded demo accounts:

- **John Doe (User)**:
  - **Email**: `john@example.com`
  - **Password**: `password123`
  - **Security PIN**: `1234`
- **Alice Smith (User)**:
  - **Email**: `alice@example.com`
  - **Password**: `password123`
  - **Security PIN**: `5678`
- **System Admin**:
  - **Email**: `admin@nexpay.com`
  - **Password**: `admin123`

---

## 🧪 Running Automated Tests

To ensure database consistency, transfer precision, and proper security checks, you can run the test suite:
```bash
cd backend
npm test
```
*This executes 17 test cases covering JWT authentication, wallet balance locks, topups, withdrawals, and concurrent ACID money transfers.*

---

## ☁️ Deploying to Render (Ready to Deploy!)

This project is fully optimized and configured for **Render**! The Express backend has been updated to serve the compiled React frontend static files in production, allowing you to deploy the entire app as a **single Render Web Service**.

We have included a `render.yaml` Blueprint file for automatic configuration.

### Deployment Steps:

1. **Push your code to GitHub**: Create a new repository on GitHub and push this codebase.
2. **Deploy on Render**:
   - Log in to your [Render Dashboard](https://dashboard.render.com).
   - Click on the **Blueprints** tab on top.
   - Click **New Blueprint Instance**.
   - Connect your GitHub repository.
   - Render will read the `render.yaml` file and automatically configure:
     - **Web Service name**: `nexpay`
     - **Build Command**: `npm run build` (This installs frontend/backend dependencies, builds React assets, and prepares the SQLite database schema).
     - **Start Command**: `npm start` (Runs the backend in production mode).
     - **Persistent Disk**: A 1GB disk (`nexpay-sqlite-db`) mounted at `/data` to persist your SQLite database file across server restarts.
     - **Auto-generated Secrets**: The `JWT_SECRET` environment variable will be generated securely by Render automatically.
   - Click **Approve** or **Deploy**.
3. **Verify**: Once the build completes, visit your Render deployment URL (e.g. `https://nexpay-xxxx.onrender.com`) and your app will be live with full functionality!

