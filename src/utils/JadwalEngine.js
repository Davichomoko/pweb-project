// TODO (Rehan - feat/storage-logic): sinkronkan aturan edit & hapus berantai dengan persistensi
export function generateJadwalDosis(obat) {
  const dosis = Math.max(0.5, Number(obat.jumlah_per_sesi || 1));
  const total = Math.max(0, Number(obat.total_butir || 0));
  const jumlahSesi = Math.ceil(total / dosis);

  const stepMs =
    obat.interval_tipe === 'day'
      ? Number(obat.interval_nilai || 1) * 24 * 60 * 60 * 1000
      : Number(obat.interval_nilai || 8) * 60 * 60 * 1000;

  const baseTime = new Date(obat.mulai_pada || Date.now()).getTime();
  const safeBase = Number.isNaN(baseTime) ? Date.now() : baseTime;

  let sisaButir = total;
  const items = [];

  for (let i = 0; i < jumlahSesi; i += 1) {
    const pakai = Math.min(dosis, sisaButir);
    sisaButir = Number((sisaButir - pakai).toFixed(2));

    items.push({
      id: `${obat.id}-sesi-${i + 1}`,
      obat_id: obat.id,
      waktu_jadwal: new Date(safeBase + i * stepMs).toISOString(),
      jumlah_butir: pakai,
      status: 'Belum Diminum',
      waktu_diminum: null,
    });
  }

  return items;
}