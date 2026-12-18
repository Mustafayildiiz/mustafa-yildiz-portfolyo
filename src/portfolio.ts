export type Language = 'tr' | 'en'
type Pair = readonly [string, string]
export const text = (language: Language, pair: Pair) => pair[language === 'tr' ? 0 : 1]

export const pages = [
  { id: 'sohbet', icon: 'chat', label: ['Yeni sohbet', 'New chat'] },
  { id: 'projeler', icon: 'grid', label: ['Projeler', 'Projects'], intro: ['Yaptıklarım ve sırada olanlar.', 'What I’ve built and what’s next.'] },
  { id: 'deneyim', icon: 'briefcase', label: ['Deneyim', 'Experience'], intro: ['Staj, yarışmalar, topluluk ve okul.', 'Internship, competitions, community, and school.'] },
  { id: 'hakkinda', icon: 'user', label: ['Hakkında', 'About'], intro: ['Kısaca ben.', 'Me, in short.'] },
  { id: 'yorumlar', icon: 'note', label: ['Yorum Bırak', 'Guestbook'], intro: ['Buraya kadar geldiysen, küçük bir iz bırakabilirsin.', 'If you’ve made it this far, feel free to leave a little note.'] },
  { id: 'iletisim', icon: 'mail', label: ['İletişim', 'Contact'], intro: ['Bir fikir, bir soru ya da sadece merhaba demek için.', 'For an idea, a question, or just to say hello.'] },
] as const

export type Project = {
  name: string
  slug: string
  aliases?: readonly string[]
  icon: string
  active: boolean
  kind: Pair
  stack: readonly string[]
  caption: Pair
  overview: Pair
  status: Pair
  repo?: string
  image?: { src: string; light?: string; width: number; height: number; fit?: 'cover' | 'contain' }
}

