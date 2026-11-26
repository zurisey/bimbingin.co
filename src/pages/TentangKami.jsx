const TEAM = [
  { initial: "S", name: "Sufi Sundari", role: "Chief Executive Officer", desc: "Bertanggung jawab atas visi produk dan strategi bisnis bimbingin.co secara keseluruhan." },
  { initial: "I", name: "Ibrahim Zuhri", role: "Chief Technology Officer", desc: "Memimpin arsitektur sistem dan pengembangan teknologi platform yang scalable." },
  { initial: "N", name: "Nahdi Hidayat", role: "Chief Marketing Officer", desc: "Merancang strategi pemasaran dan akuisisi mahasiswa untuk jangkauan yang lebih luas." },
  { initial: "U", name: "Fathiya Zahratussyifa", role: "Chief Financial Officer", desc: "Bertanggung jawab dalam mengelola keuangan Bimbingin.co, mulai dari sumber pendapatan, pengeluaran, hingga perencanaan keuangan." },
];

const TentangKami = () => {
  return (
    <div className="font-sans w-full">
      <div className="max-w-6xl mx-auto px-4 py-4 md:py-8 space-y-12 md:space-y-14">

        <section className="text-center space-y-4 animate-fade-in-up">
          <h1 className="font-display text-3xl md:text-5xl text-bimbingin-dark tracking-wide">
            Mengenal bimbingin.co
          </h1>
          <p className="text-bimbingin-muted max-w-3xl mx-auto text-base md:text-lg leading-relaxed">
            Platform micro-mentoring pertama di Indonesia yang menghubungkan mahasiswa tingkat akhir dengan pembimbing akademik tervalidasi secara instan dan efisien.
          </p>
        </section>

        <section className="bg-bimbingin-card rounded-[18px] p-7 md:p-9 shadow-sm border-[1.5px] border-bimbingin-dark/20 space-y-3 animate-fade-in-up stagger-1">
          <h2 className="font-display text-2xl text-bimbingin-dark border-l-4 border-bimbingin-mustard pl-4">
            Visi Kami
          </h2>
          <p className="text-bimbingin-espresso leading-relaxed text-sm md:text-base">
            Menjadi katalisator pendidikan tinggi di Indonesia dengan mendemokratisasi akses bimbingan akademik berkualitas, sehingga setiap mahasiswa dapat menyelesaikan masa studinya dengan lebih cepat, terarah, dan minim stres.
          </p>
        </section>

        <section className="space-y-8">
          <h2 className="font-display text-2xl md:text-3xl text-center text-bimbingin-dark animate-fade-in-up">
            Tim Pendiri
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5">
            {TEAM.map((member, idx) => (
              <div
                key={member.name}
                style={{ animationDelay: `${idx * 110}ms` }}
                className="bg-bimbingin-card rounded-[18px] p-6 border-[1.5px] border-bimbingin-dark/20 shadow-sm hover:border-bimbingin-dark hover:shadow-md hover:-translate-y-1 transition-all duration-500 text-center flex flex-col items-center animate-fade-in-up"
              >
                <div className="w-20 h-20 bg-bimbingin-dark rounded-full mb-4 flex items-center justify-center text-bimbingin-mustard font-display text-3xl uppercase">
                  {member.initial}
                </div>
                <h3 className="font-display text-bimbingin-dark text-xl">{member.name}</h3>
                <p className="text-xs font-bold text-bimbingin-muted uppercase mt-1">{member.role}</p>
                <p className="text-xs text-bimbingin-espresso/80 mt-3 leading-relaxed">{member.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default TentangKami;
