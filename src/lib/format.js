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

export const MENTOR_CHANNELS = [
  { value: 'All media', label: 'Semua kanal (Chat, Suara & Video)' },
  { value: 'Chat only', label: 'Chat only (Pesan teks)' },
  { value: 'Voice call only', label: 'Voice call only (Panggilan suara)' },
  { value: 'Video call only', label: 'Video call only (Panggilan video)' },
];

export function extractMentorChannel(scheduleDays) {
  if (!scheduleDays) return 'All media';
  const str = String(scheduleDays);
  if (str.includes('|')) {
    const channel = str.split('|').pop().trim();
    if (MENTOR_CHANNELS.some((c) => c.value === channel)) return channel;
  }
  if (MENTOR_CHANNELS.some((c) => c.value === str.trim())) return str.trim();
  return 'All media';
}

export function buildScheduleDaysWithChannel(channel) {
  return `Senin-Jumat | ${channel || 'All media'}`;
}
