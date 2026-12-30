function formatWaktu(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

function getBadgeStatus(jadwal, now) {
  if (jadwal.status === 'Sudah Diminum') {
    return {
      label: 'Sudah Diminum',
      className: 'bg-emerald-100 text-emerald-800 border border-emerald-200',
    };
  }
  const target = new Date(jadwal.waktu_jadwal).getTime();
  if (target < now) {
    return {
      label: 'Terlewat',
      className: 'bg-rose-100 text-rose-700 border border-rose-200',
    };
  }
  return {
    label: 'Hari Ini',
    className: 'bg-amber-100 text-amber-800 border border-amber-200',
  };
}

export default function JadwalTable({
  jadwalList,
  obatMap,
  activeFilter,
  onMarkTaken,
  onCancelTaken,
}) {
  const now = Date.now();

  const filtered = jadwalList.filter((item) => {
    if (activeFilter === 'Semua') return true;
    const obat = obatMap[item.obat_id];
    return obat?.kategori === activeFilter;
  });

  const aktif = filtered
    .filter((j) => j.status !== 'Sudah Diminum')
    .sort((a, b) => new Date(a.waktu_jadwal) - new Date(b.waktu_jadwal));

  const riwayat = filtered
    .filter((j) => j.status === 'Sudah Diminum')
    .sort((a, b) => new Date(b.waktu_diminum || b.waktu_jadwal) - new Date(a.waktu_diminum || a.waktu_jadwal))
    .slice(0, 3);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Jadwal Dosis Aktif</h2>
            <p className="text-xs text-slate-500">
              Urutan berdasarkan waktu terdekat. Tandai diminum atau batalkan jika keliru.
            </p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
            {aktif.length} sesi
          </span>
        </div>

        {aktif.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500">
            Tidak ada jadwal dosis aktif untuk filter ini.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-200">
                  <th className="py-2.5 px-4">Obat</th>
                  <th className="py-2.5 px-4">Kategori</th>
                  <th className="py-2.5 px-4">Waktu</th>
                  <th className="py-2.5 px-4">Dosis</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {aktif.map((item) => {
                  const obat = obatMap[item.obat_id];
                  const badge = getBadgeStatus(item, now);

                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-semibold text-slate-900">
                        {obat?.nama ?? 'Obat dihapus'}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600">
                        {obat?.kategori ?? '-'}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-700 whitespace-nowrap">
                        {formatWaktu(item.waktu_jadwal)}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-700 whitespace-nowrap">
                        {item.jumlah_butir} butir
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${badge.className}`}>
                          {badge.label}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onMarkTaken(item.id)}
                          className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700"
                        >
                          Diminum
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Riwayat Sudah Diminum</h3>
            <p className="text-xs text-slate-500">Menampilkan maksimal 3 riwayat terbaru.</p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700">
            Maks. 3
          </span>
        </div>

        {riwayat.length === 0 ? (
          <div className="p-5 text-center text-xs text-slate-500">
            Belum ada riwayat dosis yang ditandai diminum.
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {riwayat.map((item) => {
              const obat = obatMap[item.obat_id];
              return (
                <li key={item.id} className="px-4 py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {obat?.nama ?? 'Obat dihapus'}{' '}
                      <span className="text-xs font-normal text-slate-500">
                        ({item.jumlah_butir} butir)
                      </span>
                    </p>
                    <p className="text-xs text-slate-500">
                      Jadwal: {formatWaktu(item.waktu_jadwal)}
                      {item.waktu_diminum ? ` • Diminum: ${formatWaktu(item.waktu_diminum)}` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onCancelTaken(item.id)}
                    className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 shrink-0"
                  >
                    Batal
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}