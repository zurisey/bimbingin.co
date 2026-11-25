import { Link } from "react-router-dom";

// BARU - Frontend baru berjalan sebagai dokumen terpisah agar ID, CSS, dan JS tidak bertabrakan.
export default function Demo() {
  return (
    <div className="flex min-h-[100dvh] w-full flex-col bg-bimbingin-beige">
      <div className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-[#123F36]/15 bg-[#ECE2D0] px-4">
        <Link to="/" className="text-xs font-bold text-[#123F36] hover:underline">
          ← Kembali ke website utama
        </Link>
        <span className="text-[10px] font-bold text-[#5C574D]">Pratinjau UI baru · data demo lokal</span>
      </div>
      <iframe
        src="/demo/index.html"
        title="Demo interaktif bimbingin.id"
        className="block w-full flex-1 border-0 bg-[#E6DAC4]"
        style={{ height: "calc(100dvh - 48px)", minHeight: "600px" }}
      />
    </div>
  );
}