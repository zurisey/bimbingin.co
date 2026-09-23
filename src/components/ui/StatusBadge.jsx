const STATUS_STYLE = {
  WAITING: "bg-amber-50 text-amber-600",
  ACTIVE: "bg-green-50 text-green-600",
  EXTENDED: "bg-green-50 text-green-600",
  EXPIRED: "bg-red-50 text-red-600",
  FINISHED: "bg-slate-100 text-slate-500",
};

const STATUS_LABEL = {
  WAITING: "Menunggu Konfirmasi",
  ACTIVE: "Berlangsung",
  EXTENDED: "Berlangsung",
  EXPIRED: "Waktu Habis",
  FINISHED: "Selesai",
};

export default function StatusBadge({ status, className = "" }) {
  return (
    <span className={`text-[9px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wide ${STATUS_STYLE[status] || "bg-slate-100 text-slate-500"} ${className}`}>
      {STATUS_LABEL[status] || status || "-"}
    </span>
  );
}

export { STATUS_STYLE, STATUS_LABEL };