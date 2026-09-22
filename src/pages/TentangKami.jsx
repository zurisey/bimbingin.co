import React from 'react';

const TentangKami = () => {
  return (
    <div className="font-sans min-h-screen bg-slate-50 text-slate-800">
      <div className="max-w-6xl mx-auto px-4 py-16 md:py-24 space-y-16">
        
        <section className="text-center space-y-6">
          <h1 className="text-3xl md:text-5xl font-extrabold text-bimbingin-dark tracking-tight">Mengenal Bimbingin.id</h1>
          <p className="text-slate-600 max-w-3xl mx-auto text-base md:text-lg leading-relaxed">
            Platform micro-mentoring pertama di Indonesia yang menghubungkan mahasiswa tingkat akhir dengan pembimbing akademik tervalidasi secara instan dan efisien.
          </p>
        </section>

        <section className="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-slate-200 space-y-6">
          <h2 className="text-2xl font-extrabold text-slate-900 border-l-4 border-bimbingin-mustard pl-4">Visi Kami</h2>
          <p className="text-slate-600 leading-relaxed text-sm md:text-base">
            Menjadi katalisator pendidikan tinggi di Indonesia dengan mendemokratisasi akses bimbingan akademik berkualitas, sehingga setiap mahasiswa dapat menyelesaikan masa studinya dengan lebih cepat, terarah, dan minim stres.
          </p>
        </section>

        <section className="space-y-10">
          <h2 className="text-2xl font-extrabold text-center text-slate-900">Tim Pendiri</h2>
          
          {/* LAYOUT GRID: 1 KOLOM (HP), 4 KOLOM (DESKTOP) */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            
            {/* CARD 1 */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition text-center flex flex-col items-center">
              <div className="w-20 h-20 bg-bimbingin-dark rounded-full mb-4 flex items-center justify-center text-bimbingin-mustard font-extrabold text-2xl uppercase">H</div>
              <h3 className="font-extrabold text-slate-900 text-lg">Hasan</h3>
              <p className="text-xs font-bold text-bimbingin-teal uppercase mt-1">Chief Executive Officer</p>
              <p className="text-xs text-slate-500 mt-3 leading-relaxed">Bertanggung jawab atas visi produk dan strategi bisnis Bimbingin.id secara keseluruhan.</p>
            </div>

            {/* CARD 2 */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition text-center flex flex-col items-center">
              <div className="w-20 h-20 bg-bimbingin-dark rounded-full mb-4 flex items-center justify-center text-bimbingin-mustard font-extrabold text-2xl uppercase">D</div>
              <h3 className="font-extrabold text-slate-900 text-lg">Dewi</h3>
              <p className="text-xs font-bold text-bimbingin-teal uppercase mt-1">Chief Technology Officer</p>
              <p className="text-xs text-slate-500 mt-3 leading-relaxed">Memimpin arsitektur sistem dan pengembangan teknologi platform yang scalable.</p>
            </div>

            {/* CARD 3 */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition text-center flex flex-col items-center">
              <div className="w-20 h-20 bg-bimbingin-dark rounded-full mb-4 flex items-center justify-center text-bimbingin-mustard font-extrabold text-2xl uppercase">B</div>
              <h3 className="font-extrabold text-slate-900 text-lg">Budi</h3>
              <p className="text-xs font-bold text-bimbingin-teal uppercase mt-1">Chief Marketing Officer</p>
              <p className="text-xs text-slate-500 mt-3 leading-relaxed">Merancang strategi pemasaran dan akuisisi mahasiswa untuk jangkauan yang lebih luas.</p>
            </div>

            {/* CARD 4 */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition text-center flex flex-col items-center">
              <div className="w-20 h-20 bg-bimbingin-dark rounded-full mb-4 flex items-center justify-center text-bimbingin-mustard font-extrabold text-2xl uppercase">A</div>
              <h3 className="font-extrabold text-slate-900 text-lg">Andi</h3>
              <p className="text-xs font-bold text-bimbingin-teal uppercase mt-1">Head of Mentor Relations</p>
              <p className="text-xs text-slate-500 mt-3 leading-relaxed">Melakukan kurasi, validasi, dan memastikan standar kualitas dari setiap mentor yang bergabung.</p>
            </div>

          </div>
        </section>
      </div>
    </div>
  );
};

export default TentangKami;