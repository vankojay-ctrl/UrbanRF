/**
 * UploadService — menangani upload image.
 * Berkas dikonversi ke Data URL (base64) lalu disimpan langsung pada kolom
 * foto/avatar (TEXT), sehingga upload berfungsi tanpa storage terpisah.
 */
const MAX_SIZE = 2 * 1024 * 1024; // 2 MB
const ACCEPTED = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];

export const UploadService = {
  validate(file) {
    if (!file) return 'Tidak ada berkas dipilih.';
    if (!ACCEPTED.includes(file.type)) return 'Format harus PNG, JPG, atau WEBP.';
    if (file.size > MAX_SIZE) return 'Ukuran maksimal 2 MB.';
    return null;
  },

  /**
   * Konversi gambar ke Data URL (base64). Disimpan langsung pada kolom foto/avatar
   * (TEXT) sehingga upload berfungsi tanpa endpoint/storage terpisah.
   * Bila nanti backend menyediakan endpoint /uploads + Supabase Storage,
   * tinggal tambahkan cabang REST di sini.
   * @returns {Promise<{url, name, size, type}>}
   */
  async upload(file, { folder = 'general' } = {}) {
    const error = this.validate(file);
    if (error) throw new Error(error);
    const url = await toDataUrl(file);
    return { url, name: file.name, size: file.size, type: file.type, folder };
  },
};

/** Konversi File -> Data URL (base64) untuk mode mock. */
function toDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Gagal membaca berkas.'));
    reader.readAsDataURL(file);
  });
}

export default UploadService;
