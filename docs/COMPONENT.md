# Katalog Komponen — Frontend UrbanRF

Semua komponen berada di `frontend/src/components/` dan bersifat reusable.

## UI (`components/ui/`)

| Komponen | Props utama | Kegunaan |
|----------|-------------|----------|
| `Card` | `title, subtitle, icon, action, children` | Kontainer konten dengan header |
| `StatCard` | `icon, value, label, sub, tone` | Kartu statistik dashboard |
| `Badge` | `tone \| urbanClass, dot` | Label status (kelas urbanisasi) |
| `Loader` | `label` | Spinner loading |
| `Skeleton` | `className` | Placeholder shimmer |
| `EmptyState` | `icon, title, description, action` | Tampilan data kosong |
| `Modal` | `open, onClose, title, size, footer` | Dialog reusable (Esc/overlay close) |
| `DataTable` | `columns, rows, sort, onSort, loading, empty` | Tabel sortable presentasional |
| `Pagination` | `page, pageSize, total, totalPages, onPageChange` | Navigasi halaman |
| `ImageUploader` | `value, onChange, folder` | Upload gambar (drag & drop + preview) |
| `ThemeSwitcher` | `compact` | Pemilih tema (Light/Dark/Cyberpunk) |
| `InstallButton` | `variant, always, label` | Tombol pasang aplikasi (PWA) |
| `ToastViewport` | — | Render toast dari ToastContext |
| `Breadcrumb` | `items` | Jejak navigasi |
| `PageHeader` | `title, subtitle, breadcrumb, action` | Header halaman |

## Layout (`components/layout/`)
| Komponen | Kegunaan |
|----------|----------|
| `Sidebar` | Navigasi utama (collapse + drawer mobile, filter peran) |
| `Navbar` | Header: toggle, GlobalSearch, jam, install, notifikasi, profil |
| `GlobalSearch` | Pencarian lintas modul (debounced) |
| `Clock` | Jam & tanggal live mengikuti zona waktu terpilih |

## Charts (`components/charts/`)
| Berkas | Kegunaan |
|--------|----------|
| `chartSetup.js` | Registrasi Chart.js + `themeColor()` (warna ikut tema) |

## Contoh Pemakaian
```jsx
import Card from '@/components/ui/Card.jsx';
import Badge from '@/components/ui/Badge.jsx';

<Card title="Distribusi" icon="bi-pie-chart-fill">
  <Badge urbanClass={1} dot>Urbanisasi Menetap</Badge>
</Card>
```

## Konvensi
- Warna via token Tailwind bertema: `bg-card`, `text-content`, `text-muted`, `border-border`, `bg-brand`, dst.
- Kelas utilitas siap-pakai di `index.css`: `.card`, `.glass`, `.btn-brand`, `.field`, `.badge`, `.nav-link`.
- Ikon memakai **Bootstrap Icons** (`<i className="bi bi-..." />`).
- Data **selalu** lewat Service (`services/*`), tidak pernah `fetch` langsung di komponen.
