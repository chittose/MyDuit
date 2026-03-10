# 🎨 MyDuit Design System & UI/UX Guidelines

**Version:** 1.0

**Theme:** "Gen Z Financial Aesthetics: Bold, Clean, & Immersive"

## 1. Visual Identity & Vibe

Visi desain MyDuit adalah mengubah manajemen keuangan yang "membosankan" menjadi pengalaman yang "gamified" dan estetis, mirip dengan aplikasi lifestyle atau trading modern.

* **Keywords:** Futuristic, Glassmorphism, Bold Typography, Tactile, High-Contrast.
* **Design Principle:** "Less Boring, More Flexing" — Membuat pengguna merasa keren saat melihat total kekayaan mereka.

## 2. Palette Warna (Electric Gradient)

Menggunakan basis Deep Dark untuk kesan premium, dengan warna neon sebagai aksen fungsional.

### Base Colors
* **Background:** `#0F172A` (Slate 900) - Dasar utama aplikasi.
* **Surface/Card:** `#1E293B` (Slate 800) dengan opacity 50% (Glass effect).
* **Border:** `rgba(255, 255, 255, 0.05)` - Garis tipis untuk memisahkan elemen.

### Action Colors (Vibrant)
* **Primary (Success/Cash):** `#10B981` (Emerald 500) -> Mewakili uang masuk dan pertumbuhan.
* **Secondary (Investment):** `#6366F1` (Indigo 500) -> Mewakili teknologi dan portofolio.
* **Warning/Gold:** `#F59E0B` (Amber 500) -> Mewakili aset emas dan perhatian.
* **Danger/Expenses:** `#F43F5E` (Rose 500) -> Mewakili uang keluar atau kerugian.

## 3. Tipografi (The "Bold" Statement)

Tipografi harus tegas dan mudah dibaca (scannable).

* **Primary Font:** Inter atau Montserrat.
* **Display Font (Angka/Net Worth):** Bento Sans atau Geist Black.

### Hierarchy:
* **Net Worth:** Extra Bold / Black, tracking -0.05em (rapat).
* **Section Headers:** Bold, Uppercase, tracking 0.1em (lebar).
* **Body:** Medium, Slate 400 (untuk keterangan) & Slate 100 (untuk isi).

## 4. UI Components Spec

### A. The "Bento" Card
Semua informasi dikelompokkan dalam modul kotak dengan radius sudut yang besar.
* **Border Radius:** 2.5rem (40px) — Sangat bulat.
* **Shadow:** `0 25px 50px -12px rgba(0, 0, 0, 0.5)`.
* **Glass Effect:** `backdrop-filter: blur(12px)`.

### B. Input & Forms
* **Amount Input:** Tanpa border bawah, melainkan satu kotak penuh dengan font ukuran raksasa (32px+) agar pengguna fokus pada angka.
* **Select/Dropdown:** Menggunakan modal *bottom sheet* di mobile agar mudah dijangkau jempol (one-hand operation).

### C. Buttons
* **Main Action:** Pill-shaped, gradient background, dengan inner shadow agar terlihat menonjol (tactile).
* **Micro-interaction:** Saat ditekan, tombol harus mengecil (scale: 0.95).

## 5. Iconography & Assets

* **Style:** Line art dengan ketebalan 2px atau menggunakan Duotone icons.
* **Library:** Lucide React (Customized colors).
* **Visual Element:** Gunakan mesh gradients di belakang kartu utama (Net Worth) untuk memberikan kesan kedalaman dan mewah.

## 6. Layout & UX Flow

### A. Mobile-First (Thumb Zone)
* Navigasi utama berada di bawah (Floating Tab Bar).
* Tombol "Tambah" (+) diletakkan di tengah dengan ukuran lebih besar dan warna kontras (Emerald).

### B. Information Density
* **Dashboard:** Menampilkan "The Big Number" (Net Worth) di paling atas.
* **Visual Data:** Hindari tabel angka yang padat. Gunakan Progress Bar atau Donut Chart yang minimalis untuk alokasi aset.

### C. Empty & Loading States (Tambahan)
* **Skeleton Loading:** Gunakan skeleton UI dengan animasi "shimmer" halus berwarna Slate-700 saat memuat harga aset (crypto/saham/emas). Hindari *spinner* tradisional.
* **Empty State Menarik:** Jika belum ada transaksi/aset, tampilkan ilustrasi 3D modern atau ikon lucu yang memotivasi (misal: "Ayo catat jajan pertamamu hari ini!").

## 7. Motion & Transition

* **Page Transition:** Slide-up saat membuka modal transaksi.
* **Number Ticker:** Angka Net Worth harus "berjalan" (counting up) saat pertama kali aplikasi dibuka untuk memberikan efek kepuasan visual.
* **Haptic Feedback:** Simulasi getaran halus (jika didukung perangkat/browser API) saat transaksi berhasil disimpan.
