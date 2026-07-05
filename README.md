# UrbanRF — Sistem Klasifikasi Motif Urbanisasi Pemuda

Aplikasi web untuk mengklasifikasikan **motif urbanisasi pemuda** menggunakan algoritma **Random Forest**. Monorepo berisi frontend, backend, dan database — **selesai dibangun, tahap deployment**.

![status](https://img.shields.io/badge/status-tahap%20deployment-brightgreen) ![frontend](https://img.shields.io/badge/frontend-React%2BVite-blue) ![backend](https://img.shields.io/badge/backend-FastAPI-009688) ![db](https://img.shields.io/badge/db-MySQL%20%7C%20Postgres-orange)

## Struktur Repositori

```
Urban-RF/
├── frontend/    React 18 + Vite + Tailwind (SPA)          → Vercel
├── backend/     Python + FastAPI + Scikit-Learn (REST+ML) → Railway
├── database/    Schema/seed SQL (MySQL & Supabase/Postgres) + ERD
├── docs/        Dokumentasi lengkap
└── image/       Aset gambar / referensi desain
```

## Tech Stack

| Komponen | Teknologi | Deploy |
|----------|-----------|--------|
| Frontend | React 18, Vite, Tailwind CSS, Chart.js, SweetAlert2 | Vercel |
| Backend | Python, FastAPI, Scikit-Learn (Random Forest), SQLAlchemy | Railway |
| Database | MySQL (local) · PostgreSQL–Supabase (prod), SQL ANSI | Supabase |

## Fitur

🔐 Login & Role (Admin/Peneliti) · 📊 Dashboard interaktif · 🌓 3 Tema (Light/Dark/Cyberpunk) ·
👥 Data Responden CRUD + import/export Excel & PDF · ⚙️ Preprocessing · 🌳 Training Random Forest ·
🔮 Prediksi + probability · 📈 Evaluasi (ROC, confusion matrix) · 📄 Laporan + Audit Log ·
🖼️ Upload image · 🔔 Notifikasi · 🔎 Global Search · 🕐 Zona waktu (WIB/WITA/WIT + negara) ·
📱 PWA + tombol Install Aplikasi.

## Mulai Cepat

### Frontend (jalan tanpa backend — mock data)
```bash
cd frontend
npm install
npm run dev            # http://localhost:5173
```
Akun demo: `admin / admin123` (Admin) atau `peneliti / peneliti123` (Peneliti).

### Backend (opsional — REST API + ML)
```bash
cd backend
python -m venv .venv && .venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --port 5000   # Swagger: /docs
```
Sambungkan: set `VITE_USE_MOCK_DATA=false` & `VITE_API_URL=http://localhost:5000/api` di `frontend/.env.development`.

## Status

Seluruh aplikasi **selesai dibangun** dan siap deploy.

| Modul | Status |
|-------|--------|
| Frontend (8 halaman + Login) | ✅ Selesai |
| Backend FastAPI + ML | ✅ Selesai |
| Database (schema/seed/dummy/ERD) | ✅ Selesai |
| Dokumentasi | ✅ Lengkap |
| **Deployment** (Vercel + Railway + Supabase) | 🚀 Sedang dikerjakan |

## Dokumentasi

| Dokumen | Isi |
|---------|-----|
| [docs/SUMMARY.md](docs/SUMMARY.md) | Ringkasan proyek & arsitektur |
| [docs/INSTALL.md](docs/INSTALL.md) | Panduan instalasi lokal |
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | Deploy ke Vercel + Railway + Supabase |
| [docs/API.md](docs/API.md) | Referensi REST API |
| [docs/DATABASE.md](docs/DATABASE.md) | Skema & setup database |
| [docs/COMPONENT.md](docs/COMPONENT.md) | Katalog komponen frontend |
| [docs/CHANGELOG.md](docs/CHANGELOG.md) | Riwayat perubahan |
| [frontend/README.md](frontend/README.md) | Detail arsitektur frontend |

---

© UrbanRF
