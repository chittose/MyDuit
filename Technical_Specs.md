# 🛠️ MyDuit Technical Specifications & API Docs

**Project Stack:** Next.js 14 (App Router), Supabase (Auth & DB), Tailwind CSS, Lucide React, Recharts.

## 1. Database Schema (Supabase / PostgreSQL)

Kita akan menggunakan struktur relasional dengan PostgreSQL. Untuk menjaga keran data, kita akan menggunakan tipe data ENUM dari PostgreSQL untuk berbagai kategori.

**ENUM Types (harus dibuat sebelum tabel):**
* `currency_preference_enum`: 'IDR', 'USD'
* `wallet_type_enum`: 'CASH', 'BANK', 'EWALLET', 'INVESTMENT'
* `transaction_type_enum`: 'IN', 'OUT', 'TRANSFER'
* `asset_category_enum`: 'CRYPTO', 'STOCK_IDX', 'STOCK_US', 'GOLD'

### Table: `profiles`
* `id`: uuid (references auth.users) - PK
* `email`: text
* `full_name`: text
* `avatar_url`: text
* `currency_preference`: currency_preference_enum (default: 'IDR')
* `created_at`: timestamp

### Table: `wallets`
* `id`: uuid - PK
* `user_id`: uuid (FK to profiles) - **Index Created**
* `name`: text (e.g., "Bank BCA", "GoPay")
* `balance`: numeric (current liquid balance)
* `type`: wallet_type_enum
* `color_hex`: text (untuk UI styling)
* `deleted_at`: timestamp (untuk soft delete)
* `created_at`: timestamp

### Table: `transactions`
* `id`: uuid - PK
* `user_id`: uuid (FK to profiles) - **Index Created**
* `wallet_id`: uuid (FK to wallets) - **Index Created**
* `type`: transaction_type_enum
* `category`: text (Makan, Gaji, Transport, dll)
* `amount`: numeric
* `description`: text
* `created_at`: timestamp - **Index Created** (sering di-query untuk grafik dashboard)
* `deleted_at`: timestamp (untuk soft delete)

### Table: `assets`
* `id`: uuid - PK
* `user_id`: uuid (FK to profiles) - **Index Created**
* `category`: asset_category_enum
* `ticker`: text (e.g., "BTC", "BBCA", "ANTAM")
* `units`: numeric (jumlah kepemilikan)
* `avg_buy_price`: numeric (harga rata-rata beli)
* `deleted_at`: timestamp (untuk soft delete)
* `created_at`: timestamp

### Table: `price_cache`
* `id`: uuid - PK
* `ticker`: text - Unique
* `last_price`: numeric
* `updated_at`: timestamp
* `source`: text (Binance, CMC, IDX)

### Table: `goals` (Tambahan dari PRD)
* `id`: uuid - PK
* `user_id`: uuid (FK to profiles)
* `name`: text (e.g., "Beli Laptop", "Liburan")
* `target_amount`: numeric
* `current_amount`: numeric
* `deadline`: timestamp
* `created_at`: timestamp

## 2. API Architecture (Next.js Routes)

Semua logic backend akan berada di `/app/api/`.

### Endpoint: `GET /api/prices?ticker=SYMBOL`
**Logic:**
1. Cek tabel `price_cache`. Jika `updated_at` < 5 menit yang lalu, return data cache.
2. Jika expired:
   * **Crypto:** Hit `api.binance.com/api/v3/ticker/price`. Jika gagal, hit pro-api.coinmarketcap.com.
   * **Stock IDX:** Scrape/Fetch dari IDX data provider.
   * **Gold:** Fetch dari Gold Price API.
3. Update `price_cache` dan return harga terbaru.

### Endpoint: `POST /api/transactions`
**Logic:**
1. Insert ke tabel `transactions`.
2. Update saldo di tabel `wallets` secara atomik (menggunakan RPC atau transaction).

## 3. State Management Strategy

* **Server Components:** Digunakan untuk fetching data awal di dashboard (Total Net Worth).
* **React Query (TanStack Query):** Digunakan di sisi klien untuk real-time price updates dan optimistic updates saat menambah transaksi.
* **Zustand (Optional):** Untuk mengelola state UI global seperti currency switcher atau sidebar toggle.

## 4. Security & Optimization

* **Row Level Security (RLS):** Wajib diaktifkan di Supabase agar `user_id` A tidak bisa melihat data `user_id` B.
* **Edge Runtime:** Gunakan Next.js Edge Runtime untuk API Routes fetching harga agar latency minimal.
* **Cron Jobs:** Gunakan `pg_net` atau GitHub Actions untuk update harga emas/saham secara berkala di `price_cache`.
* **Rate Limiting:** Terapkan rate limits di endpoint API (misal dengan Upstash Rate Limit) untuk mencegah penyalahgunaan API pihak ketiga.
* **Redis Cache (Phase 2):** Kalau trafik sudah tinggi, pertimbangkan migrasi dari `price_cache` PostgreSQL ke In-Memory DB seperti Upstash Redis.

## 5. Third-Party Integrations

| Provider | Purpose | Auth Type |
| :--- | :--- | :--- |
| **Binance Public API** | Real-time Crypto Prices | No Key (Public) |
| **CoinMarketCap** | Fallback Crypto Prices | API Key (Server Side) |
| **Alpha Vantage / Yahoo Finance** | Stock & Forex Prices | API Key |
| **Supabase Auth** | Google & Email Login | OAuth / JWT |