export const projects: readonly Project[] = [
  {
    name: 'Fissio', slug: 'fissio', icon: 'receipt', active: true,
    kind: ['Mobil kişisel finans', 'Mobile personal finance'],
    stack: ['Go', 'Flutter', 'FastAPI', 'PaddleOCR', 'PostgreSQL'],
    caption: ['Fiş fotoğrafından ve e-faturadan harcamaları otomatik çıkaran mobil uygulama.', 'A mobile app that pulls spending out of receipt photos and e-invoices.'],
    overview: ['Fissio, çekilen fiş fotoğrafını OCR ile okuyup mağaza, tarih, toplam ve ürün kalemlerini otomatik çıkarır; harcamaları kategorilere ayırıp raporlar. E-posta ve PDF olarak gelen dijital fişleri de içe alır. Çevrimdışı çalışır ve gizliliği önceler: eşitleme kapalıyken fotoğraf cihazdan hiç çıkmaz. Go ve Gin ile yazılan backend, FastAPI üzerinde çalışan OCR servisi ve Flutter istemcisinden oluşan bir monorepo.', 'Fissio reads a receipt photo with OCR and extracts the store, date, total, and line items, then categorizes and reports spending. It also imports digital receipts that arrive by email or as PDFs. It works offline and puts privacy first: with sync turned off, photos never leave the device. It is a monorepo with a Go/Gin backend, an OCR service on FastAPI, and a Flutter client.'],
    status: ['Aktif geliştirme: çekirdek ürün tamam, özel OCR modeli üzerinde çalışılıyor.', 'In active development: the core product is done; work continues on a custom OCR model.'],
    repo: 'https://github.com/Mustafayildiiz/Fissio',
    image: { src: '/projects/fissio.png', width: 1280, height: 640 },
  },
  {
    name: 'Yankı', slug: 'yanki', icon: 'access', active: true,
    kind: ['Erişilebilirlik denetimi', 'Accessibility auditing'],
    stack: ['Python', 'Playwright', 'axe-core', 'PyTorch', 'Streamlit'],
    caption: ['Web sayfalarını WCAG 2.2 kuralları, alt metin anlamı ve klavye gezinmesiyle denetleyip puanlayan yapay zekâ destekli araç.', 'An AI-assisted tool that audits and scores web pages for WCAG 2.2 rules, alt-text meaning, and keyboard navigation.'],
    overview: ['Yankı bir web sayfasını gerçek bir tarayıcıda açar ve üç alanda denetler: axe-core ile WCAG 2.2 kuralları, BLIP, E5 ve CLIP ile görsel alt metinlerinin anlamsal doğruluğu, ve Tab, Enter, Escape ile gerçek klavye gezinmesi. Kural tabanlı araçların kaçırdığı anlam ve davranış hatalarını yeni yanlış alarm üretmeden yakalamayı hedefler. Her bulgu kanıt, güven skoru ve WCAG ölçütü taşır; hepsi tek bir erişilebilirlik puanında toplanır. TÜBİTAK araştırma önerisine konu olan bir proje.', 'Yankı opens a web page in a real browser and audits it in three areas: WCAG 2.2 rules with axe-core, the semantic accuracy of image alt text with BLIP, E5, and CLIP, and real keyboard navigation with Tab, Enter, and Escape. It aims to catch meaning and behavior errors that rule-based tools miss, without adding new false alarms. Every finding carries evidence, a confidence score, and a WCAG criterion, and they roll up into a single accessibility score. The project is the subject of a TÜBİTAK research proposal.'],
    status: ['REST API, SQLite kayıtları ve Streamlit arayüzü çalışıyor; sırada toplu tarama var.', 'The REST API, SQLite storage, and Streamlit UI work; batch scanning is next.'],
    repo: 'https://github.com/Mustafayildiiz/Yanki',
  },
  {
    name: 'Sezgen', slug: 'sezgen', icon: 'target', active: true,
    kind: ['Bilgisayarlı görü', 'Computer vision'],
    stack: ['Python', 'YOLO26', 'FastAPI', 'OpenCV', 'ONNX'],
    caption: ['Havalimanı pistlerindeki yabancı cisimleri (FOD) YOLO ile tespit eden izleme sistemi.', 'A monitoring system that detects foreign object debris (FOD) on airport runways with YOLO.'],
    overview: ['Sezgen; pist ve taksi yollarındaki cıvata, somun, metal parça, taş ve kablo gibi yabancı cisimleri video, görsel ya da canlı RTSP/USB kamera akışından YOLO26 ile tespit eden bir operatör izleme ve raporlama sistemi. Elle pist taramasına göre çok daha hızlıdır, her tespite risk seviyesi atar ve CSV ile PDF raporu üretir. Varsayılan model bağımsız ölçümde mAP50 0,688 ve recall 0,681 değerine ulaşıyor.', 'Sezgen is an operator monitoring and reporting system that uses YOLO26 to detect foreign objects such as bolts, nuts, metal fragments, stones, and cables on runways and taxiways from video, images, or live RTSP/USB camera streams. It is far faster than a manual runway sweep, assigns a risk level to each detection, and produces CSV and PDF reports. The default model reaches 0.688 mAP50 and 0.681 recall on an independent evaluation.'],
    status: ['Çalışan prototip: web paneli ve eğitilmiş modeller hazır.', 'Working prototype: the web dashboard and trained models are ready.'],
    repo: 'https://github.com/Mustafayildiiz/Sezgen',
    image: { src: '/projects/sezgen-dark.jpg', light: '/projects/sezgen-light.jpg', width: 1280, height: 1217 },
  },
  {
    name: 'İNÜ-SKOP', slug: 'inu-skop', aliases: ['inu', 'skop', 'kampus', 'inu-kampus'], icon: 'box', active: true,
    kind: ['Ekip projesi · Web platformu', 'Team project · Web platform'],
    stack: ['Java', 'Spring Boot', 'Flutter Web', 'PostgreSQL', 'Docker'],
    caption: ['İnönü Üniversitesi SKS ile öğrenci toplulukları arasındaki envanter, talep ve etkinlik süreçlerini tek merkezden yöneten platform.', 'A platform that brings inventory, requests, and events between İnönü University’s SKS office and student clubs into one place.'],
    overview: ['İNÜ-SKOP; ortak envanteri, QR tabanlı dijital zimmeti, yapay zekâ asistanlı ürün ve hizmet taleplerini, üçlü dijital imzalı satın almayı, bütçe takibini, etkinlik ve mekân rezervasyonunu tek platformda toplar. Amaç kâğıdı kaldırmak, kaynak çakışmalarını önlemek ve harcamaları şeffaf hâle getirmek. Ekipte frontend tarafını ve fiilen proje liderliğini üstlendim.', 'İNÜ-SKOP brings shared inventory, QR-based equipment checkout, AI-assisted product and service requests, purchases with three digital signatures, budget tracking, and event and venue booking into one platform. The goal is to remove paperwork, prevent resource conflicts, and make spending transparent. On the team I own the frontend and act as the de facto project lead.'],
    status: ['Geliştirme aşaması: Flutter istemcisi her modülde gerçek API’ye bağlı, testler CI’da çalışıyor.', 'In development: the Flutter client talks to the real API in every module, and tests run in CI.'],
    
  },
  {
    name: 'NotchGlow', slug: 'notchglow', aliases: ['notch'], icon: 'notch', active: true,
    kind: ['Windows masaüstü', 'Windows desktop'],
    stack: ['Rust', 'Direct2D', 'DirectComposition', 'Win32 / WinRT'],
    caption: ['Windows 11 için yaylı animasyonlu bir üst notch ve alt görev çubuğu.', 'A spring-animated top notch and bottom taskbar for Windows 11.'],
    overview: ['NotchGlow, Windows 11 için sıfırdan Rust ile yazılan, boşta neredeyse hiç işlemci ve bellek kullanmayan bir üst notch ve alt görev çubuğu. Notch medya, odak modu, Pomodoro, sistem olayları ve toplantı geri sayımı gösterir. Animasyonlar kendi yay çözücüsüyle yalnızca hareket sırasında çizilir. Tek süreç, kurulum gerektirmeyen tek bir taşınabilir exe.', 'NotchGlow is a top notch and bottom taskbar for Windows 11, written from scratch in Rust, that uses almost no CPU or memory while idle. The notch shows media, focus mode, Pomodoro, system events, and meeting countdowns. Animations run on a custom spring solver and only render while something moves. It ships as a single process in one portable exe with no installer.'],
    status: ['v0.4.0-beta.1 yayımlandı; alt görev çubuğu geliştiriliyor.', 'v0.4.0-beta.1 is out; the bottom taskbar is in progress.'],
    repo: 'https://github.com/Mustafayildiiz/notchglow',
    image: { src: '/projects/notchglow.png', width: 1024, height: 512 },
  },
  {
    name: 'Mühürdar', slug: 'muhurdar', icon: 'shield', active: false,
    kind: ['Değişiklik ve yetki yönetimi', 'Change and access management'],
    stack: ['Java 25', 'Spring Boot 4', 'PostgreSQL', 'GitHub Actions', 'Gemini'],
    caption: ['Kuralları kırmaya çalışan bir yapay zekâ test ajanıyla sınanan değişiklik ve yetki yönetimi sistemi.', 'A change and access management system tested by an AI agent that tries to break its rules.'],
    overview: ['Sistem değişikliklerinin ve yetki taleplerinin açıldığı, sıralı onaydan geçtiği, uygulandığı ve denetim kaydıyla kapatıldığı bir Java web uygulaması. Yanında onay ve görevler ayrılığı kurallarını dolanmaya çalışan bir yapay zekâ test ajanı bulunur. Birim, entegrasyon, uçtan uca ve ajan testleri CI/CD hattında otomatik çalışır; hepsi geçerse uygulama canlı demoya dağıtılır. Temel ilke: kurallar kâğıtta değil, sistemde ve testlerde kanıtlanır.', 'A Java web application where system changes and access requests are opened, pass through sequential approval, get applied, and close with an audit trail. Alongside it runs an AI test agent that tries to get around approval and separation-of-duties rules. Unit, integration, end-to-end, and agent tests run automatically in the CI/CD pipeline, and the app deploys to a live demo only when they all pass. The core idea: rules are proven in the system and its tests, not on paper.'],
    status: ['Planlama: belgeler ve Figma arayüz tasarımı hazır, kodlama başlıyor.', 'Planning: documentation and the Figma UI design are ready; coding is about to start.'],
    repo: 'https://github.com/Mustafayildiiz/Muhurdar',
  },
  {
    name: 'ServerHelm', slug: 'serverhelm', icon: 'server', active: false,
    kind: ['Mobil sunucu yönetimi', 'Mobile server management'],
    stack: ['Go', 'Flutter', 'PostgreSQL', 'Docker'],
    caption: ['Ev ve küçük ekip sunucularını yetki bazlı paylaşarak mobilden yöneten, yapay zekâ destekli kumanda uygulaması.', 'An AI-assisted mobile control app for home and small-team servers, shared with fine-grained permissions.'],
    overview: ['ServerHelm, ev ve küçük ekip sunucularını mobilden izleyip yetki bazlı paylaşarak yönetmeyi sağlar. Sunucudaki ajan verileri bulut backend’ine iletir; sahip, yönetici, operatör ve izleyici rolleriyle servis bazlı yetkilendirme yapılır. Kullanıcıya shell verilmez, ajan yalnızca dışarı bağlanır ve her eylem denetim kaydına düşer.', 'ServerHelm lets you monitor home and small-team servers from your phone and manage them with permission-based sharing. An agent on the server sends data to a cloud backend, and access is granted per service through owner, admin, operator, and viewer roles. Users never get a shell, the agent only makes outbound connections, and every action lands in an audit log.'],
    status: ['Planlama: dokümantasyon ve mobil arayüz tasarımı tamam, geliştirme başlıyor.', 'Planning: documentation and the mobile UI design are done; development is starting.'],
    repo: 'https://github.com/Mustafayildiiz/ServerHelm',
  },
]

