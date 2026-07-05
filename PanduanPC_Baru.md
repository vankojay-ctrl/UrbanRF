# Panduan Setup UrbanRF di PC Baru

Panduan menjalankan **UrbanRF** dari nol di komputer baru: import database MySQL, menjalankan backend (FastAPI), dan frontend (React + Vite).

> Perintah ditulis untuk **Windows PowerShell**. Untuk macOS/Linux, sesuaikan (`source .venv/bin/activate`, `cp` sebagai ganti `copy`).

---

## 0. Prasyarat — install dulu

| Software | Versi | Link |
|----------|-------|------|
| **Node.js** | 18+ | https://nodejs.org |
| **Python** | 3.11 / 3.12 | https://python.org |
| **MySQL** | 8+ (atau XAMPP / Laragon) | https://dev.mysql.com |

Cek instalasi:
```powershell
node -v
python --version
mysql --version
```

---

## 1. Ekstrak Project

1. Ekstrak file ZIP project (mis. `UrbanRF.zip`) ke folder pilihan Anda, contoh `D:\UrbanRF`.
2. Masuk ke folder hasil ekstrak:

```powershell
cd D:\UrbanRF
```

> Pastikan di dalam folder ada sub-folder `frontend`, `backend`, dan `database`.
> Kalau ZIP menyertakan `node_modules` atau `.venv`, sebaiknya **hapus** dulu agar bersih (nanti dibuat ulang di langkah 3 & 4).

---

## 2. Database — MySQL

Pastikan MySQL sudah jalan (port **3306**). Lalu **import all-in-one** (buat database `urbanrf` + tabel + 120 data dummy sekaligus):

**Cara A — via terminal:**
```powershell
mysql -u root -p < database/mysql/install_mysql.sql
```

**Cara B — via phpMyAdmin** (kalau pakai XAMPP/Laragon):
1. Buka `http://localhost/phpmyadmin`
2. Tab **Import** → **Choose File** → pilih `database/mysql/install_mysql.sql` → **Go**.

**Verifikasi:**
```sql
USE urbanrf;
SELECT COUNT(*) FROM respondents;   -- harus 120
SELECT username, role FROM users;   -- 10 user
```

> File `install_mysql.sql` sudah berisi hash password bcrypt asli, jadi login langsung berfungsi.

---

## 3. Backend — FastAPI

```powershell
cd backend

# buat & aktifkan virtual environment
python -m venv .venv
.venv\Scripts\activate

# install dependency
pip install -r requirements.txt
pip install pymysql            # driver MySQL (khusus untuk MySQL lokal)

# siapkan file .env
copy .env.example .env
```

**Edit file `backend\.env`** — ubah baris `DATABASE_URL` agar menunjuk MySQL lokal (ganti `PASSWORD` dengan password root MySQL Anda):
```
DATABASE_URL=mysql+pymysql://root:PASSWORD@localhost:3306/urbanrf
SECRET_KEY=rahasia-bebas-panjang
ACCESS_TOKEN_EXPIRE_MINUTES=1440
CORS_ORIGINS=http://localhost:5173,http://localhost:4173
```

**Jalankan:**
```powershell
uvicorn app.main:app --reload --port 5000
```

- API: `http://localhost:5000`
- Swagger (dokumentasi + tes API): `http://localhost:5000/docs`
- Cek: `http://localhost:5000/api/health` → `{"status":"healthy"}`

> **Tanpa MySQL?** Lewati langkah 2 & `pip install pymysql`. Biarkan `DATABASE_URL` default (SQLite) — backend otomatis membuat `urbanrf.db` dan mengisi data awal saat pertama dijalankan.

---

## 4. Frontend — React + Vite

Buka **terminal baru** (biarkan backend tetap jalan):

```powershell
cd D:\UrbanRF\frontend
npm install
```

Ada 2 mode menjalankan:

### Opsi A — Mandiri (mock data, tanpa backend)
Default sudah begini. Langsung:
```powershell
npm run dev
```

### Opsi B — Tersambung ke backend (langkah 3)
Edit `frontend\.env.development`:
```
VITE_USE_MOCK_DATA=false
VITE_API_URL=http://localhost:5000/api
```
Lalu:
```powershell
npm run dev
```

Buka **http://localhost:5173**.

---

## 5. Login

| Peran | Username | Password |
|-------|----------|----------|
| Admin | `admin` | `admin123` |
| Peneliti | `peneliti` | `peneliti123` |

(8 user lain: `password`)

---

## 6. Urutan Nyalakan (ringkas)

1. Nyalakan **MySQL**.
2. Terminal 1 → `cd backend` → `.venv\Scripts\activate` → `uvicorn app.main:app --reload --port 5000`
3. Terminal 2 → `cd frontend` → `npm run dev`
4. Buka `http://localhost:5173` → login.

---

## 7. Troubleshooting

| Masalah | Solusi |
|---------|--------|
| `ModuleNotFoundError: pymysql` | `pip install pymysql` (venv aktif) |
| `Access denied for user 'root'` | Password MySQL di `DATABASE_URL` salah |
| `Unknown database 'urbanrf'` | Import `install_mysql.sql` belum dijalankan (langkah 2) |
| Backend error saat `uvicorn` (bcrypt) | Sudah diperbaiki di kode; pastikan `pip install -r requirements.txt` sukses |
| Frontend tidak ambil data backend | Cek `VITE_USE_MOCK_DATA=false` & `VITE_API_URL` benar, lalu restart `npm run dev` |
| CORS error di browser | Pastikan `http://localhost:5173` ada di `CORS_ORIGINS` backend `.env` |
| Port 5173/5000 dipakai | `npm run dev -- --port 5174` atau `--port 5001` untuk uvicorn |
| `.venv\Scripts\activate` diblokir | Jalankan PowerShell: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |

---

## 8. Ringkasan Perintah (copy-paste cepat)

```powershell
# --- Database ---
mysql -u root -p < database/mysql/install_mysql.sql

# --- Backend (terminal 1) ---
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
pip install pymysql
copy .env.example .env
# (edit .env: DATABASE_URL=mysql+pymysql://root:PASSWORD@localhost:3306/urbanrf)
uvicorn app.main:app --reload --port 5000

# --- Frontend (terminal 2) ---
cd frontend
npm install
# (opsional edit .env.development untuk konek backend)
npm run dev
```

Selesai — buka http://localhost:5173 🚀
