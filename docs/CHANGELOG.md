# Changelog

Semua perubahan penting pada proyek UrbanRF didokumentasikan di sini.
Format mengikuti [Keep a Changelog](https://keepachangelog.com/), proyek memakai [Semantic Versioning](https://semver.org/).

## [Unreleased]
### Direncanakan
- Alembic migrations untuk backend
- Upload foto ke Supabase Storage (endpoint `/uploads`)
- Autentikasi guard penuh pada seluruh endpoint tulis
- Unit test (pytest) & test frontend

---

## [1.2.0] — Zona Waktu + Install PWA
### Ditambahkan
- **Zona Waktu** — selektor zona waktu (WIB/WITA/WIT + beberapa negara), default **WIB (GMT+7)**, di **Pengaturan → Zona Waktu**. Disimpan di localStorage via `PrefsContext`.
- **Jam live** di navbar mengikuti zona waktu terpilih (`Clock`).
- **Tombol Install Aplikasi (PWA)** di halaman **Login** (depan) & **Navbar** (`InstallButton` + hook `useInstallPrompt`). iOS menampilkan panduan manual.
- Helper `datetime.js` (`stampNow`, `formatStamp`) — waktu sadar zona.

### Diperbaiki
- **Zona waktu CRUD & notifikasi** — stempel waktu audit log & prediksi kini memakai zona terpilih; timestamp backend (UTC/ISO) dikonversi ke zona terpilih saat ditampilkan (sebelumnya tampil UTC/mentah).
- **Manifest PWA** — ikon memakai SVG agar installable tanpa 404 (referensi PNG yang tidak ada dihapus).

## [1.1.0] — Integrasi REST (audit service layer)
### Diperbaiki
Menyelaraskan seluruh Service Layer frontend dengan endpoint backend saat `VITE_USE_MOCK_DATA=false`:
- `AuthService.login` → **POST /auth/login** (sebelumnya keliru `GET /users` → 404).
- `DashboardService.overview` → **GET /dashboard** (backend diperkaya: `featureImportance` + `training_info`).
- `PredictionService.predict` → **POST /predict**; `history` → **GET /predictions** (tangani respons array).
- `EvaluationService.featureImportance` — aman terhadap respons array/objek.
- `RespondentService.stats` → **GET /dashboard** (hindari batas pagination).
- `UploadService` → simpan gambar sebagai base64 (kolom TEXT), tanpa endpoint terpisah.
- Backend `/evaluation` menambahkan `roc_curve` + `classification_report` (dihitung dari confusion matrix).
- Backend resilient: startup tidak crash saat DB belum siap (menghindari restart-loop).
- `security.py` memakai `bcrypt` langsung (bukan passlib) — kompatibel bcrypt 4.x.

---

## [1.0.0] — Frontend penuh + Backend + Database + Docs
### Ditambahkan (Frontend — Batch 3–5)
- **Preprocessing**: stepper animatif (cleaning/encoding/normalisasi/split), preview encoding, ringkasan split 70:30.
- **Random Forest**: hyperparameter interaktif, animasi hutan pohon + progress training, feature selection/importance.
- **Hasil Prediksi**: form input fitur, result card + probabilitas per kelas, riwayat prediksi.
- **Evaluasi Model**: metrik, kurva ROC (Line chart), confusion matrix berwarna, classification report.
- **Laporan**: ekspor Excel/PDF (responden, prediksi, evaluasi) + print + timeline audit log.
- **Pengaturan**: tab Profil (+upload avatar), Tema, Dataset, Model, API — tersimpan via ConfigurationService.
- `ModelService` (simulasi preprocessing & training).

### Ditambahkan (Backend — FastAPI)
- Scaffold FastAPI runnable: `auth`, `respondents`, `dashboard`, `predict/train`, `evaluation`.
- ORM SQLAlchemy (9 tabel) selaras `database/schema.sql`; JWT + bcrypt.
- Modul ML `random_forest.py` (Scikit-Learn): train, predict, evaluate, feature importance.
- Auto-seed dari mock JSON; default SQLite (jalan tanpa setup).

### Ditambahkan (Database — Batch 6)
- `schema.sql`, `seed.sql`, `dummy.sql`, `migration.sql` (SQL ANSI, MySQL & Postgres/Supabase).
- `ERD.md` (Mermaid) + generator `generate-sql.mjs`.

### Ditambahkan (Docs)
- `INSTALL.md`, `DEPLOYMENT.md`, `API.md`, `DATABASE.md`, `COMPONENT.md`, `SUMMARY.md`.

### Diperbaiki
- `UploadService` — mengganti private method object-literal (`#toDataUrl`) yang menggagalkan build menjadi fungsi modul.

---

## [0.2.0] — Batch 2 · Data Responden
### Ditambahkan
- Halaman **Data Responden** dengan CRUD penuh (tambah / detail / edit / hapus) via modal.
- **DataTable** reusable: sorting kolom, pencarian, paginasi, dan filter (pendidikan, status, dataset).
- Komponen reusable baru: `Modal`, `Pagination`, `DataTable`.
- **Export Excel (.xlsx)** & **Export PDF** untuk data responden.
- **Import Excel** (.xlsx/.csv) dengan pratinjau sebelum simpan.
- **Upload foto** responden memakai `ImageUploader`.
- **Auto-save** draft form responden (localStorage) + **validasi** field.
- Helper `export.js` (SheetJS + jsPDF) dan integrasi ke `RespondentService`.

### Diubah
- Rute `/responden` kini memakai halaman penuh (menggantikan placeholder ComingSoon).

---

## [0.1.0] — Batch 1 · Fondasi + Login + Dashboard
### Ditambahkan
- Scaffolding **React 18 + Vite + Tailwind CSS** dengan 3 tema (Light / Dark / Cyberpunk) via CSS variables.
- **Service Layer + Repository Pattern** (Mock/Http) — peralihan mock↔REST cukup 1 flag.
- Service: Auth, Dashboard, Respondent, Prediction, Evaluation, Configuration, Audit, Upload, GlobalSearch.
- **Login** (Admin/Peneliti) dengan role guard + session localStorage.
- **Dashboard** meniru desain referensi: 4 stat card, pie distribusi, feature importance (animasi), tabel responden terbaru, evaluasi + confusion matrix + training info, filter dataset.
- Context global: Theme, Auth, Toast (Toast + SweetAlert2).
- Komponen UI: Card, StatCard, Badge, Loader, Skeleton, EmptyState, ThemeSwitcher, ImageUploader, ToastViewport, Breadcrumb, PageHeader.
- Layout: Sidebar (collapse + drawer), Navbar (Global Search, Notifikasi, Profil).
- **PWA** (manifest + service worker) & util `debounce`, `autosave`, `validators`.
- Mock data deterministik: 120 responden, 10 user, 20 prediksi, evaluasi, feature importance, 30 log.

### Infrastruktur
- Struktur monorepo: `frontend/`, `backend/`, `database/`, `docs/`, `image/`.
- Keputusan stack: Frontend React+Vite+Tailwind (Vercel), Backend FastAPI (Railway), DB MySQL→Supabase.
