export function formatRupiah(num) {
  const n = Math.max(0, Number(num) || 0);
  return 'Rp ' + Math.round(n).toLocaleString('id-ID');
}

export function formatRupiahDecimal(num) {
  const formatted = Math.max(0, Number(num) || 0)
    .toFixed(2)
    .replace(/\d(?=(\d{3})+\.)/g, '$&,');
  return 'Rp. ' + formatted.replace('.', ',');
}