export const projectPath = (project: Project) => `projeler/${project.slug}`

export const social = [
  { name: 'GitHub', icon: 'github', url: 'https://github.com/Mustafayildiiz', handle: 'Mustafayildiiz' },
  { name: 'LinkedIn', icon: 'linkedin', url: 'https://www.linkedin.com/in/mustafayiildiz/', handle: 'mustafayiildiz' },
  { name: 'Kaggle', icon: 'kaggle', url: 'https://www.kaggle.com/mustafayiildiz', handle: 'mustafayiildiz' },
] as const

export type Social = (typeof social)[number]
export const contactEmail = 'mustafa935yildiz@gmail.com'

export const slashCommands = [
  { id: 'projects', names: ['/projeler', '/projects'], desc: ['Geliştirdiği tüm projeler', 'Everything Mustafa has built'] },
  { id: 'experience', names: ['/deneyim', '/experience'], desc: ['Staj, yarışmalar ve eğitim', 'Internship, competitions, and education'] },
  { id: 'stack', names: ['/stack', '/stack'], desc: ['Diller, frameworkler ve araçlar', 'Languages, frameworks, and tools'] },
  { id: 'about', names: ['/hakkinda', '/about'], desc: ['Mustafa’yı daha yakından tanı', 'Get to know Mustafa'] },
  { id: 'contact', names: ['/iletisim', '/contact'], desc: ['İletişim ve profil bağlantıları', 'Contact and profile links'] },
  { id: 'notes', names: ['/yorumlar', '/comments'], desc: ['Ziyaretçilerin bıraktığı yorumlar', 'What visitors have written'] },
  { id: 'guestbook', names: ['/yorum-birak', '/guestbook'], desc: ['Sohbet içinde ziyaretçi notu bırak', 'Leave a guestbook note in chat'] },
  { id: 'mail', names: ['/mail', '/mail'], desc: ['Adım adım e-posta hazırla', 'Draft an email step by step'] },
  { id: 'clear', names: ['/temizle', '/clear'], desc: ['Yeni bir sohbet başlat', 'Start a new conversation'] },
] as const

