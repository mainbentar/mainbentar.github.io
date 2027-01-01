// Daftar jawaban. Semua harus 5 huruf, huruf kecil, tanpa kembar.
// Menambah atau menghapus kata akan mengubah urutan kata harian.
const WORDS = `
abadi acara acuan agama ajaib akbar akrab aktif alami album ambil ampun aneka angin
angka angsa antar antre apung arang asing atlet awasi badai badan bagus bahan bahas
bakar bakso balas balok bambu bantu barat baris basah batas batik batuk bawah bayam
bayar bebas bebek becak bedak bekal bekas belah belut benar benda benih beras berat
besar besok betul biasa bibir bidan bijak bisik bocor bosan botol buang buaya bubur
bukit bukti bulan bulat bumbu bunga bunyi buruh buruk busuk butuh cabai cabut cacat
cakap camat candi capai catat catur celah cemas cepat cerah cerai cinta cipta cocok
colek corak coret cubit cukup cukur curah dahan dalam damai danau dansa dapat dapur
darah darat dasar datar debar debat dekat delta demam denda depan deras detik dewan
diari domba duduk dukun dunia ember emosi empat empuk encer fajar fakta fokus fosil
gadis gajah galak galon ganas ganda ganti garam garis garpu gatal gaung gelap gelar
gelas gemar gemas gempa gemuk gerak geram gigih gigit gitar golok gugup gugur gulai
gulat gurau gurih gurun gusar habis hadap hadir hafal hakim halal halus hamil hampa
hantu harap harga harta harum harus hasil hebat helai hemat heran hewan hibur hidup
hijau hitam hotel hujan hukum hutan iklan iklim imbau impor indah induk ingat ingin
intan irama istri jahat jahit jaket jalan jalur jamin jamur janji jarak jarum jatuh
jawab jelas jemur jenis jepit jeruk jilid jinak jodoh joget jujur jumat jumpa jurus
kabar kabel kabut kacau kadal kaget kakak kakek kamar kamus kanan kapal kapan kapas
kapur karat karet karya kasar kasih kasir kasur katak kawah kawan kawat kebal kebun
kecap kecil kedai kejam kejar kejut kelas kemah kenal kerah keras kerja ketan ketat
ketik kipas kiper kisah kolak kolam koran korek kotak kotor kuali kuasa kubah kubur
kulit kumis kunci kupas kupon kurma kursi kurus kusam kusut kutip kutub lahan lahap
lahir lalat lampu lapar lapis lapor laris latih lawan layak layar lebah lebar lebat
lebih ledak lelah lemah lemak lemas lepas letak letih lewat lezat licik licin lidah
lilin lipat liput logam lomba lukis lulus lumut lunak lunas lurah lurus macan
macet mahal mahir makam makan makna malam malas mampu mandi manis marah masak masam
masuk medan megah melon menit merah merak merdu mesin meski mewah mimpi minat minta
minum mobil modal modem mogok mohon motor mudah mulai mulia mulus mulut murah murid
murni musik musim musuh nakal nanas nanti nasib nenek niaga nikah nilai nomor nyala
nyali nyata nyawa obral obrol ombak omong opini orang pagar paham pahit pakai paket
paksa palsu paman panah panas panci panda panen panik papan parah parit parut pasar
pasir pasti patah patuh payah pecah pedas pekan pelan peluk perah perak peran perlu
pesan pesta petak petik petir piala pilih pintu pisah pisau pohon pojok pokok polos
pompa prima puasa pucat pucuk pukul pulau pulih punah putar putih putra putri putus
racun radio ragam rajin rakit rakus ramah ramai rapat rapuh rasul ratus rawat rebus
rebut redup rehat rekan resah resep resmi retak rindu risau robek roket rokok roman
ronda rotan royal ruang rujak rumah rumit rumus rusak sabar sabit sabuk sabun sahur
sakit salah salak salam saldo salep salju salon samar saran satai sawah sawit sayap
sayur sebab sedap sedih segar segel sehat sejuk selai selam selat semak semua semut
senam senar senja sepak sepat serak seram serba serbu seret siaga siang siapa sibuk
sikap sikat sinar singa siram sirih sirup sisik sisir siswa sopan sopir sorak sorot
subuh subur sudut sukar sulap sulit sumur suram surat surga surya susah susun syair
tahan tahun tajam takut taman tamat tanah tanam tanda tanya tarif tarik tawar tebak
tebal tebar tebus teduh tegak tegar teguh tegur tekad tekan telat telur teman tenda
tenis tepat tepuk teras terik terus tidak tidur tikar tikus timba timun timur tinju
tipis tirai tiram titik titip tokoh tolak tomat topan topik total tukar tulis tulus
tumis tunai tunas tunda turis turun tutup udang ujian ulang umpan undur untuk usaha
utama utang utara wabah wajah wajar wajib waktu wangi warga waris warna wasit yakin
yatim zaman
`.trim().split(/\s+/);
