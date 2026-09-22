export default function TentangKami() {
const team = [
  { 
    name: "Muhammad Ibrahim Zuhri", 
    role: "Chief Technology Officer", 
    desc: "Bertanggung jawab dalam pengembangan dan pengelolaan sistem Bimbingin.co. " 
  },
  { 
    name: "Mohamad Nahdi Hidayat", 
    role: "Chief Marketing Officer", 
    desc: "Bertanggung jawab dalam memperkenalkan Bimbingin.co kepada calon pengguna dan meningkatkan jumlah pengguna." 
  },
  { 
    name: "Sufi Sundari", 
    role: "Chief Executive Officer", 
    desc: "Bertanggung jawab dalam menentukan arah dan tujuan utama Bimbingin.co serta mengambil keputusan yang berkaitan dengan seluruh bagian dalam tim." 
  },
  { 
    name: "Fathiya Zahratussyifa", 
    role: "Chief Finance Officer", 
    desc: "Bertanggung jawab dalam mengelola keuangan Bimbingin.co, mulai dari sumber pendapatan, pengeluaran, hingga perencanaan keuangan." 
  }
];

  return (
    <div className="max-w-4xl mx-auto py-12 px-4 text-center">
      <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-4">Misi Kami</h1>
      <p className="text-lg text-slate-600 mb-16 max-w-2xl mx-auto">
        Kami percaya setiap mahasiswa berhak mendapatkan bimbingan akademik yang terstruktur, transparan, dan menjunjung tinggi etika penelitian tanpa bergantung pada joki.
      </p>

      <h2 className="text-2xl font-bold text-slate-900 mb-8">Tim Pengembang</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 justify-center">
        {team.map((member, index) => (
          <div key={index} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center">
            <div className="w-24 h-24 bg-blue-100 rounded-full mb-4 border-4 border-blue-50 flex items-center justify-center text-blue-500 font-bold text-xl">
              {member.name.charAt(0)}
            </div>
            <h3 className="text-lg font-bold text-slate-900">{member.name}</h3>
            <p className="text-sm font-semibold text-blue-600 mb-3">{member.role}</p>
            <p className="text-sm text-slate-500">{member.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}