export type SlashCommand = (typeof slashCommands)[number]

export const noteMoods = [
  { label: ['Tasarım', 'Design'], starter: ['Tasarımda dikkatimi çeken şey…', 'What caught my eye in the design was…'] },
  { label: ['Kod', 'Code'], starter: ['Kodla ilgili merak ettiğim şey…', 'Something I wondered about the code…'] },
  { label: ['Selam', 'Hello'], starter: ['Merhaba Mustafa! ', 'Hi Mustafa! '] },
] as const

export const suggestions = [
  { icon: 'code', label: ['Neler geliştiriyor?', 'What does he build?'] },
  { icon: 'grid', label: ['Projeleri neler?', 'What are his projects?'] },
  { icon: 'briefcase', label: ['Deneyim özeti', 'Experience summary'] },
  { icon: 'layers', label: ['Teknoloji yığını', 'Technology stack'] },
  { icon: 'spark', label: ['Neden birlikte çalışmalıyız?', 'Why work together?'] },
] as const

/** Someone Mustafa worked with. Only links they share themselves; leave a field out if there is none. */
export type Teammate = { name: string; github?: string; linkedin?: string; website?: string }
/** `alt` is also the caption in the viewer. `focus` is a CSS object-position for the cropped preview. */
export type JobPhoto = { src: string; width: number; height: number; alt: Pair; label?: Pair; focus?: string }
export type Job = {
  kind: 'work' | 'competition' | 'community' | 'education'
  icon: string
  company: string
  current: boolean
  role: Pair
  period: Pair
  /** A placing, shown as a badge. */
  award?: Pair
  summary: Pair
  highlights?: readonly Pair[]
  stack: readonly string[]
  team?: readonly Teammate[]
  photos?: readonly JobPhoto[]
  /** Normalized words that make the chat assistant pick this entry. */
  keys?: readonly string[]
}

const emre: Teammate = { name: 'Emre Tiryaki', github: 'https://github.com/emre-tiryaki', linkedin: 'https://www.linkedin.com/in/emre-tiryaki-7448b6290/', website: 'https://emre-tiryaki.github.io/' }
const sinan: Teammate = { name: 'Mehmet Sinan Sönmez', github: 'https://github.com/10sinan', linkedin: 'https://www.linkedin.com/in/msinansonmez/' }
const selim: Teammate = { name: 'Selim Demirci', github: 'https://github.com/selimdmrc0', linkedin: 'https://www.linkedin.com/in/selimdemirci/' }

const competitionKeys = ['yarisma', 'takim arkadas', 'ekip arkadas', 'competition', 'competitions', 'contest', 'teammate', 'teammates']

