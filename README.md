# 🏰 MELDI KRUPA SAFA - RENT INVOICE APPLICATION

> A specialized, mobile-first **PWA & Google Play Store (TWA)** Wedding Clothes & Safa Rental Billing System built with **Node.js, Express, EJS, PostgreSQL, Sequelize ORM, Zod, and Tailwind CSS**.

---

## 🚀 Quick Start Guide

### 1. Prerequisites

- Node.js (v20+ LTS or v24+)
- PostgreSQL 15+ (Running locally or on cloud)

### 2. Environment Setup

The `.env` file is already preconfigured for the local database:

```env
PORT=3000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=5432
DB_NAME=rent_invoice_db
DB_USER=postgres
DB_PASSWORD=your_db_password
SESSION_SECRET=session_super_secret_key_2026
BUSINESS_NAME=your_business_name
BUSINESS_PHONE_PRIMARY=your_phone_number
BUSINESS_PHONE_SECONDARY=your_another_phone_number
BUSINESS_EMAIL=your_email_address
BUSINESS_UPI_ID=your_upi_id
INVOICE_PREFIX=RNT
RECEIPT_PREFIX=RC
```

### 3. Database Migrations & Seeders

Execute the database setup CLI commands:

```bash
# Run all pending migrations
npm run db:migrate

# Seed Meldi Krupa Safa default data (Admin, Categories, Products S-1 to S-16, Sample Invoice RNT# 30)
npm run db:seed
```

### 4. Compile Tailwind CSS

```bash
npm run build:css
```

### 5. Launch Application

```bash
# Production start
npm start

# Development with auto-reload
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

---

## 📱 Google Play Store (TWA) Deployment

1. Deploy the app to your HTTPS domain (e.g. `https://rent.meldikrupasafa.com`).
2. Run Bubblewrap CLI to generate the signed Android `.aab` (App Bundle):

```bash
npx @bubblewrap/cli init --manifest=https://rent.meldikrupasafa.com/manifest.json
npx @bubblewrap/cli build
```

3. Update `public/.well-known/assetlinks.json` with your production SHA-256 fingerprint.
4. Upload the generated `.aab` to Google Play Console.
