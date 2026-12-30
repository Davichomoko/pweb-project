import { useEffect, useMemo, useState } from 'react';
import KategoriCards from './components/KategoriCards';
import JadwalTable from './components/JadwalTable';
import ObatModal from './components/ObatModal';
import { loadJadwal, loadObat, saveJadwal, saveObat } from './utils/storage';
import { generateJadwalDosis } from './utils/JadwalEngine';

export default function App() {
  const [obatList, setObatList] = useState(() => loadObat());
  const [jadwalList, setJadwalList] = useState(() => loadJadwal());
  const [activeFilter, setActiveFilter] = useState('Semua');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingObat, setEditingObat] = useState(null);
  const [deleteTargetId, setDeleteTargetId] = useState(null);

  useEffect(() => {
    saveObat(obatList);
  }, [obatList]);

  useEffect(() => {
    saveJadwal(jadwalList);
  }, [jadwalList]);

  const obatMap = useMemo(() => {
    return Object.fromEntries(obatList.map((o) => [o.id, o]));
  }, [obatList]);

  const deleteTargetObat = deleteTargetId ? obatMap[deleteTargetId] : null;

  function handleOpenAdd() {
    setEditingObat(null);
    setModalOpen(true);
  }

  function handleOpenEdit(obatId) {
    const target = obatMap[obatId];
    if (!target) return;
    setEditingObat(target);
    setModalOpen(true);
  }

  function handleSaveObat(payload) {
    if (payload.id) {
      setObatList((prev) => prev.map((o) => (o.id === payload.id ? { ...o, ...payload } : o)));
      setJadwalList((prev) => {
        const keptTaken = prev.filter(
          (j) => j.obat_id === payload.id && j.status === 'Sudah Diminum'
        );
        const others = prev.filter((j) => j.obat_id !== payload.id);
        const regenerated = generateJadwalDosis(payload);
        return [...others, ...keptTaken, ...regenerated];
      });
    } else {
      const newObat = {
        ...payload,
        id: `obat-${Date.now()}`,
      };
      const newJadwal = generateJadwalDosis(newObat);
      setObatList((prev) => [...prev, newObat]);
      setJadwalList((prev) => [...prev, ...newJadwal]);
    }

    setModalOpen(false);
    setEditingObat(null);
  }

  function handleConfirmDelete() {
    if (!deleteTargetId) return;
    setObatList((prev) => prev.filter((o) => o.id !== deleteTargetId));
    setJadwalList((prev) => prev.filter((j) => j.obat_id !== deleteTargetId));
    setDeleteTargetId(null);
  }

  function handleMarkTaken(jadwalId) {
    const nowIso = new Date().toISOString();
    setJadwalList((prev) =>
      prev.map((j) =>
        j.id === jadwalId
          ? { ...j, status: 'Sudah Diminum', waktu_diminum: nowIso }
          : j
      )
    );
  }

  function handleCancelTaken(jadwalId) {
    setJadwalList((prev) =>
      prev.map((j) =>
        j.id === jadwalId
          ? { ...j, status: 'Belum Diminum', waktu_diminum: null }
          : j
      )
    );
  }

  function handleToggleFilter(kat) {
    setActiveFilter((prev) => (prev === kat ? 'Semua' : kat));
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold text-slate-900">Jadwal Pengingat Obat</h1>
            <p className="text-xs text-slate-500">
              Pantau kategori obat, sisa butir, dan dosis harian secara terstruktur.
            </p>
          </div>
          <button
            type="button"
            onClick={handleOpenAdd}
            className="px-4 py-2 text-xs font-semibold rounded-xl bg-sky-600 text-white hover:bg-sky-700 shadow-sm"
          >
            + Tambah Obat
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6 space-y-6">
        {obatList.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center space-y-3">
            <h2 className="text-sm font-bold text-slate-900">Belum ada jadwal obat</h2>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Tambahkan obat pertama kamu untuk menghasilkan jadwal dosis otomatis dan memantau sisa butir.
            </p>
            <button
              type="button"
              onClick={handleOpenAdd}
              className="px-4 py-2 text-xs font-semibold rounded-xl bg-sky-600 text-white hover:bg-sky-700"
            >
              + Tambah Obat Pertama
            </button>
          </div>
        ) : (
          <>
            <KategoriCards
              obatList={obatList}
              jadwalList={jadwalList}
              activeFilter={activeFilter}
              onToggleFilter={handleToggleFilter}
              onResetFilter={() => setActiveFilter('Semua')}
              onEdit={handleOpenEdit}
              onDelete={(id) => setDeleteTargetId(id)}
            />

            <JadwalTable
              jadwalList={jadwalList}
              obatMap={obatMap}
              activeFilter={activeFilter}
              onMarkTaken={handleMarkTaken}
              onCancelTaken={handleCancelTaken}
            />
          </>
        )}
      </main>

      <ObatModal
        isOpen={modalOpen}
        initialObat={editingObat}
        onClose={() => {
          setModalOpen(false);
          setEditingObat(null);
        }}
        onSave={handleSaveObat}
      />

      {deleteTargetId && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-sm p-5 space-y-4">
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-slate-900">Hapus Obat & Jadwal?</h3>
              <p className="text-xs text-slate-500">
                Obat <span className="font-semibold text-slate-800">{deleteTargetObat?.nama ?? 'ini'}</span> beserta seluruh jadwal dosis terkait akan dihapus.
              </p>
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTargetId(null)}
                className="px-3.5 py-1.5 text-xs font-semibold rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-3.5 py-1.5 text-xs font-semibold rounded-xl bg-rose-600 text-white hover:bg-rose-700"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}