/** Newest first within each kind. */
export const jobs: readonly Job[] = [
  {
    kind: 'work', icon: 'briefcase', company: 'KPMG Türkiye', current: false,
    role: ['Quality Assurance Trainee (stajyer), IT Applications', 'Quality Assurance Trainee (intern), IT Applications'],
    period: ['Tem 2026 – Ağu 2026', 'Jul 2026 – Aug 2026'],
    summary: ['40 günlük stajımı İstanbul’da, hibrit çalışarak IT Applications ekibinde yaptım.', 'A 40-day hybrid internship in Istanbul with the IT Applications team.'],
    highlights: [
      ['Mikroservis mimarisindeki KPMG Clara’da kritik smoke testleri çalıştırıp servislerin kararlılığını doğruladım.', 'Ran critical smoke tests on KPMG Clara, a microservice platform, to verify that its services were stable.'],
      ['Service Desk’ten gelen teknik taleplerin takibinde ve çözümünde görev aldım.', 'Helped track and resolve technical requests coming in through Service Desk.'],
      ['Teknik ve mimari dokümanlardan servislerin birbiriyle nasıl çalıştığını inceledim; yurt içi ve yurt dışı ekiplerle yürüyen koordinasyona katıldım.', 'Studied how the services work together from technical and architecture documents, and joined the coordination with teams in Türkiye and abroad.'],
    ],
    stack: ['Kalite güvence', 'Smoke test', 'Service Desk', 'KPMG Clara', 'Azure'],
    photos: [
      { src: '/experience/kpmg-selfie.webp', width: 800, height: 595, alt: ['İstanbul’da staj günlerinden', 'During the internship in Istanbul'], focus: '50% 70%' },
      { src: '/experience/kpmg-lanyard.webp', width: 1600, height: 1200, alt: ['KPMG yaka ipi', 'KPMG lanyard'] },
      { src: '/experience/kpmg-robot.webp', width: 480, height: 640, alt: ['Ofisteki KPMG robotu', 'The KPMG robot at the office'], focus: '50% 58%' },
    ],
    keys: ['kpmg'],
  },
  {
    kind: 'competition', icon: 'trophy', company: 'İNÜFEST', current: false,
    role: ['OKUR projesi, yazılım kategorisi', 'OKUR project, software category'],
    period: ['May 2026', 'May 2026'],
    award: ['Üçüncülük', '3rd place'],
    summary: ['Sınav kâğıdı okuma yükünü azaltmak için takımca OKUR’u geliştirdik: optik formları, QR kodları ve el yazısı klasik cevapları okuyup notlandıran bir sınav değerlendirme sistemi. Stantta canlı gösterdik ve yazılım kategorisinde üçüncü olduk.', 'To take the load off exam marking, our team built OKUR: a grading system that reads optical forms, QR codes, and handwritten answers. We demoed it live at our stand and placed third in the software category.'],
    stack: ['YOLOv11', 'TrOCR', 'Bilgisayarlı görü'],
    team: [emre, sinan, selim],
    photos: [
      { src: '/experience/inufest-odul.webp', width: 1200, height: 675, alt: ['İNÜFEST üçüncülük ödülünü alırken', 'Receiving the third-place award at İNÜFEST'] },
      { src: '/experience/inufest-stant.webp', width: 1600, height: 1200, alt: ['OKUR standında takımca', 'The team at the OKUR stand'] },
      { src: '/experience/inufest-salon.webp', width: 800, height: 600, alt: ['İNÜFEST proje alanı', 'The İNÜFEST project hall'] },
    ],
    keys: ['inufest', 'inu fest', 'okur projesi', 'okur project', 'ucuncu', 'ucunculuk', 'derece', 'odul', 'odulu', 'odulleri', 'award', 'awards', 'prize', ...competitionKeys],
  },
  {
    kind: 'competition', icon: 'activity', company: 'TUA Astro Hackathon', current: false,
    role: ['Yarışmacı, Avicenna takımı', 'Participant, Team Avicenna'],
    period: ['Mar 2026', 'Mar 2026'],
    summary: ['İnönü Üniversitesi’ndeki 48 saatlik hackathonda, uzaydan gelen ve yoğun radyasyon gürültüsü içeren ham verileri ayıklayıp işleyen bir veri hattı üzerinde çalıştık.', 'In this 48-hour hackathon at İnönü University, we worked on a pipeline that cleans and processes raw data from space, full of radiation noise.'],
    stack: ['Python', 'Veri işleme', 'Sinyal işleme'],
    team: [emre, sinan, selim],
    photos: [
      { src: '/experience/tua-takim.webp', width: 800, height: 600, alt: ['TUA Astro Hackathon’da takımca', 'The team at TUA Astro Hackathon'] },
      { src: '/experience/tua-sertifika.webp', width: 1600, height: 1131, alt: ['TUA Astro Hackathon katılım sertifikası, 30 Mart 2026', 'TUA Astro Hackathon certificate of participation, 30 March 2026'], label: ['Sertifika', 'Certificate'] },
      { src: '/experience/tua-salon.webp', width: 1600, height: 1200, alt: ['Etkinlik salonunda takımca', 'The team in the auditorium'] },
    ],
    keys: ['tua', 'astro', 'hackathon', 'hackaton', 'hekaton', 'avicenna', 'sertifika', 'certificate', 'certificates', ...competitionKeys],
  },
  {
    kind: 'community', icon: 'user', company: 'Okçuluk topluluğu', current: true,
    role: ['Yönetim üyesi', 'Board member'],
    period: ['Devam ediyor', 'Ongoing'],
    summary: ['Topluluğun yönetiminde yer alıyorum, fırsat buldukça yarışmalara da katılıyorum.', 'I sit on the club’s board and compete when I get the chance.'],
    stack: ['Organizasyon', 'Ekip çalışması'],
  },
  {
    kind: 'education', icon: 'file', company: 'İnönü Üniversitesi', current: true,
    role: ['Yazılım Mühendisliği, lisans', 'B.Sc. Software Engineering'],
    period: ['Eyl 2023 – Haz 2027 · 4. sınıf', 'Sep 2023 – Jun 2027 · 4th year'],
    summary: ['Son sınıftayım; derslerde en çok makine öğrenmesi ve bilgisayarlı görüye ağırlık verdim.', 'Final year; in my coursework I leaned most into machine learning and computer vision.'],
    stack: ['Makine öğrenmesi', 'Bilgisayarlı görü', 'DevOps'],
  },
]

