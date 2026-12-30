import { useEffect, useMemo, useState } from 'react';

const KATEGORI_OPTIONS = [
  'Sesudah Makan',
  'Sebelum Makan',
  'Vitamin / Suplemen',
  'Obat Rutin',
];

const INITIAL_FORM = {
  nama: '',
  kategori: 'Sesudah Makan',
  interval_nilai: 8,
  interval_tipe: 'hour',
  jumlah_per_sesi: 1,
  total_butir: 10,
  mulai_pada: '',
};

function toLocalInputValue(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function ObatModal({ isOpen, initialObat, onClose, onSave }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (initialObat) {
      setForm({
        nama: initialObat.nama ?? '',
        kategori: initialObat.kategori ?? 'Sesudah Makan',
        interval_nilai: initialObat.interval_nilai ?? 8,
        interval_tipe: initialObat.interval_tipe ?? 'hour',
        jumlah_per_sesi: initialObat.jumlah_per_sesi ?? 1,
        total_butir: initialObat.total_butir ?? 10,
        mulai_pada: initialObat.mulai_pada || toLocalInputValue(),
      });
    } else {
      setForm({
        ...INITIAL_FORM,
        mulai_pada: toLocalInputValue(),
      });
    }
  }, [isOpen, initialObat]);

  const previewSesi = useMemo(() => {
    const dosis = Number(form.jumlah_per_sesi);
    const total = Number(form.total_butir);
    if (dosis <= 0 || total <= 0) return 0;
    return Math.ceil(total / dosis);
  }, [form.jumlah_per_sesi, form.total_butir]);

  if (!isOpen) return null;

  function handleSubmit(e) {
    e.preventDefault();
    const namaTrim = form.nama.trim();
    const intervalNilai = Number(form.interval_nilai);
    const jumlahPerSesi = Number(form.jumlah_per_sesi);
    const totalButir = Number(form.total_butir);

    if (!namaTrim) {
      setError('Nama obat wajib diisi.');
      return;
    }
    if (intervalNilai <= 0 || jumlahPerSesi <= 0 || totalButir <= 0) {
      setError('Interval, dosis per sesi, dan total butir harus lebih dari 0.');
      return;
    }

    onSave({
      ...(initialObat ? { id: initialObat.id } : {}),
      nama: namaTrim,
      kategori: form.kategori,
      interval_nilai: intervalNilai,
      interval_tipe: form.interval_tipe,
      jumlah_per_sesi: jumlahPerSesi,
      total_butir: totalButir,
      mulai_pada: form.mulai_pada || toLocalInputValue(),
    });
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">
            {initialObat ? 'Edit Jadwal Obat' : 'Tambah Obat Baru'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 text-sm font-semibold"
          >
            Tutup
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Obat</label>
            <input
              type="text"
              value={form.nama}
              onChange={(e) => setForm((prev) => ({ ...prev, nama: e.target.value }))}
              placeholder="Contoh: Paracetamol 500mg"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-200 focus:border-sky-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Kategori</label>
              <select
                value={form.kategori}
                onChange={(e) => setForm((prev) => ({ ...prev, kategori: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-sky-200 focus:border-sky-500"
              >
                {KATEGORI_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Mulai Pada</label>
              <input
                type="datetime-local"
                value={form.mulai_pada}
                onChange={(e) => setForm((prev) => ({ ...prev, mulai_pada: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-200 focus:border-sky-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Interval</label>
              <input
                type="number"
                min="1"
                value={form.interval_nilai}
                onChange={(e) => setForm((prev) => ({ ...prev, interval_nilai: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Satuan</label>
              <select
                value={form.interval_tipe}
                onChange={(e) => setForm((prev) => ({ ...prev, interval_tipe: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 bg-white"
              >
                <option value="hour">Jam</option>
                <option value="day">Hari</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Dosis/Sesi</label>
              <input
                type="number"
                min="0.5"
                step="0.5"
                value={form.jumlah_per_sesi}
                onChange={(e) => setForm((prev) => ({ ...prev, jumlah_per_sesi: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Total Butir</label>
              <input
                type="number"
                min="1"
                value={form.total_butir}
                onChange={(e) => setForm((prev) => ({ ...prev, total_butir: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
          </div>

          <div className="p-3 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-between">
            <span className="text-xs font-medium text-sky-900">Live Preview Estimasi Sesi</span>
            <span className="text-sm font-bold text-sky-700">{previewSesi} sesi dosis</span>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold rounded-xl bg-sky-600 text-white hover:bg-sky-700"
            >
              Simpan Jadwal
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}