PRD: MyDuit (All-in-One Money Tracker)

1. Visi & Tujuan

MyDuit adalah aplikasi manajemen keuangan satu pintu untuk mencatat pengeluaran harian (uang jajan/cash) sekaligus memantau nilai aset investasi (Crypto, Saham, Emas) secara real-time dalam satu dashboard konsolidasi.

2. Fitur Utama (Core Modules)

A. Daily Cash Flow (Uang Jajan & Operasional)

Fitur untuk melacak ke mana perginya uang tunai atau saldo bank kamu.

Multi-Wallet: Membuat kategori dompet (misal: "Dompet Fisik", "Bank BCA", "Gopay", "Kantong Dana").

Transaksi Cepat: Input pengeluaran (OUT) dan pemasukan (IN) dengan kategori (Makan, Transport, Netflix, dll).

Transfer Antar Dompet: Mencatat perpindahan saldo (misal: Tarik tunai dari Bank ke Dompet Fisik).

History & Filter: Melihat riwayat transaksi berdasarkan tanggal atau kategori.

B. Investment Portfolio (Asset Tracker)

Fitur untuk memantau pertumbuhan kekayaan dari aset investasi.

Crypto Tracker:

Input: Ticker (BTC, ETH, PEPE), Unit (0.123), Harga Beli.

Priority Fetching: Sistem mengecek harga ke Binance API dulu, jika tidak ada/listing baru, otomatis pindah ke CMC API.

Stock Tracker (Saham):

Indo (IDX): Input kode (BBCA, GOTO), Satuan Lot (Otomatis konversi ke 100 lembar).

US: Input kode (AAPL, TSLA), Satuan Lembar.

Gold Tracker:

Input: Berat (Gram), Jenis (Antam/Spot Dunia).

Fetching harga emas lokal (IDR) dan harga spot dunia (USD).

C. Dashboard Konsolidasi (The "MyDuit" Overview)

Total Net Worth: Angka total kekayaan (Total Saldo Wallet + Total Value Aset).

Asset Allocation: Grafik lingkaran (Pie Chart) porsi kekayaan (misal: 40% Cash, 30% Crypto, 30% Saham).

P/L Tracker: Menampilkan apakah investasi kamu sedang cuan atau rugi berdasarkan harga pasar saat ini.

D. Target Tabungan (Financial Goals)

Fitur untuk mengalokasikan uang ke target tertentu (misal: "Beli Laptop", "Liburan ke Jepang").

Progress Bar: Memantau persentase tabungan yang sudah terkumpul dari total target.

E. Quality of Life (Kenyamanan Pengguna)

Hide Balance (Sembunyikan Saldo): Tombol ikon mata untuk menyembunyikan angka Total Net Worth menjadi `Rp *******` saat membuka aplikasi di tempat umum.

Export & Import Data: Fitur mengekspor dan mengimpor data transaksi ke/dari CSV/Excel sebagai backup.

3. Arsitektur Data & API

Alur Fetching Harga (Backend Next.js)

Request: User membuka dashboard.

Logic: Backend memanggil fungsi getPrice(symbol).

Fallback Crypto: * Try Binance Public API (Gratis & Cepat).

Catch (jika error/null) $\rightarrow$ Call CoinMarketCap API (Free Tier).

Conversion: Semua harga (USD) dikalikan kurs IDR terbaru sebelum disimpan ke Cache.

Skema Database (Supabase / PostgreSQL)

wallets: Menyimpan saldo liquid (Cash/Bank).

transactions: Log pengeluaran & pemasukan harian.

assets: Daftar kepemilikan saham/crypto/emas.

price_cache: Tabel sementara untuk menyimpan harga terakhir agar tidak boros kuota API.

goals: Tabel untuk menyimpan target tabungan beserta nominal progresnya.

4. Spesifikasi Teknis

Framework: Next.js (App Router) - Fullstack.

Database & Auth: Supabase (Login pakai Google/Email).

Styling: Tailwind CSS + ShadcnUI (Modern & Bersih).

Charts: Recharts atau Chart.js.

Hosting: Vercel (Gratis & Terintegrasi).

5. User Journey (Cara Pakai)

Onboarding: User bikin akun MyDuit.

Setup Wallet: Input saldo awal di Bank atau Dompet.

Daily Use: Jajan cilok $\rightarrow$ Catat "Pengeluaran" $\rightarrow$ Saldo dompet berkurang.

Invest: Beli Bitcoin $\rightarrow$ Tambah Aset Crypto $\rightarrow$ Saldo Bank berkurang otomatis (opsional) & Aset bertambah.

Monitoring: Buka MyDuit kapan saja untuk lihat total kekayaan bersih yang selalu up-to-date.