export const bio = [
  ['İnönü Üniversitesi’nde Yazılım Mühendisliği son sınıftayım. Çoğunlukla backend ve mobil tarafta çalışıyorum; son zamanlarda kafamı en çok yoran şey, yapay zekâyı bir ürünün içinde gerçekten işe yarar hale getirmek.', 'I’m a final-year Software Engineering student at İnönü University. I mostly work on backend and mobile, and lately what keeps me busy is making AI actually useful inside a product.'],
  ['Fiş okuyan bir harcama uygulaması, pistte yabancı cisim arayan bir görüntü işleme sistemi, web sitelerinin erişilebilirliğini denetleyen bir araç… Projelerim birbirinden farklı ama hepsi elle tutulur bir sorundan çıktı. Ben de en çok böyle işlerden keyif alıyorum.', 'A receipt-reading expense app, a vision system that spots debris on runways, a tool that audits website accessibility… My projects are all different, but each started from a concrete problem. That’s the kind of work I enjoy most.'],
] as const

/** `note` says where it was used. `projects` are slugs from the list above; `links` point to other pages here or to public repos. */
export type Skill = { name: string; note: Pair; projects?: readonly string[]; links?: readonly ({ label: string; url: string } | { label: string; page: string })[] }
export type SkillGroup = { label: Pair; icon: string; summary: Pair; skills: readonly Skill[]; items: readonly string[] }
const skillGroup = (icon: string, label: Pair, summary: Pair, skills: readonly Skill[]): SkillGroup => ({ icon, label, summary, skills, items: skills.map(skill => skill.name) })
const takvimApp = { label: 'TakvimApp', url: 'https://github.com/Mustafayildiiz/calender_planner' }

