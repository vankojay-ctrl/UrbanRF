# Ringkasan Proyek — UrbanRF

## 1. Gambaran Umum
**UrbanRF** adalah aplikasi web untuk **mengklasifikasikan motif urbanisasi pemuda**
menggunakan algoritma **Random Forest**. Output klasifikasi terdiri dari 3 kelas:

| Kelas | Label |
|-------|-------|
| 0 | Tidak Urbanisasi |
| 1 | Urbanisasi Menetap |
| 2 | Urbanisasi Fleksibel |

## 2. Arsitektur & Stack

```
Frontend (React+Vite+Tailwind)  ──REST──▶  Backend (FastAPI + Scikit-Learn)  ──▶  Database (MySQL/Supabase)
        │
        └── Saat ini: mock JSON via Service Layer (tanpa backend)
```

| Layer | Teknologi | Deploy |
|-------|-----------|--------|
| Frontend | React 18, Vite, Tailwind CSS, Chart.js, SweetAlert2 | Vercel |
| Backend | Python, FastAPI, Scikit-Learn, SQLAlchemy | Railway |
| Database | MySQL (local) · PostgreSQL/Supabase (prod), SQL ANSI | Supabase |

### Prinsip Kunci
- **Service Layer + Repository Pattern** — UI tidak pernah akses data langsung.
  Alur: `Page → Service → createRepository() → Mock/Http Repository`.
- **Peralihan mock → REST** cukup ubah `VITE_USE_MOCK_DATA=false` (tanpa mengubah UI/Service).
- **Theming** via CSS variables (3 tema) dipetakan ke Tailwind.
- **Role-based access** (Admin / Peneliti) melalui `ProtectedRoute`.

## 3. Struktur Repositori
```
Urban-RF/
├── frontend/   SPA React (lihat frontend/README.md)
├── backend/    FastAPI (rencana)
├── database/   SQL (schema/seed/dummy) & ERD
├── docs/       MASTER_PROMPT, SUMMARY, CHANGELOG
└── image/      Referensi desain
```

## 4. Status per Modul

| Modul | Status | Batch |
|-------|--------|-------|
| Login & Role | ✅ Selesai | 1 |
| Dashboard | ✅ Selesai | 1 |
| Theme (Light/Dark/Cyberpunk) | ✅ Selesai | 1 |
| Global Search, Toast, Audit log | ✅ Selesai | 1 |
| PWA | ✅ Selesai | 1 |
| Data Responden (CRUD + export/import) | ✅ Selesai | 2 |
| Preprocessing | ✅ Selesai | 3 |
| Random Forest (training) | ✅ Selesai | 3 |
| Hasil Prediksi | ✅ Selesai | 4 |
| Evaluasi Model | ✅ Selesai | 4 |
| Laporan + Audit Log | ✅ Selesai | 5 |
| Pengaturan | ✅ Selesai | 5 |
| Database & ERD | ✅ Selesai | 6 |
| Backend FastAPI + ML | ✅ Scaffold runnable | — |

## 5. Akun Demo

| Peran | Username | Password |
|-------|----------|----------|
| Admin | `admin` | `admin123` |
| Peneliti | `peneliti` | `peneliti123` |

## 6. Menjalankan
```bash
cd frontend && npm install && npm run dev   # http://localhost:5173
```

## 7. Fitur Tambahan (dari kebutuhan pengguna)
🔐 Login & Role · 📊 Dashboard interaktif · 🌓 Theme switcher · 🔔 Notifikasi ·
📜 Audit log · 💾 Auto-save form · 🔎 Global search · 🎛️ Filter dashboard ·
📈 Animasi chart · 📱 PWA + tombol Install · 🕐 Zona waktu (WIB/WITA/WIT + negara) ·
🖼️ Upload image · 🔄 Service/Repository pattern · 🗄️ SQL kompatibel MySQL/Postgres · ⚙️ config.js + .env.
