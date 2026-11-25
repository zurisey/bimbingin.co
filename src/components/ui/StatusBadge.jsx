const STATUS_STYLE = {
  WAITING: "bg-bimbingin-mustard/25 text-bimbingin-espresso border border-bimbingin-mustard/50",
  ACTIVE: "bg-bimbingin-dark text-bimbingin-beige",
  EXTENDED: "bg-bimbingin-dark text-bimbingin-mustard",
  EXPIRED: "bg-red-100 text-[#E02424] border border-red-200",
  FINISHED: "bg-bimbingin-charcoal/15 text-bimbingin-charcoal",
};

const STATUS_LABEL = {
  WAITING: "Belum Dimulai",
  ACTIVE: "Berlangsung",
  EXTENDED: "Diperpanjang",
  EXPIRED: "Waktu Habis",
  FINISHED: "Selesai",
};

export default function StatusBadge({ status, className = "" }) {
  return (
    <span className={`text-[11px] font-bold px-3 py-1 rounded-full tracking-wide ${STATUS_STYLE[status] || "bg-bimbingin-input text-bimbingin-muted"} ${className}`}>
      {STATUS_LABEL[status] || status || "-"}
    </span>
  );
}