export const techStack: readonly SkillGroup[] = [
  skillGroup('database', ['Backend', 'Backend'], ['Uygulamaların API, veri ve yetki tarafı.', 'The API, data, and access side of my apps.'], [
    { name: 'Go', note: ['Fissio’nun backend’i Go ile yazıldı.', 'Fissio’s backend is written in Go.'], projects: ['fissio'] },
    { name: 'Gin', note: ['Fissio API’sinin web çatısı.', 'The web framework behind Fissio’s API.'], projects: ['fissio'] },
    { name: 'Java', note: ['Takvim uygulamam TakvimApp ve ekip projemiz İNÜ-SKOP’un backend’i.', 'My calendar app TakvimApp, and the backend of our team project İNÜ-SKOP.'], projects: ['inu-skop'], links: [takvimApp] },
    { name: 'Spring Boot', note: ['Java projelerimin çatısı: TakvimApp ve İNÜ-SKOP.', 'The framework of my Java projects: TakvimApp and İNÜ-SKOP.'], projects: ['inu-skop'], links: [takvimApp] },
    { name: 'Spring Security', note: ['Aynı iki projede giriş ve yetkilendirme.', 'Sign-in and authorization in the same two projects.'], projects: ['inu-skop'], links: [takvimApp] },
    { name: 'FastAPI', note: ['Fissio’nun OCR servisi, Sezgen’in paneli ve Yankı’nın REST API’si.', 'Fissio’s OCR service, Sezgen’s dashboard, and Yankı’s REST API.'], projects: ['fissio', 'sezgen', 'yanki'] },
    { name: 'PostgreSQL', note: ['Fissio ve İNÜ-SKOP’un veritabanı.', 'The database of Fissio and İNÜ-SKOP.'], projects: ['fissio', 'inu-skop'] },
    { name: 'SQLite', note: ['Yankı denetim kayıtlarını burada tutuyor.', 'Where Yankı keeps its audit records.'], projects: ['yanki'] },
  ]),
  skillGroup('spark', ['Yapay zekâ', 'AI'], ['Modeli eğitmek kadar, onu çalışan bir ürüne yerleştirmek.', 'Training models, and just as much, fitting them into a working product.'], [
    { name: 'Python', note: ['Yapay zekâ projelerimin ana dili.', 'The main language of my AI projects.'], projects: ['sezgen', 'yanki', 'fissio'] },
    { name: 'PyTorch', note: ['Sezgen’in tespit modelleri ve Yankı’nın görsel-dil modelleri bunun üzerinde çalışıyor.', 'Sezgen’s detection models and Yankı’s vision-language models run on it.'], projects: ['sezgen', 'yanki'] },
    { name: 'YOLO', note: ['Sezgen’de pistte yabancı cisim tespiti (YOLO26), OKUR’da sınav kâğıdı okuma (YOLOv11).', 'Runway debris detection in Sezgen (YOLO26), exam paper reading in OKUR (YOLOv11).'], projects: ['sezgen'], links: [{ label: 'İNÜFEST', page: 'deneyim' }] },
    { name: 'OpenCV', note: ['Sezgen ve Fissio’da görüntü işleme.', 'Image processing in Sezgen and Fissio.'], projects: ['sezgen', 'fissio'] },
    { name: 'PaddleOCR', note: ['Fissio’da fişin üzerindeki yazıyı okuyan motor.', 'The engine that reads the text on receipts in Fissio.'], projects: ['fissio'] },
    { name: 'Hugging Face', note: ['Yankı’da BLIP, CLIP ve E5 modelleriyle alt metinlerin görsele uyup uymadığını ölçmek için.', 'In Yankı, to check with BLIP, CLIP, and E5 whether alt text really matches its image.'], projects: ['yanki'] },
    { name: 'ONNX', note: ['Sezgen modellerini PyTorch’tan bağımsız çalıştırmak için.', 'To run Sezgen’s models independently of PyTorch.'], projects: ['sezgen'] },
    { name: 'TensorFlow', note: ['Keras ile derin öğrenme çalışmalarım: görüntü sınıflandırma, duygu analizi ve Türkçe metin üretimi.', 'My deep learning exercises with Keras: image classification, sentiment analysis, and Turkish text generation.'], links: [{ label: 'CNN', url: 'https://github.com/Mustafayildiiz/YMG3' }, { label: 'RNN', url: 'https://github.com/Mustafayildiiz/RNN-duygu-analizi' }, { label: 'LSTM', url: 'https://github.com/Mustafayildiiz/LSTM-Turkish-Text-Generator' }] },
  ]),
  skillGroup('layers', ['Mobil & Arayüz', 'Mobile & UI'], ['Kullanıcının gördüğü ve dokunduğu taraf.', 'The side people see and touch.'], [
    { name: 'Flutter', note: ['Fissio’nun mobil uygulaması ve İNÜ-SKOP’un web arayüzü.', 'Fissio’s mobile app and İNÜ-SKOP’s web interface.'], projects: ['fissio', 'inu-skop'] },
    { name: 'Dart', note: ['Flutter projelerimin dili.', 'The language of my Flutter projects.'], projects: ['fissio', 'inu-skop'] },
    { name: 'Riverpod', note: ['İNÜ-SKOP istemcisinde durum yönetimi.', 'State management in the İNÜ-SKOP client.'], projects: ['inu-skop'] },
    { name: 'Streamlit', note: ['Yankı’nın denetim arayüzü.', 'Yankı’s auditing interface.'], projects: ['yanki'] },
    { name: 'Figma', note: ['Sezgen, NotchGlow ve bu sitenin arayüz tasarımı.', 'The interface design of Sezgen, NotchGlow, and this site.'], projects: ['sezgen', 'notchglow'] },
  ]),
  skillGroup('notch', ['Masaüstü', 'Desktop'], ['Windows 11’in kendi katmanlarıyla çalışan, hafif uygulama.', 'A lightweight app built on Windows 11’s own layers.'], [
    { name: 'Rust', note: ['NotchGlow’u sıfırdan Rust ile yazıyorum.', 'I’m writing NotchGlow from scratch in Rust.'], projects: ['notchglow'] },
    { name: 'Direct2D', note: ['NotchGlow’un çizimleri.', 'NotchGlow’s drawing.'], projects: ['notchglow'] },
    { name: 'DirectComposition', note: ['NotchGlow’un katmanlarını ve animasyonlarını ekrana getiriyor.', 'Puts NotchGlow’s layers and animations on screen.'], projects: ['notchglow'] },
    { name: 'Win32 / WinRT', note: ['Medya, pencere ve sistem olayları için Windows ile konuştuğu yer.', 'How it talks to Windows about media, windows, and system events.'], projects: ['notchglow'] },
  ]),
  skillGroup('terminal', ['Test & Altyapı', 'Testing & Infra'], ['Projeyi kendi bilgisayarım dışında da çalışır hâlde tutmak için.', 'To keep projects running somewhere other than my own computer.'], [
    { name: 'Docker', note: ['Servisleri her ortamda aynı şekilde çalıştırmak için.', 'To run services the same way everywhere.'], projects: ['fissio', 'sezgen', 'yanki', 'inu-skop'] },
    { name: 'GitHub Actions', note: ['Projelerimin otomatik test ve derleme hattı.', 'The automated test and build pipeline of my projects.'], projects: ['fissio', 'sezgen', 'yanki', 'inu-skop'] },
    { name: 'Playwright', note: ['Yankı sayfaları gerçek bir tarayıcıda bununla açıyor ve klavyeyle geziyor.', 'Yankı uses it to open pages in a real browser and move through them by keyboard.'], projects: ['yanki'] },
    { name: 'axe-core', note: ['Yankı’nın WCAG 2.2 kural denetimi.', 'Yankı’s WCAG 2.2 rule checks.'], projects: ['yanki'] },
    { name: 'pytest', note: ['Yankı’nın ve Fissio’nun Python tarafının testleri.', 'Tests for Yankı and the Python side of Fissio.'], projects: ['yanki', 'fissio'] },
    { name: 'Git', note: ['Bütün projelerimde sürüm kontrolü.', 'Version control in all my projects.'] },
  ]),
]

