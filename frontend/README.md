# UrbanRF — Sistem Klasifikasi Motif Urbanisasi Pemuda

Frontend aplikasi web untuk mengklasifikasikan **motif urbanisasi pemuda** menggunakan algoritma **Random Forest**. Arsitektur modular, siap integrasi REST API.

> **Status:** ✅ Selesai — 8 halaman penuh + Login berjalan. Terhubung ke backend FastAPI (atau jalan mandiri dengan mock data).

---

## ✨ Fitur

- 🔐 **Login & Role** (Admin / Peneliti) — autentikasi mock + route guard per peran
- 📊 **Dashboard interaktif** — kartu statistik, pie distribusi, feature importance (animasi), tabel responden terbaru, evaluasi + confusion matrix + training info
- 🌓 **Theme Switcher** — Light / Dark / **Cyberpunk** (neon + glassmorphism), tanpa reload, tersimpan di localStorage
- 🔔 **Notifikasi** — Toast ringan + dialog SweetAlert2
- 📜 **Audit Log** — setiap aksi tercatat (dropdown notifikasi navbar)
- 🔎 **Global Search** — pencarian lintas modul (halaman, responden, prediksi)
- 🎛️ **Filter Dashboard** — semua / training / testing
- 👥 **Data Responden** — CRUD, DataTable (search/sort/paginate/filter), import & export Excel/PDF, upload foto
- ⚙️ **Preprocessing** — stepper (cleaning/encoding/normalisasi/split 70:30) + preview encoding
- 🌳 **Random Forest** — hyperparameter interaktif + animasi training + feature importance
- 🔮 **Hasil Prediksi** — form input, probability per kelas, confidence, riwayat
- 📈 **Evaluasi** — Accuracy/Precision/Recall/F1, kurva ROC, confusion matrix, classification report
- 📄 **Laporan** — export Excel/PDF/Print + timeline Audit Log
- ⚙️ **Pengaturan** — profil (+upload avatar), tema, konfigurasi dataset/model/API
- 🖼️ **Upload Image** — komponen `ImageUploader` reusable (drag & drop + preview)
- 🕐 **Zona Waktu** — pilih WIB/WITA/WIT + negara (default GMT+7), jam live di navbar
- 💾 **Auto-save** form + **validators**
- 📱 **PWA** — installable + tombol **Install Aplikasi** (Login & navbar)
- 🔄 **Service Layer + Repository Pattern** — pindah mock → REST cukup ubah 1 flag

## 🧱 Tech Stack

| Layer | Teknologi |
|-------|-----------|
| Frontend | React 18 + Vite, Tailwind CSS, React Router |
| Chart | Chart.js + react-chartjs-2 |
| Dialog | SweetAlert2 |
| Ikon / Font | Bootstrap Icons, Poppins + Inter |
| Export | SheetJS (xlsx) + jsPDF |
| Backend | Python + FastAPI + Scikit-Learn |
| Database | MySQL (local) / PostgreSQL–Supabase (prod), SQL ANSI |
| Deploy | Frontend → Vercel, Backend → Railway, DB → Supabase |

## 🚀 Menjalankan

```bash
cd frontend
npm install
npm run dev
```

Buka `http://localhost:5173`. Login dengan akun demo:

| Peran | Username | Password |
|-------|----------|----------|
| Admin | `admin` | `admin123` |
| Peneliti | `peneliti` | `peneliti123` |

Build produksi: `npm run build` lalu `npm run preview`.

## 📁 Struktur Folder

```
src/
  config/         Konfigurasi (config.js membaca VITE_* env)
  core/           Context global: Theme, Auth, Toast
  router/         Definisi navigasi + ProtectedRoute (guard)
  repositories/   BaseRepository, MockRepository, HttpRepository, factory
  services/       Auth, Dashboard, Respondent, Prediction, Evaluation,
                  Configuration, Audit, Upload, GlobalSearch
  components/
    ui/           Card, StatCard, Badge, Loader, Skeleton, EmptyState,
                  ThemeSwitcher, ImageUploader, ToastViewport, Breadcrumb, PageHeader
    layout/       Sidebar, Navbar, GlobalSearch
    charts/       Registrasi Chart.js + helper warna tema
  layouts/        AppLayout (sidebar + navbar + konten + footer)
  pages/          Login, Dashboard, Preprocessing, RandomForest, Prediksi,
                  Evaluasi, Laporan, Pengaturan, responden/ (CRUD), NotFound
  helpers/        storage, format, export (Excel/PDF)
  utils/          debounce, autosave, validators
  assets/
    css/          index.css (Tailwind + 3 tema via CSS variables)
    mock/         Data JSON (responden, users, evaluasi, dll)
```

## 🔌 Arsitektur Data (mock → REST)

Komponen **tidak pernah** membaca JSON langsung. Alur data:

```
Page/Component → Service → createRepository() → Mock/Http Repository → Data
```

Untuk beralih ke backend FastAPI: set `VITE_USE_MOCK_DATA=false` di `.env` — seluruh service otomatis memakai `HttpRepository` ke `VITE_API_URL`.

## ⚙️ Konfigurasi (.env)

Salin `.env.example` → `.env.development`. Variabel utama:

| Variabel | Fungsi |
|----------|--------|
| `VITE_APP_NAME` | Nama aplikasi |
| `VITE_API_URL` | Base URL REST API (backend) |
| `VITE_USE_MOCK_DATA` | `true` = mock JSON, `false` = REST API |
| `VITE_DEFAULT_THEME` | Tema awal (light/dark/cyberpunk) |

## 🗺️ Progres

- [x] Fondasi + Login + Dashboard
- [x] Data Responden (CRUD, DataTable, import/export, upload foto)
- [x] Preprocessing + Random Forest (visualisasi training)
- [x] Hasil Prediksi + Evaluasi (ROC, classification report)
- [x] Laporan + Pengaturan + Audit Log
- [x] Database (schema/seed ANSI) + ERD + dokumentasi lengkap
- [x] Backend FastAPI + integrasi REST
- [ ] Deployment (Vercel + Railway + Supabase) — **tahap sekarang**

---

© UrbanRF
