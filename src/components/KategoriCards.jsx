export default function KategoriCards({
  obatList,
  jadwalList,
  activeFilter,
  onToggleFilter,
  onResetFilter,
  onEdit,
  onDelete,
}) {
  const urutan = ['Sesudah Makan', 'Sebelum Makan', 'Vitamin / Suplemen', 'Obat Rutin'];
  const kategoriAktif = urutan.filter((k) => obatList.some((o) => o.kategori === k));

  if (kategoriAktif.length === 0) return null;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Daftar Obat per Kategori</h2>
          <p className="text-xs text-slate-500">
            Klik kartu untuk memfilter jadwal. Gunakan Edit atau Hapus jika ada kesalahan input.
          </p>
        </div>
        {activeFilter !== 'Semua' && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-sky-100 text-sky-800">
              Filter: {activeFilter}
            </span>
            <button
              type="button"
              onClick={onResetFilter}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
            >
              Tampilkan Semua
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {kategoriAktif.map((kat) => {
          const daftar = obatList.filter((o) => o.kategori === kat);
          const selected = activeFilter === kat;

          return (
            <div
              key={kat}
              onClick={() => onToggleFilter(kat)}
              className={`cursor-pointer bg-white rounded-2xl p-4 border transition shadow-sm ${
                selected ? 'border-sky-500 ring-2 ring-sky-200' : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-sky-100 text-sky-800">
                  {kat}
                </span>
                <span className="text-xs font-medium text-slate-500">{daftar.length} obat</span>
              </div>

              <div className="space-y-2.5">
                {daftar.map((obat) => {
                  const diminum = jadwalList
                    .filter((j) => j.obat_id === obat.id && j.status === 'Sudah Diminum')
                    .reduce((sum, j) => sum + Number(j.jumlah_butir || 0), 0);
                  const sisa = Math.max(0, Number((obat.total_butir - diminum).toFixed(2)));

                  return (
                    <div
                      key={obat.id}
                      className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/80"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">{obat.nama}</p>
                        <p className="text-xs text-slate-500">
                          Tiap {obat.interval_nilai} {obat.interval_tipe === 'hour' ? 'jam' : 'hari'}
                        </p>
                        <p className="text-xs mt-1 font-semibold text-sky-700">
                          Sisa: {sisa} dari {obat.total_butir} butir
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onEdit(obat.id);
                          }}
                          className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDelete(obat.id);
                          }}
                          className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-red-200 bg-red-50 text-red-600 hover:bg-red-100"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}