"""
UrbanRF Backend — entrypoint FastAPI.
Menjalankan: uvicorn app.main:app --reload
Dokumentasi interaktif: http://localhost:5000/docs
"""
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import auth, dashboard, evaluation, predictions, respondents
from app.core.config import settings
from app.core.database import Base, engine


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Buat tabel bila belum ada, lalu seed otomatis jika DB kosong.
    # Dibungkus try/except agar aplikasi TIDAK crash saat DB belum siap
    # (mis. circuit breaker Supabase / koneksi sementara diblokir). Dengan begitu
    # container tidak restart-loop yang justru memperparah pemblokiran; koneksi DB
    # akan dicoba lagi otomatis pada request berikutnya.
    try:
        Base.metadata.create_all(bind=engine)
        from app.seed import seed_if_empty
        seed_if_empty()
        print("[startup] Inisialisasi database sukses.")
    except Exception as exc:  # noqa: BLE001
        print(f"[startup] PERINGATAN: gagal init database, dilewati. Detail: {exc}")
    yield


app = FastAPI(
    title=settings.APP_NAME,
    version="1.0.0",
    description="REST API untuk UrbanRF — Klasifikasi Motif Urbanisasi Pemuda (Random Forest).",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

API_PREFIX = "/api"
app.include_router(auth.router, prefix=API_PREFIX)
app.include_router(respondents.router, prefix=API_PREFIX)
app.include_router(dashboard.router, prefix=API_PREFIX)
app.include_router(predictions.router, prefix=API_PREFIX)
app.include_router(evaluation.router, prefix=API_PREFIX)


@app.get("/")
def root():
    return {"app": settings.APP_NAME, "status": "ok", "docs": "/docs"}


@app.get("/api/health")
def health():
    return {"status": "healthy"}
