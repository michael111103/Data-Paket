# DataKu — Frontend Technical Test
**E-Commerce Digital Product: Paket Data Internet**

---

## Cara Menjalankan Project

### Prasyarat
- Node.js v16+
- npm v7+

### Langkah-langkah

```bash
# 1. Masuk ke folder project
cd datapaket-app

# 2. Install dependencies
npm install

# 3. Install json-server (jika belum)
npm install -g json-server

# 4. Jalankan mock API di terminal 1
json-server --watch db.json --port 3001

# 5. Jalankan React app di terminal 2
npm start
```

App berjalan di: http://localhost:3000
API berjalan di: http://localhost:3001

### Demo Login
- Email: budi@email.com | Password: password123
- Email: siti@email.com | Password: password123

---

## Struktur Project

```
src/
├── components/
│   ├── layout/
│   │   ├── Navbar.js           Navigation bar
│   │   └── ProtectedRoute.js   Route guard HOC
│   ├── ui/
│   │   └── index.js            Reusable: Button, Input, Badge, Modal, Skeleton, Pagination, dll
│   └── PackageCard.js          Card paket (memo-ized)
├── hooks/
│   ├── usePackages.js          Data fetching + filter + pagination
│   └── useTransactions.js      Transaksi user
├── pages/
│   ├── Auth/LoginPage.js
│   ├── Dashboard/DashboardPage.js
│   ├── Packages/PackagesPage.js
│   ├── Packages/PackageDetailPage.js
│   ├── Checkout/CheckoutPage.js
│   └── History/HistoryPage.js
├── services/
│   └── api.js                  API abstraction layer
├── store/
│   ├── authStore.js            Auth state (Zustand + persist)
│   └── cartStore.js            Cart & checkout state
└── App.js                      Router + lazy loading
```

---

## Jawaban Pertanyaan Test

### UX & USER FLOW

**Target User Persona:** Usia 18-35, digital-native, mayoritas mobile, ingin proses beli cepat.

**Pain Points & Solusi:**
- Banyak pilihan membingungkan → filter provider/harga/kuota + category tab
- Tidak tahu paket terbaik → badge Popular + highlight kuota
- Checkout terlalu panjang → nomor HP prefill dari profil
- Takut salah beli → confirmation modal sebelum bayar

**Strategi Meningkatkan Page Per Visit:**
1. Dashboard menampilkan paket populer → langsung terpancing ke packages
2. Quick actions (Promo, Unlimited) → deep link ke filter tertentu
3. Setelah sukses checkout → CTA "Beli Lagi" kembali ke packages
4. "Perpanjang Paket" banner → upsell dari riwayat terakhir
5. Navbar persistent → mudah berpindah antar halaman

---

### ENGINEERING QUALITY

**Alasan Struktur:**
Feature-based dengan service layer: pages (tampilan), hooks (data logic), services (HTTP), store (global state), components/ui (design system). Mudah di-onboard, unit-testable per lapisan.

**Menghindari Prop Drilling:**
Zustand untuk state global (auth user, selected package). Komponen akses langsung via selector: `useAuthStore(state => state.user)`.

**Kapan Memoization:**
- React.memo pada PackageCard (dirender dalam list besar)
- useCallback pada fetchPackages (cegah re-fetch saat parent re-render)
- useMemo pada kalkulasi stats di Dashboard
- TIDAK dimemo: komponen sederhana (Button, Badge)

---

### STATE MANAGEMENT

**Strategi: Zustand**
Dipilih karena boilerplate minimal, built-in persist, selector granular, bundle kecil (~1KB). Redux over-engineering untuk skala ini.

- Global state: auth (Zustand+persist), cart/checkout flag
- Local state: form input, filter, UI toggle
- Server state: custom hooks dengan loading/error/data

**Mencegah Re-render:**
Selector granular — `useAuthStore(state => state.user)` hanya re-render jika user berubah, bukan seluruh store.

**Race Condition (double checkout):**
```
startCheckout() {
  if (isCheckingOut) return false; // tolak jika sedang proses
  set({ isCheckingOut: true });
  return true;
}
```
Button di-disable saat isCheckingOut=true. Flag di-reset setelah API selesai (sukses/gagal).

---

### PERFORMANCE & EDGE CASE

1. **10.000 item:** Pindah ke server-side pagination (?_page=1&_per_page=6), debounce filter 300ms, virtual scrolling dengan react-window jika infinite scroll.

2. **Lazy loading:** Ya, sudah diimplementasi. Route-level lazy loading (React.lazy + Suspense) → bundle split per halaman. Skeleton loading untuk data fetching.

3. **API lambat >3 detik:** Skeleton/spinner langsung muncul. AbortController untuk cancel stale request. User tetap bisa berinteraksi, loading tidak block UI.

4. **Network failure:** ApiError dengan status:0 terdeteksi. ErrorState component tampil dengan pesan human-friendly + tombol "Coba Lagi".

---

### BONUS Senior Level

| Fitur | Detail |
|-------|--------|
| Optimistic UI | setOptimisticDone(true) sebelum API selesai di CheckoutPage |
| Skeleton loading | PackageCardSkeleton + Skeleton di semua halaman |
| Protected route | ProtectedRoute HOC + redirect kembali ke halaman tujuan setelah login |
| Reusable modal | Modal generic di components/ui, digunakan di Checkout |

---

## Estimasi Waktu: ~7.5 jam

## Tech Stack
- React 18 + React Router v6
- Zustand (state management)
- Tailwind CSS v3 (styling — semua komponen custom)
- json-server (mock API)

## Trade-offs
- Client-side filtering vs server-side: lebih sederhana untuk demo, tidak scalable untuk data besar
- Custom UI vs MUI: bundle lebih kecil, kontrol desain penuh, tapi effort lebih besar
- Zustand vs Redux: cukup untuk skala ini, Redux over-engineering