/** Texts the chat assistant uses for answers that are not a page of their own. Third person, facts from this file only. */
export const assistant = {
  greeting: {
    hello: ['Merhaba! Ben Mustafa’nın portfolyo asistanıyım. Projeleri, deneyimi, kullandığı teknolojiler, eğitimi ya da ona nasıl ulaşacağın hakkında sorabilirsin.', 'Hi! I’m Mustafa’s portfolio assistant. Ask about his projects, experience, the technologies he uses, his education, or how to reach him.'],
    help: ['Mustafa’nın portfolyo asistanıyım. Yapay zekâ kullanmıyorum; yalnızca bu sitedeki bilgilerle cevap veriyorum. Örneğin şunları sorabilirsin:', 'I’m Mustafa’s portfolio assistant. I don’t use AI; I only answer from what’s on this site. For example, you can ask:'],
    thanks: ['Rica ederim! Başka merak ettiğin bir şey olursa buradayım.', 'You’re welcome! I’m here if anything else comes up.'],
    bye: ['Görüşmek üzere! İstersen ayrılmadan küçük bir not bırakabilirsin.', 'See you! If you like, leave a quick note before you go.'],
  },
  examples: [
    ['Projeleri neler?', 'What are his projects?'],
    ['Python ile ne yaptı?', 'What has he built with Python?'],
    ['Nerede okuyor?', 'Where does he study?'],
    ['Güçlü yönleri neler?', 'What are his strengths?'],
  ],
  strengths: [
    ['Uçtan uca ürün çıkarıyor: mobil (Flutter), backend (Go, Java ve Spring Boot), yapay zekâ (PyTorch, YOLO) ve masaüstü (Rust) projeleri var.', 'He ships end to end: mobile (Flutter), backend (Go, Java and Spring Boot), AI (PyTorch, YOLO), and desktop (Rust) projects.'],
    ['Ekiple iş çıkarıyor: aynı takımla İNÜFEST’te yazılım kategorisinde üçüncü oldu ve TUA Astro Hackathon’da 48 saat çalıştı; bir okçuluk topluluğunun da yönetiminde.', 'He delivers in a team: with the same team he placed third in İNÜFEST’s software category and worked through the 48-hour TUA Astro Hackathon. He also sits on an archery club’s board.'],
    ['Kurumsal ortamı tanıyor: KPMG Türkiye’nin IT Applications ekibinde kalite güvence stajı yaptı.', 'He knows a corporate setting: he interned in quality assurance with KPMG Türkiye’s IT Applications team.'],
    ['Somut sorunlardan yola çıkıyor: fiş okuma, pistte yabancı cisim tespiti ve web erişilebilirliği gibi gerçek problemler için ürün geliştiriyor.', 'He starts from concrete problems: receipt scanning, runway debris detection, and web accessibility.'],
  ],
  hobbies: ['Kod dışında okçulukla uğraşıyor: bir okçuluk topluluğunun yönetiminde yer alıyor ve fırsat buldukça yarışmalara katılıyor.', 'Outside of code he does archery: he sits on an archery club’s board and competes when he gets the chance.'],
  location: ['Mustafa Türkiye’de; İnönü Üniversitesi’nde Yazılım Mühendisliği okuyor.', 'Mustafa is based in Türkiye, studying Software Engineering at İnönü University.'],
  availability: ['Sitede güncel bir iş arama durumu paylaşılmıyor. İş, staj ya da serbest çalışma için bir fikrin varsa en hızlı yol ona doğrudan yazmak.', 'The site doesn’t share a current job-search status. If you have a job, internship, or freelance idea, the quickest way is to write to him directly.'],
  notShared: ['Bu bilgi sitede paylaşılmıyor. Merak ediyorsan Mustafa’ya doğrudan sorabilirsin.', 'That isn’t shared on the site. If you’re curious, you can ask Mustafa directly.'],
  categories: {
    ai: ['Yapay zekâ', 'AI'],
    vision: ['Görüntü işleme', 'Computer vision'],
    mobile: ['Mobil', 'Mobile'],
  },
  /** Prompts offered under “did you mean”, per topic. */
  topics: {
    projects: ['Projeleri neler?', 'What are his projects?'],
    experience: ['Deneyim özeti', 'Experience summary'],
    education: ['Nerede okuyor?', 'Where does he study?'],
    strengths: ['Güçlü yönleri neler?', 'What are his strengths?'],
    availability: ['İş arıyor mu?', 'Is he open to work?'],
    about_stack: ['Teknoloji yığını', 'Technology stack'],
    hobbies: ['Hobileri neler?', 'What are his hobbies?'],
    location: ['Nerede yaşıyor?', 'Where is he based?'],
    notes: ['Ziyaretçi yorumları', 'Visitor comments'],
    guestbook: ['Yorum bırak', 'Leave a note'],
    mail: ['Mail gönder', 'Send an email'],
    contact_social: ['İletişim bilgileri', 'Contact details'],
  },
} as const
