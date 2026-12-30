const OBAT_KEY = 'pweb_obat_v1';
const JADWAL_KEY = 'pweb_jadwal_v1';

// TODO (Rehan - feat/storage-logic): lengkapi validasi & error handling localStorage
export function loadObat() {
  try {
    const raw = localStorage.getItem(OBAT_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveObat(list) {
  localStorage.setItem(OBAT_KEY, JSON.stringify(list));
}

export function loadJadwal() {
  try {
    const raw = localStorage.getItem(JADWAL_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveJadwal(list) {
  localStorage.setItem(JADWAL_KEY, JSON.stringify(list));
}