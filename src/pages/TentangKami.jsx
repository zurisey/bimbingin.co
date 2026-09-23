const TEAM = [
  { initial: "S", name: "Sufi Sundari", role: "Chief Executive Officer", desc: "Bertanggung jawab atas visi produk dan strategi bisnis bimbingin.co secara keseluruhan." },
  { initial: "I", name: "Ibrahim Zuhri", role: "Chief Technology Officer", desc: "Memimpin arsitektur sistem dan pengembangan teknologi platform yang scalable." },
  { initial: "N", name: "Nahdi Hidayat", role: "Chief Marketing Officer", desc: "Merancang strategi pemasaran dan akuisisi mahasiswa untuk jangkauan yang lebih luas." },
  { initial: "U", name: "Fathiya Zahratussyifa", role: "Chief Financial Officer", desc: "Bertanggung jawab dalam mengelola keuangan Bimbingin.co, mulai dari sumber pendapatan, pengeluaran, hingga perencanaan keuangan." },
];

const TentangKami = () => {
  return (
    <div className="font-sans w-full">
      <div className="max-w-6xl mx-auto px-4 py-4 md:py-8 space-y-14 md:space-y-16">

        <section className="text-center space-y-6 animate-fade-in-up">
          <h1 className="text-3xl md:text-5xl font-extrabold text-bimbingin-dark tracking-tight">Mengenal bimbingin.co</h1>
          <p className="text-slate-600 max-w-3xl mx-auto text-base md:text-lg leading-relaxed">
            Platform micro-mentoring pertama di Indonesia yang menghubungkan mahasiswa tingkat akhir dengan pembimbing akademik tervalidasi secara instan dan efisien.
          </p>
        </section>

        <section className="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-slate-200 space-y-6 animate-fade-in-up stagger-1 hover:shadow-md transition-shadow">
          <h2 className="text-2xl font-extrabold text-slate-900 border-l-4 border-bimbingin-mustard pl-4">Visi Kami</h2>
          <p className="text-slate-600 leading-relaxed text-sm md:text-base">
            Menjadi katalisator pendidikan tinggi di Indonesia dengan mendemokratisasi akses bimbingan akademik berkualitas, sehingga setiap mahasiswa dapat menyelesaikan masa studinya dengan lebih cepat, terarah, dan minim stres.
          </p>
        </section>

        <section className="space-y-10">
          <h2 className="text-2xl font-extrabold text-center text-slate-900 animate-fade-in-up">Tim Pendiri</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {TEAM.map((member, idx) => (
              <div
                key={member.name}
                style={{ animationDelay: `${idx * 70}ms` }}
                className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 text-center flex flex-col items-center animate-fade-in-up"
              >
                <div className="w-20 h-20 bg-bimbingin-dark rounded-full mb-4 flex items-center justify-center text-bimbingin-mustard font-extrabold text-2xl uppercase">
                  {member.initial}
                </div>
                <h3 className="font-extrabold text-slate-900 text-lg">{member.name}</h3>
                <p className="text-xs font-bold text-bimbingin-teal uppercase mt-1">{member.role}</p>
                <p className="text-xs text-slate-500 mt-3 leading-relaxed">{member.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default TentangKami;