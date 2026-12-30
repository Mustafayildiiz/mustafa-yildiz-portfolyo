export type Language = 'tr' | 'en'
export type Pair = readonly [string, string]
export const text = (language: Language, pair: Pair) => pair[language === 'tr' ? 0 : 1]

export const pages = [
  { id: 'sohbet', icon: 'chat', label: ['Yeni sohbet', 'New chat'] },
  { id: 'projeler', icon: 'grid', label: ['Projeler', 'Projects'], intro: ['Yaptıklarım ve üzerinde çalıştıklarım.', 'What I’ve built and what I’m working on.'] },
  { id: 'deneyim', icon: 'briefcase', label: ['Deneyim', 'Experience'], intro: ['Staj, yarışmalar, topluluk ve okul.', 'Internship, competitions, community, and school.'] },
  { id: 'hakkinda', icon: 'user', label: ['Hakkında', 'About'], intro: ['Kısaca ben.', 'Me, in short.'] },
  { id: 'yorumlar', icon: 'note', label: ['Yorum Bırak', 'Guestbook'], intro: ['Buraya kadar geldiysen, küçük bir iz bırakabilirsin.', 'If you’ve made it this far, feel free to leave a little note.'] },
  { id: 'iletisim', icon: 'mail', label: ['İletişim', 'Contact'], intro: ['Bir fikir, bir soru ya da sadece merhaba demek için.', 'For an idea, a question, or just to say hello.'] },
] as const

/** Someone Mustafa worked with. Only links they share themselves; leave a field out if there is none. */
export type Teammate = { name: string; github?: string; linkedin?: string; website?: string }
/** `alt` is also the caption in the viewer. `focus` is a CSS object-position for the cropped preview. */
/**
 * `src` is the dark or only version and `light` replaces it in the light theme. `bright` marks a light screen
 * that has no dark version, so the dark theme dims it. `darkLabel` is a label for the dark version only.
 */
export type Photo = { src: string; light?: string; bright?: boolean; width: number; height: number; alt: Pair; label?: Pair; darkLabel?: Pair; focus?: string }

const emre: Teammate = { name: 'Emre Tiryaki', github: 'https://github.com/emre-tiryaki', linkedin: 'https://www.linkedin.com/in/emre-tiryaki-7448b6290/', website: 'https://emre-tiryaki.github.io/' }
const sinan: Teammate = { name: 'Mehmet Sinan Sönmez', github: 'https://github.com/10sinan', linkedin: 'https://www.linkedin.com/in/msinansonmez/' }
const selim: Teammate = { name: 'Selim Demirci', github: 'https://github.com/selimdmrc0', linkedin: 'https://www.linkedin.com/in/selimdemirci/' }

/** In the order they are listed on the site. */
export const projectStates = [
  { id: 'active', label: ['Aktif', 'Active'], group: ['Aktif Projeler', 'Active projects'] },
  { id: 'planned', label: ['Planlanan', 'Planned'], group: ['Planlanan', 'Planned'] },
  { id: 'archived', label: ['Arşiv', 'Archive'], group: ['Arşiv', 'Archive'] },
] as const
export type ProjectState = (typeof projectStates)[number]['id']
export const stateLabel = (state: ProjectState) => projectStates.find(item => item.id === state)!.label

/**
 * One box of a workflow diagram. A step with `no` is a decision: the main line continues when the answer is yes,
 * and `no` leaves it. `no.to` is the number of the step it joins again. `parallel` lists things that run side by side.
 */
export type FlowStep = { who?: Pair; title: Pair; note?: Pair; parallel?: readonly Pair[]; no?: { then: Pair; to?: number } }

/** A box of the system diagram. `at` is [column, row] on a wide screen; phones swap the two. Keep to three rows. */
export type SystemNode = { id: string; label: Pair; at: readonly [number, number]; shape?: 'db' | 'outside' }
/** `turn: 'early'` bends the arrow right after it leaves the box instead of just before it arrives. */
export type SystemEdge = { from: string; to: string; label?: Pair; both?: boolean; dashed?: boolean; turn?: 'early' }

export type Project = {
  name: string
  slug: string
  aliases?: readonly string[]
  /** Multi-word phrases that make the chat assistant pick this project. */
  keys?: readonly string[]
  icon: string
  state: ProjectState
  kind: Pair
  stack: readonly string[]
  caption: Pair
  overview: Pair
  status: Pair
  repo?: string
  /** Where the released builds are downloaded from; only for projects that have releases. */
  releases?: string
  /** A LinkedIn post about the project. */
  post?: string
  /** The cover. `label` marks designs, as opposed to the running app. */
  image?: Photo
  /** How the app is used, in a few plain sentences. */
  how: Pair
  /** `note` says which part of the app the diagram covers. */
  flow: { note?: Pair; steps: readonly FlowStep[] }
  /** The parts of the app and what travels between them. */
  system: { note?: Pair; nodes: readonly SystemNode[]; edges: readonly SystemEdge[] }
  shots?: readonly Photo[]
  /** `about` tells in a few words what you can try. */
  demo?: { id: 'fissio' | 'yanki' | 'sezgen' | 'inu-skop' | 'notchglow' | 'bep-kopru' | 'muhurdar' | 'serverhelm'; about: Pair }
  team?: readonly Teammate[]
}

const biltagPost = 'https://www.linkedin.com/posts/mustafayiildiz_biaovltag-hackathon-yapayzeka-ugcPost-7541044024824983553-oMkc/'
const design: Pair = ['Tasarım', 'Design']
const darkPreview: Pair = ['Koyu tema önizlemesi', 'Dark theme preview']

export const projects: readonly Project[] = [
  {
    name: 'Fissio', slug: 'fissio', icon: 'receipt', state: 'active',
    kind: ['Mobil kişisel finans', 'Mobile personal finance'],
    stack: ['Go', 'Flutter', 'FastAPI', 'PaddleOCR', 'PostgreSQL'],
    caption: ['Fiş fotoğrafından ve e-faturadan harcamaları otomatik çıkaran mobil uygulama.', 'A mobile app that pulls spending out of receipt photos and e-invoices.'],
    overview: ['Fissio, çekilen fiş fotoğrafını OCR ile okuyup mağaza, tarih, toplam ve ürün kalemlerini otomatik çıkarır; harcamaları kategorilere ayırıp raporlar. E-posta ve PDF olarak gelen dijital fişleri de içe alır. Çevrimdışı çalışır ve gizliliği önceler: eşitleme kapalıyken fotoğraf cihazdan hiç çıkmaz. Go ve Gin ile yazılan backend, FastAPI üzerinde çalışan OCR servisi ve Flutter istemcisinden oluşan bir monorepo.', 'Fissio reads a receipt photo with OCR and extracts the store, date, total, and line items, then categorizes and reports spending. It also imports digital receipts that arrive by email or as PDFs. It works offline and puts privacy first: with sync turned off, photos never leave the device. It is a monorepo with a Go/Gin backend, an OCR service on FastAPI, and a Flutter client.'],
    status: ['v1.0.0 yayımlandı: Android APK’sı GitHub’da. Özel OCR modeli üzerinde çalışılıyor.', 'v1.0.0 is out, with an Android APK on GitHub. Work continues on a custom OCR model.'],
    repo: 'https://github.com/Mustafayildiiz/Fissio',
    releases: 'https://github.com/Mustafayildiiz/Fissio/releases',
    image: { src: '/projects/fissio.png', light: '/projects/fissio-acik.webp', width: 1280, height: 640, alt: ['Fissio tanıtım görseli', 'Fissio banner'] },
    demo: { id: 'fissio', about: ['Bir fişi okut, bütçene işle', 'Scan a receipt into your budget'] },
    how: ['Fişin fotoğrafını çekersin ya da galeriden seçersin. Fissio mağazayı, tarihi, toplamı ve ürünleri okuyup kategorilere ayırır; kalemler toplamı tutmuyorsa kontrol etmeni ister. Kaydettiğin fiş bütçene ve aylık özetine işlenir. E-posta ile gelen faturaları da kendi adresine yönlendirip aynı yerde toplayabilirsin.', 'You take a photo of a receipt or pick one from the gallery. Fissio reads the store, date, total, and items, sorts them into categories, and asks you to check when the items don’t add up to the total. The saved receipt goes into your budget and monthly summary. You can also forward emailed invoices to your own address and keep them in the same place.'],
    system: {
      nodes: [
        { id: 'mail', label: ['Gmail / Outlook', 'Gmail / Outlook'], at: [0, 0], shape: 'outside' },
        { id: 'app', label: ['Flutter uygulaması', 'Flutter app'], at: [0, 1] },
        { id: 'device', label: ['Cihaz içi OCR · ML Kit', 'On-device OCR · ML Kit'], at: [0, 2] },
        { id: 'worker', label: ['Cloudflare Email Worker', 'Cloudflare Email Worker'], at: [1, 0] },
        { id: 'expense', label: ['Harcama servisi · Go', 'Expense service · Go'], at: [2, 1] },
        { id: 'auth', label: ['Kimlik servisi · Go', 'Auth service · Go'], at: [2, 2] },
        { id: 'ocr', label: ['OCR · PaddleOCR', 'OCR · PaddleOCR'], at: [3, 0] },
        { id: 'db', label: ['PostgreSQL', 'PostgreSQL'], at: [3, 2], shape: 'db' },
      ],
      edges: [
        { from: 'mail', to: 'worker', label: ['yönlendirme', 'forwarding'] },
        { from: 'worker', to: 'expense', label: ['HTTPS', 'HTTPS'] },
        { from: 'app', to: 'device', label: ['çevrimdışı', 'offline'] },
        { from: 'app', to: 'expense', label: ['görsel veya metin', 'image or text'] },
        { from: 'app', to: 'auth', label: ['JWT', 'JWT'], turn: 'early' },
        { from: 'auth', to: 'expense', label: ['iç API', 'internal API'], both: true },
        { from: 'expense', to: 'ocr', label: ['iç ağ', 'private network'] },
        { from: 'expense', to: 'db' },
        { from: 'auth', to: 'db' },
      ],
    },
    flow: {
      steps: [
        { title: ['Fiş eklenir', 'A receipt is added'], who: ['Telefon', 'Phone'], note: ['Kamera, galeri, PDF ya da yönlendirilen e-posta', 'Camera, gallery, PDF, or a forwarded email'] },
        { title: ['Eşitleme ve bağlantı açık mı?', 'Are sync and the connection on?'], no: { then: ['Yazıyı cihazdaki ML Kit okur, fotoğraf telefonda kalır', 'ML Kit reads the text on the device and the photo stays on the phone'], to: 4 } },
        { title: ['PaddleOCR yazıyı okur', 'PaddleOCR reads the text'], who: ['Sunucu', 'Server'], note: ['Görüntü saklanmaz', 'The image is not kept'] },
        { title: ['Mağaza, tarih, toplam ve kalemler ayrılır', 'Store, date, total, and items are extracted'], note: ['Her kalem bir kategoriye atanır', 'Each item gets a category'] },
        { title: ['Kalemler toplamı tutuyor mu?', 'Do the items add up to the total?'], no: { then: ['Uygulama uyarır, tutarları sen düzeltirsin', 'The app warns you and you correct the amounts'], to: 6 } },
        { title: ['Fiş kaydedilir', 'The receipt is saved'], who: ['Sen', 'You'] },
        { title: ['Bütçe ve özet güncellenir', 'Budget and summary update'], note: ['Limitin %80’inde uyarı, aşınca bildirim gelir', 'You get a warning at 80% of a limit and a notification when you pass it'] },
      ],
    },
    shots: [
      { src: '/projects/fissio/tarama-koyu.webp', light: '/projects/fissio/tarama.webp', width: 540, height: 1220, alt: ['Tarama sonucu: okunan kalemler ve toplam uyarısı', 'Scan result: the items it read and the total warning'] },
      { src: '/projects/fissio/fis-koyu.webp', light: '/projects/fissio/fis.webp', width: 540, height: 1220, alt: ['Fiş detayı', 'Receipt details'] },
      { src: '/projects/fissio/ozet.webp', light: '/projects/fissio/ozet-acik.webp', width: 540, height: 1220, alt: ['Aylık özet', 'Monthly summary'] },
      { src: '/projects/fissio/butce-koyu.webp', light: '/projects/fissio/butce.webp', width: 540, height: 1220, alt: ['Kategori bütçeleri', 'Category budgets'] },
      { src: '/projects/fissio/sabit-koyu.webp', light: '/projects/fissio/sabit.webp', width: 540, height: 1220, alt: ['Sabit giderler ve yaklaşan ödemeler', 'Fixed costs and upcoming payments'] },
    ],
  },
  {
    name: 'Yankı', slug: 'yanki', icon: 'access', state: 'active',
    kind: ['Erişilebilirlik denetimi', 'Accessibility auditing'],
    stack: ['Python', 'Playwright', 'axe-core', 'PyTorch', 'Streamlit'],
    caption: ['Web sayfalarını WCAG 2.2 kuralları, alt metin anlamı ve klavye gezinmesiyle denetleyip puanlayan yapay zekâ destekli araç.', 'An AI-assisted tool that audits and scores web pages for WCAG 2.2 rules, alt-text meaning, and keyboard navigation.'],
    overview: ['Yankı bir web sayfasını gerçek bir tarayıcıda açar ve üç alanda denetler: axe-core ile WCAG 2.2 kuralları, BLIP, E5 ve CLIP ile görsel alt metinlerinin anlamsal doğruluğu, ve Tab, Enter, Escape ile gerçek klavye gezinmesi. Kural tabanlı araçların kaçırdığı anlam ve davranış hatalarını yeni yanlış alarm üretmeden yakalamayı hedefler. Her bulgu kanıt, güven skoru ve WCAG ölçütü taşır; hepsi tek bir erişilebilirlik puanında toplanır. TÜBİTAK araştırma önerisine konu olan bir proje.', 'Yankı opens a web page in a real browser and audits it in three areas: WCAG 2.2 rules with axe-core, the semantic accuracy of image alt text with BLIP, E5, and CLIP, and real keyboard navigation with Tab, Enter, and Escape. It aims to catch meaning and behavior errors that rule-based tools miss, without adding new false alarms. Every finding carries evidence, a confidence score, and a WCAG criterion, and they roll up into a single accessibility score. The project is the subject of a TÜBİTAK research proposal.'],
    status: ['REST API, SQLite kayıtları ve Streamlit arayüzü çalışıyor; sırada toplu tarama var.', 'The REST API, SQLite storage, and Streamlit UI work; batch scanning is next.'],
    repo: 'https://github.com/Mustafayildiiz/Yanki',
    image: { src: '/projects/yanki/puan-koyu.webp', light: '/projects/yanki/puan.webp', width: 960, height: 740, alt: ['Tarama sonucu: genel puan ve üç alt puan', 'Scan result: the overall score and three sub-scores'], darkLabel: darkPreview },
    shots: [
      { src: '/projects/yanki/kanit-koyu.webp', light: '/projects/yanki/kanit.webp', width: 800, height: 760, alt: ['Alt metin göl diyor, görselde kırmızı bir araba var', 'The alt text says a lake, the image shows a red car'], darkLabel: darkPreview },
      { src: '/projects/yanki/bulgular-koyu.webp', light: '/projects/yanki/bulgular.webp', width: 800, height: 900, alt: ['Bulgu listesi ve filtreler', 'List of findings with filters'], darkLabel: darkPreview },
      { src: '/projects/yanki/rapor.webp', bright: true, width: 1040, height: 880, alt: ['HTML rapor', 'HTML report'] },
    ],
    demo: { id: 'yanki', about: ['Sayfadaki hataları düzelt, puanı yükselt', 'Fix a page and raise its score'] },
    how: ['Bir web adresi verirsin. Yankı sayfayı gerçek bir tarayıcıda açar, kurallara uyup uymadığına bakar, görsellerin alt metinlerini görselle karşılaştırır ve sayfada yalnızca klavyeyle gezmeyi dener. Sonunda bir puan, kanıtlı bir bulgu listesi ve indirilebilir bir rapor alırsın.', 'You give it a web address. Yankı opens the page in a real browser, checks it against the rules, compares each image with its alt text, and tries to get around using only the keyboard. You end up with a score, a list of findings with evidence, and a report to download.'],
    system: {
      nodes: [
        { id: 'cli', label: ['Komut satırı', 'Command line'], at: [0, 0] },
        { id: 'api', label: ['Streamlit · REST API', 'Streamlit · REST API'], at: [0, 1] },
        { id: 'db', label: ['SQLite', 'SQLite'], at: [0, 2], shape: 'db' },
        { id: 'page', label: ['Sayfa yükleme · Chromium', 'Page load · Chromium'], at: [1, 1] },
        { id: 'rule', label: ['Kurallar · axe-core', 'Rules · axe-core'], at: [2, 0] },
        { id: 'alt', label: ['Alt metin · BLIP, E5, CLIP', 'Alt text · BLIP, E5, CLIP'], at: [2, 1] },
        { id: 'key', label: ['Klavye testi', 'Keyboard test'], at: [2, 2] },
        { id: 'score', label: ['Puanlama', 'Scoring'], at: [3, 1] },
        { id: 'report', label: ['Rapor · JSON, HTML, PDF', 'Report · JSON, HTML, PDF'], at: [4, 1] },
      ],
      edges: [
        { from: 'cli', to: 'page' },
        { from: 'api', to: 'page', label: ['adres', 'address'] },
        { from: 'api', to: 'db', label: ['kayıtlar', 'records'] },
        { from: 'page', to: 'rule' },
        { from: 'page', to: 'alt', label: ['görseller', 'images'] },
        { from: 'page', to: 'key' },
        { from: 'rule', to: 'score' },
        { from: 'alt', to: 'score', label: ['bulgular', 'findings'] },
        { from: 'key', to: 'score' },
        { from: 'score', to: 'report' },
      ],
    },
    flow: {
      steps: [
        { title: ['Sayfa adresi verilir', 'A page address is given'], who: ['Sen', 'You'], note: ['Arayüzden, komut satırından ya da REST API ile', 'From the UI, the command line, or the REST API'] },
        { title: ['Sayfa gerçek tarayıcıda açılır', 'The page opens in a real browser'], who: ['Chromium', 'Chromium'] },
        { title: ['Üç denetim çalışır', 'Three audits run'], parallel: [['WCAG 2.2 kuralları · axe-core', 'WCAG 2.2 rules · axe-core'], ['Alt metin anlamı · BLIP, E5, CLIP', 'Alt-text meaning · BLIP, E5, CLIP'], ['Klavyeyle gezinme · Tab, Enter, Escape', 'Keyboard navigation · Tab, Enter, Escape']] },
        { title: ['Bulgunun güveni yeterli mi?', 'Is the finding confident enough?'], no: { then: ['“Elle incele” diye ayrılır, puana girmez', 'It is set aside as “review manually” and does not affect the score'], to: 7 } },
        { title: ['Bulgu kanıtıyla kaydedilir', 'The finding is saved with its evidence'], note: ['WCAG ölçütü, güven skoru ve ekran görüntüsü', 'WCAG criterion, confidence score, and screenshot'] },
        { title: ['Üç alt puan ve genel puan hesaplanır', 'Three sub-scores and an overall score are calculated'] },
        { title: ['Rapor hazırlanır', 'The report is prepared'], note: ['JSON, HTML ve PDF', 'JSON, HTML, and PDF'] },
      ],
    },
  },
  {
    name: 'Sezgen', slug: 'sezgen', icon: 'target', state: 'active',
    kind: ['Bilgisayarlı görü', 'Computer vision'],
    stack: ['Python', 'YOLO26', 'FastAPI', 'OpenCV', 'ONNX'],
    caption: ['Havalimanı pistlerindeki yabancı cisimleri (FOD) YOLO ile tespit eden izleme sistemi.', 'A monitoring system that detects foreign object debris (FOD) on airport runways with YOLO.'],
    overview: ['Sezgen; pist ve taksi yollarındaki cıvata, somun, metal parça, taş ve kablo gibi yabancı cisimleri video, görsel ya da canlı RTSP/USB kamera akışından YOLO26 ile tespit eden bir operatör izleme ve raporlama sistemi. Elle pist taramasına göre çok daha hızlıdır, her tespite risk seviyesi atar ve CSV ile PDF raporu üretir. Varsayılan model bağımsız ölçümde mAP50 0,688 ve recall 0,681 değerine ulaşıyor.', 'Sezgen is an operator monitoring and reporting system that uses YOLO26 to detect foreign objects such as bolts, nuts, metal fragments, stones, and cables on runways and taxiways from video, images, or live RTSP/USB camera streams. It is far faster than a manual runway sweep, assigns a risk level to each detection, and produces CSV and PDF reports. The default model reaches 0.688 mAP50 and 0.681 recall on an independent evaluation.'],
    status: ['Çalışan prototip: web paneli ve eğitilmiş modeller hazır.', 'Working prototype: the web dashboard and trained models are ready.'],
    repo: 'https://github.com/Mustafayildiiz/Sezgen',
    image: { src: '/projects/sezgen-dark.jpg', light: '/projects/sezgen-light.jpg', width: 1280, height: 1217, alt: ['Sezgen operatör paneli: yerdeki bir cisim kutu içinde', 'Sezgen operator dashboard with a detected object boxed'] },
    demo: { id: 'sezgen', about: ['Piste cisim bırak, sistem bulsun', 'Drop debris on a runway, let it be found'] },
    how: ['Operatör bir video ya da görsel yükler, isterse canlı kamerayı bağlar. Sezgen her karede yabancı cisim arar, bulduklarını kutu içine alır ve listeye ekler. Listeden bir cisme tıklayınca video o ana döner; iş bitince tespitler CSV ya da PDF olarak indirilir.', 'The operator uploads a video or image, or connects a live camera. Sezgen looks for debris in every frame, draws a box around what it finds, and adds it to a list. Clicking an item jumps the video back to that moment, and the detections can be downloaded as CSV or PDF.'],
    system: {
      nodes: [
        { id: 'source', label: ['Video, görsel ya da kamera', 'Video, image, or camera'], at: [0, 1] },
        { id: 'capture', label: ['Kare okuma · OpenCV', 'Frame reader · OpenCV'], at: [1, 1] },
        { id: 'model', label: ['Tespit · YOLO26', 'Detection · YOLO26'], at: [2, 1] },
        { id: 'track', label: ['Takip ve risk seviyesi', 'Tracking and risk level'], at: [3, 1] },
        { id: 'panel', label: ['Web paneli', 'Web dashboard'], at: [4, 0] },
        { id: 'report', label: ['CSV / PDF rapor', 'CSV / PDF report'], at: [4, 2] },
      ],
      edges: [
        { from: 'source', to: 'capture' },
        { from: 'capture', to: 'model', label: ['kareler', 'frames'] },
        { from: 'model', to: 'track', label: ['kutular', 'boxes'] },
        { from: 'capture', to: 'panel', label: ['canlı görüntü', 'live video'], turn: 'early' },
        { from: 'track', to: 'panel', label: ['tespitler', 'detections'] },
        { from: 'track', to: 'report' },
      ],
    },
    flow: {
      steps: [
        { title: ['Kaynak seçilir', 'A source is chosen'], who: ['Operatör', 'Operator'], note: ['Video, görsel ya da RTSP / USB kamera', 'Video, image, or an RTSP / USB camera'] },
        { title: ['Derin Tarama açık mı?', 'Is Deep Scan on?'], no: { then: ['Canlı Akış: kare tek parça taranır, video yavaşlamaz', 'Live mode: the frame is scanned whole, so the video keeps its pace'], to: 4 } },
        { title: ['Kare, örtüşen parçalara bölünür', 'The frame is split into overlapping tiles'], note: ['Küçük cisimler için daha duyarlı, ama daha yavaş', 'More sensitive to small objects, but slower'] },
        { title: ['YOLO26 yabancı cisim arar', 'YOLO26 looks for debris'], who: ['Model', 'Model'] },
        { title: ['Güven, eşiğin üstünde mi?', 'Is the confidence above the threshold?'], no: { then: ['Kayda alınmaz', 'It is not recorded'] } },
        { title: ['Aynı cisim tek kayıtta toplanır', 'Repeat sightings become one record'], note: ['En net kare saklanır', 'The most confident frame is kept'] },
        { title: ['Risk seviyesi atanır', 'A risk level is assigned'] },
        { title: ['Rapor alınır', 'A report is exported'], who: ['Operatör', 'Operator'], note: ['CSV ya da PDF', 'CSV or PDF'] },
      ],
    },
  },
  {
    name: 'İNÜ-SKOP', slug: 'inu-skop', aliases: ['inu', 'skop', 'kampus', 'inu-kampus'], icon: 'box', state: 'active',
    kind: ['Ekip projesi · Web platformu', 'Team project · Web platform'],
    stack: ['Java', 'Spring Boot', 'Flutter Web', 'PostgreSQL', 'Docker'],
    caption: ['İnönü Üniversitesi SKS ile öğrenci toplulukları arasındaki envanter, talep ve etkinlik süreçlerini tek merkezden yöneten platform.', 'A platform that brings inventory, requests, and events between İnönü University’s SKS office and student clubs into one place.'],
    overview: ['İNÜ-SKOP; ortak envanteri, QR tabanlı dijital zimmeti, yapay zekâ asistanlı ürün ve hizmet taleplerini, üçlü dijital imzalı satın almayı, bütçe takibini, etkinlik ve mekân rezervasyonunu tek platformda toplar. Amaç kâğıdı kaldırmak, kaynak çakışmalarını önlemek ve harcamaları şeffaf hâle getirmek. Ekipte frontend tarafını ve fiilen proje liderliğini üstlendim.', 'İNÜ-SKOP brings shared inventory, QR-based equipment checkout, AI-assisted product and service requests, purchases with three digital signatures, budget tracking, and event and venue booking into one platform. The goal is to remove paperwork, prevent resource conflicts, and make spending transparent. On the team I own the frontend and act as the de facto project lead.'],
    status: ['Geliştirme aşaması: Flutter istemcisi her modülde gerçek API’ye bağlı, testler CI’da çalışıyor.', 'In development: the Flutter client talks to the real API in every module, and tests run in CI.'],
    image: { src: '/projects/inu-skop/envanter.webp', bright: true, width: 1440, height: 900, alt: ['Ortak envanter havuzu', 'Shared inventory pool'], label: design },
    demo: { id: 'inu-skop', about: ['Bir eşyayı talepten iadeye kadar izle', 'Follow an item from request to return'] },
    how: ['Topluluklar ellerindeki eşyaları ortak havuza açar, ihtiyacı olan topluluk tarih seçip ister. Danışman hoca ve SKS onayından sonra sistem dijital bir tutanak ile QR kod üretir; teslim ve iade bu kod okutularak yapılır. Etkinlik başvuruları ve harcama talepleri de aynı panelden yürür.', 'Clubs list their equipment in a shared pool, and a club that needs something picks the dates and requests it. Once the faculty advisor and the SKS office approve, the system creates a digital record with a QR code, and handing over and returning both happen by scanning it. Event applications and spending requests run through the same dashboard.'],
    system: {
      nodes: [
        { id: 'people', label: ['Topluluk ve SKS', 'Clubs and SKS office'], at: [0, 1], shape: 'outside' },
        { id: 'web', label: ['Flutter Web', 'Flutter Web'], at: [1, 1] },
        { id: 'api', label: ['Spring Boot API', 'Spring Boot API'], at: [2, 1] },
        { id: 'db', label: ['PostgreSQL', 'PostgreSQL'], at: [3, 0], shape: 'db' },
        { id: 'files', label: ['Yüklenen dosyalar', 'Uploaded files'], at: [3, 1] },
        { id: 'mail', label: ['E-posta', 'Email'], at: [3, 2], shape: 'outside' },
      ],
      edges: [
        { from: 'people', to: 'web' },
        { from: 'web', to: 'api', label: ['REST + JWT', 'REST + JWT'] },
        { from: 'api', to: 'db', label: ['SQL', 'SQL'] },
        { from: 'api', to: 'files' },
        { from: 'api', to: 'mail', label: ['bildirim', 'notices'] },
      ],
    },
    flow: {
      note: ['Örnek: ortak envanterden eşya ödünç alma', 'Example: borrowing an item from the shared inventory'],
      steps: [
        { title: ['Eşya ve tarih seçilip talep açılır', 'An item and dates are requested'], who: ['Topluluk başkanı', 'Club president'] },
        { title: ['Başlangıca en az 15 gün var mı?', 'Is the start at least 15 days away?'], no: { then: ['Talep kabul edilmez, yeni tarih seçilir', 'The request is refused and new dates are needed'], to: 1 } },
        { title: ['Danışman hoca onayladı mı?', 'Did the faculty advisor approve?'], no: { then: ['Talep SKS’ye ulaşmaz', 'The request never reaches SKS'] } },
        { title: ['Talep üstlenilir ve onaylanır', 'The request is claimed and approved'], who: ['SKS yöneticisi', 'SKS manager'], note: ['Geçici ödünç ya da kalıcı devir seçilir', 'As a temporary loan or a permanent transfer'] },
        { title: ['Tutanak ve QR kod oluşur', 'A record and QR code are created'], who: ['Sistem', 'System'], note: ['Eşya o tarihler için takvimde ayrılır', 'The item is reserved for those dates'] },
        { title: ['QR okutulur, eşya teslim edilir', 'The QR is scanned and the item handed over'], note: ['İki tarafın onayı dijital imza sayılır', 'Both sides’ approval counts as a digital signature'] },
        { title: ['Zamanında geri geldi mi?', 'Was it returned on time?'], no: { then: ['Gecikme kayda işlenir, ilgililere uyarı gider', 'The delay is recorded and the people involved are warned'], to: 8 } },
        { title: ['Aynı QR ile iade edilir', 'It is returned with the same QR'], note: ['İşlem kapanır, geçmişi denetim izinde kalır', 'The loan closes and its history stays in the audit trail'] },
      ],
    },
    shots: [
      { src: '/projects/inu-skop/panel.webp', bright: true, width: 1440, height: 900, alt: ['Üye paneli: topluluklar ve etkinlikler', 'Member dashboard: clubs and events'], label: design },
      { src: '/projects/inu-skop/qr.webp', bright: true, width: 1440, height: 900, alt: ['Dijital zimmet tutanağı ve teslim QR’ı', 'Digital checkout record and handover QR'], label: design },
      { src: '/projects/inu-skop/takvim.webp', bright: true, width: 1440, height: 900, alt: ['Kampüs etkinlik takvimi', 'Campus event calendar'], label: design },
    ],
  },
  {
    name: 'NotchGlow', slug: 'notchglow', aliases: ['notch'], icon: 'notch', state: 'active',
    kind: ['Windows masaüstü', 'Windows desktop'],
    stack: ['Rust', 'Direct2D', 'DirectComposition', 'Win32 / WinRT'],
    caption: ['Windows 11 için yaylı animasyonlu bir üst notch ve alt görev çubuğu.', 'A spring-animated top notch and bottom taskbar for Windows 11.'],
    overview: ['NotchGlow, Windows 11 için sıfırdan Rust ile yazılan, boşta neredeyse hiç işlemci ve bellek kullanmayan bir üst notch ve alt görev çubuğu. Notch medya, odak modu, Pomodoro, sistem olayları ve toplantı geri sayımı gösterir. Animasyonlar kendi yay çözücüsüyle yalnızca hareket sırasında çizilir. Tek süreç, kurulum gerektirmeyen tek bir taşınabilir exe.', 'NotchGlow is a top notch and bottom taskbar for Windows 11, written from scratch in Rust, that uses almost no CPU or memory while idle. The notch shows media, focus mode, Pomodoro, system events, and meeting countdowns. Animations run on a custom spring solver and only render while something moves. It ships as a single process in one portable exe with no installer.'],
    status: ['v0.4.0-beta.1 yayımlandı; alt görev çubuğu geliştiriliyor.', 'v0.4.0-beta.1 is out; the bottom taskbar is in progress.'],
    repo: 'https://github.com/Mustafayildiiz/notchglow',
    releases: 'https://github.com/Mustafayildiiz/notchglow/releases',
    image: { src: '/projects/notchglow.png', light: '/projects/notchglow-acik.webp', width: 1024, height: 512, alt: ['NotchGlow tanıtım görseli', 'NotchGlow banner'] },
    how: ['NotchGlow ekranın üstünde küçük bir hap olarak durur. Şarkı çalınca parçayı, ses değişince seviyeyi, toplantı yaklaşınca kalan süreyi gösterir ve kendiliğinden küçülür. Üzerine gelip açınca medya, sözler, Pomodoro, takvim ve dosya rafı aynı panelde durur.', 'NotchGlow sits at the top of the screen as a small pill. It shows the track when music plays, the level when you change the volume, and the time left before a meeting, then shrinks back on its own. Open it and media, lyrics, Pomodoro, calendar, and a file shelf share one panel.'],
    system: {
      note: ['Hepsi tek süreçte, tek bir exe içinde çalışır', 'Everything runs in one process, in a single exe'],
      nodes: [
        { id: 'media', label: ['Medya oturumları', 'Media sessions'], at: [0, 0], shape: 'outside' },
        { id: 'windows', label: ['Windows olayları', 'Windows events'], at: [0, 1], shape: 'outside' },
        { id: 'ics', label: ['Takvim aboneliği', 'Calendar feed'], at: [0, 2], shape: 'outside' },
        { id: 'modules', label: ['Modüller: medya, sistem, takvim…', 'Modules: media, system, calendar…'], at: [1, 1] },
        { id: 'core', label: ['Çekirdek olay yolu', 'Core event bus'], at: [2, 1] },
        { id: 'notch', label: ['Notch ve öncelik sırası', 'Notch and priorities'], at: [3, 1] },
        { id: 'draw', label: ['Çizim · Direct2D', 'Drawing · Direct2D'], at: [4, 1] },
        { id: 'spring', label: ['Yay çözücü', 'Spring solver'], at: [4, 0] },
      ],
      edges: [
        { from: 'media', to: 'modules', label: ['SMTC', 'SMTC'] },
        { from: 'windows', to: 'modules', label: ['WinRT', 'WinRT'] },
        { from: 'ics', to: 'modules', label: ['ICS', 'ICS'] },
        { from: 'modules', to: 'core' },
        { from: 'core', to: 'notch', label: ['olay', 'event'] },
        { from: 'notch', to: 'draw' },
        { from: 'notch', to: 'spring', label: ['hedef boyut', 'target size'] },
        { from: 'spring', to: 'draw' },
      ],
    },
    flow: {
      steps: [
        { title: ['Bir olay olur', 'Something happens'], who: ['Windows', 'Windows'], note: ['Şarkı, ses, bildirim ya da yaklaşan toplantı', 'A song, the volume, a notification, or a coming meeting'] },
        { title: ['Olay notch’a iletilir', 'The event reaches the notch'], note: ['Win32 ve WinRT üzerinden', 'Through Win32 and WinRT'] },
        { title: ['Notch görünür durumda mı?', 'Is the notch visible?'], no: { then: ['Akıllı modda tam ekran uygulamanın üstüne çıkmaz', 'In Smart mode it stays out of the way of full-screen apps'] } },
        { title: ['Hap yay animasyonuyla genişler', 'The pill springs open'], who: ['NotchGlow', 'NotchGlow'], note: ['Yalnızca hareket sürerken çizim yapılır', 'It only draws while something is moving'] },
        { title: ['Panel açıldı mı?', 'Was the panel opened?'], no: { then: ['Kısa bilgi birkaç saniye kalır ve kapanır', 'The short message stays for a few seconds and closes'], to: 7 } },
        { title: ['Panelde kontrol sende', 'You take over in the panel'], who: ['Sen', 'You'], note: ['Medya, sözler, Pomodoro, takvim, raf', 'Media, lyrics, Pomodoro, calendar, shelf'] },
        { title: ['Notch küçük hapa döner', 'The notch goes back to a small pill'] },
      ],
    },
    shots: [
      { src: '/projects/notchglow/medya.webp', light: '/projects/notchglow/medya-acik.webp', width: 852, height: 540, alt: ['Medya paneli', 'Media panel'], label: design },
      { src: '/projects/notchglow/sozler.webp', light: '/projects/notchglow/sozler-acik.webp', width: 852, height: 740, alt: ['Eş zamanlı şarkı sözleri', 'Synced lyrics'], label: design },
      { src: '/projects/notchglow/pomodoro.webp', light: '/projects/notchglow/pomodoro-acik.webp', width: 852, height: 540, alt: ['Pomodoro seansı', 'Pomodoro session'], label: design },
      { src: '/projects/notchglow/raf.webp', light: '/projects/notchglow/raf-acik.webp', width: 852, height: 740, alt: ['Dosya rafı', 'File shelf'], label: design },
    ],
    demo: { id: 'notchglow', about: ['Olayları tetikle, temaları dene', 'Trigger events, switch themes'] },
  },
  {
    name: 'Mühürdar', slug: 'muhurdar', icon: 'shield', state: 'active',
    kind: ['Değişiklik ve yetki yönetimi', 'Change and access management'],
    stack: ['Java 25', 'Spring Boot 4', 'PostgreSQL', 'Selenium', 'GitHub Actions', 'Gemini'],
    caption: ['Kuralları kırmaya çalışan bir yapay zekâ test ajanıyla sınanan değişiklik ve yetki yönetimi sistemi.', 'A change and access management system tested by an AI agent that tries to break its rules.'],
    overview: ['Sistem değişikliklerinin ve yetki taleplerinin açıldığı, sıralı onaydan geçtiği, uygulandığı ve denetim kaydıyla kapatıldığı bir Java web uygulaması. Yanında onay ve görevler ayrılığı kurallarını dolanmaya çalışan bir yapay zekâ test ajanı bulunur. Birim, entegrasyon, uçtan uca ve ajan testleri CI/CD hattında otomatik çalışır; hepsi geçerse uygulama imajı yayımlanır. Temel ilke: kurallar kâğıtta değil, sistemde ve testlerde kanıtlanır.', 'A Java web application where system changes and access requests are opened, pass through sequential approval, get applied, and close with an audit trail. Alongside it runs an AI test agent that tries to get around approval and separation-of-duties rules. Unit, integration, end-to-end, and agent tests run automatically in the CI/CD pipeline, and the app image is published only when they all pass. The core idea: rules are proven in the system and its tests, not on paper.'],
    status: ['Tamamlanmaya yakın: onay akışı, yetki talepleri, vekâlet, denetim kaydı, raporlar ve yapay zekâ test ajanı çalışıyor, testler CI’da koşuyor. Sırada hata laboratuvarı ve canlı demo.', 'Nearly finished: the approval flow, access requests, delegation, audit log, reports, and the AI test agent work, and tests run in CI. The fault lab and a live demo are next.'],
    repo: 'https://github.com/Mustafayildiiz/Muhurdar',
    image: { src: '/projects/muhurdar/panel.webp', light: '/projects/muhurdar/panel-acik.webp', width: 1440, height: 900, alt: ['Sistem sahibi paneli: onay bekleyen kayıt', 'System owner dashboard: a record waiting for approval'] },
    how: ['Bir çalışan yapmak istediği sistem değişikliğini ya da ihtiyaç duyduğu yetkiyi kayıt olarak açar. Kayıt sırayla yöneticiye, sistem sahibine ve risk yüksekse güvenliğe gider; kimse kendi kaydını onaylayamaz. Yanındaki yapay zekâ ajanı da bu kuralları aşmayı deneyip açık arar.', 'An employee opens a record for the system change they want to make or the access they need. It goes to the manager, then the system owner, and to security when the risk is high, and nobody can approve their own record. The AI agent next to it tries to get around these rules to find gaps.'],
    system: {
      note: ['Ajan yalnızca test ortamında çalışır', 'The agent only runs in the test environment'],
      nodes: [
        { id: 'people', label: ['Çalışan ve onaylayanlar', 'Employees and approvers'], at: [0, 0], shape: 'outside' },
        { id: 'app', label: ['Spring Boot · Thymeleaf', 'Spring Boot · Thymeleaf'], at: [1, 0] },
        { id: 'db', label: ['PostgreSQL', 'PostgreSQL'], at: [2, 0], shape: 'db' },
        { id: 'ci', label: ['GitHub Actions', 'GitHub Actions'], at: [0, 1] },
        { id: 'agent', label: ['Yapay zekâ test ajanı', 'AI test agent'], at: [1, 1] },
        { id: 'llm', label: ['Gemini API', 'Gemini API'], at: [2, 1], shape: 'outside' },
      ],
      edges: [
        { from: 'people', to: 'app', label: ['HTTPS', 'HTTPS'] },
        { from: 'app', to: 'db', label: ['kayıtlar ve denetim', 'records and audit'] },
        { from: 'ci', to: 'agent', label: ['çalıştırır', 'runs'] },
        { from: 'agent', to: 'app', label: ['kuralları dener', 'tries the rules'] },
        { from: 'agent', to: 'llm', label: ['saldırı planı', 'attack plan'], both: true },
      ],
    },
    flow: {
      steps: [
        { title: ['Kayıt açılır', 'A record is opened'], who: ['Çalışan', 'Employee'], note: ['Sistem değişikliği ya da yetki talebi', 'A system change or an access request'] },
        { title: ['Geri dönüş planı ve kontrol listesi tam mı?', 'Are the backout plan and checklist complete?'], no: { then: ['Onaya gönderilemez', 'It can’t be sent for approval'], to: 1 } },
        { title: ['Yönetici ve sistem sahibi sırayla onayladı mı?', 'Did the manager and system owner approve, in order?'], note: ['Kimse kendi kaydını onaylayamaz', 'Nobody approves their own record'], no: { then: ['Gerekçeyle reddedilir, zincir yeni revizyonla baştan başlar', 'It is rejected with a reason and the chain restarts with a new revision'], to: 1 } },
        { title: ['Risk yüksek mi?', 'Is the risk high?'], no: { then: ['Ek onay gerekmez', 'No extra approval is needed'], to: 6 } },
        { title: ['Güvenlik de onaylar', 'Security approves too'], who: ['Güvenlik', 'Security'] },
        { title: ['Değişiklik uygulanır, sonucu yazılır', 'The change is applied and its result recorded'], note: ['Yetki taleplerinde tanımlama otomatik yapılır', 'For access requests, the access is granted automatically'] },
        { title: ['Kayıt kapanır', 'The record closes'], note: ['Her adım silinemeyen denetim kaydında durur', 'Every step stays in an audit log that can’t be deleted'] },
      ],
    },
    shots: [
      { src: '/projects/muhurdar/onay.webp', light: '/projects/muhurdar/onay-acik.webp', width: 1440, height: 900, alt: ['Kayıt detayı ve onay zaman çizelgesi', 'Record details and approval timeline'] },
      { src: '/projects/muhurdar/denetim.webp', light: '/projects/muhurdar/denetim-acik.webp', width: 1440, height: 900, alt: ['Silinemeyen denetim kayıtları', 'The audit log, which cannot be deleted'] },
      { src: '/projects/muhurdar/yeni.webp', light: '/projects/muhurdar/yeni-acik.webp', width: 1440, height: 900, alt: ['Yeni sistem değişikliği ve onay zinciri', 'A new system change and its approval chain'] },
      { src: '/projects/muhurdar/rapor.webp', light: '/projects/muhurdar/rapor-acik.webp', width: 1440, height: 900, alt: ['Raporlar: onay süresi ve sonuç dağılımı', 'Reports: approval time and outcomes'] },
    ],
    demo: { id: 'muhurdar', about: ['Beş kişinin yerine geç, kuralları zorla', 'Play five people, push the rules'] },
  },
  {
    name: 'ServerHelm', slug: 'serverhelm', icon: 'server', state: 'active',
    kind: ['Mobil sunucu yönetimi', 'Mobile server management'],
    stack: ['Go', 'Flutter', 'PostgreSQL', 'Docker'],
    caption: ['Ev ve küçük ekip sunucularını yetki bazlı paylaşarak telefondan yöneten kumanda uygulaması.', 'A mobile control app for home and small-team servers, shared with fine-grained permissions.'],
    overview: ['ServerHelm, ev ve küçük ekip sunucularını telefondan izleyip yetki bazlı paylaşarak yönetmeyi sağlar. Sunucudaki ajan yalnızca dışarı bağlanır ve verileri Go ile yazılan backend’e iletir. Sahip her üyeye servis servis izin verir; yönetici, operatör ve izleyici hazır ön ayarlardır. Kullanıcıya shell verilmez: uygulamadaki güvenli konsol yalnızca izinli komutları çalıştırır ve yapılan da reddedilen de denetim kaydına düşer.', 'ServerHelm lets you monitor home and small-team servers from your phone and manage them by sharing permissions. An agent on the server only connects outward and sends data to a backend written in Go. The owner grants each member permissions service by service, with admin, operator, and viewer as ready presets. Users never get a shell: the safe console in the app only runs allowed commands, and both accepted and refused actions land in the audit log.'],
    status: ['Tamamlanmaya yakın: backend, ajan ve mobil uygulama birleştirilip uçtan uca denendi, imzalı APK GitHub’da yayımlanıyor. Sırada yayın kontrolleri ve telefonda anlık bildirim.', 'Nearly finished: the backend, agent, and mobile app are merged and tested end to end, and a signed APK is published on GitHub. Release checks and push notifications on a real phone are next.'],
    repo: 'https://github.com/Mustafayildiiz/ServerHelm',
    releases: 'https://github.com/Mustafayildiiz/ServerHelm/releases',
    image: { src: '/projects/serverhelm/kapak.webp', light: '/projects/serverhelm/kapak-acik.webp', width: 1280, height: 640, alt: ['ServerHelm: genel durum, konsol ve servis ekranları', 'ServerHelm: overview, console, and service screens'], label: design },
    demo: { id: 'serverhelm', about: ['Yetkiyi ver, reddedilen komutu tekrar dene', 'Grant a permission, retry a refused command'] },
    how: ['Sunucuya küçük bir ajan kurulur ve telefonla QR kod okutularak eşleştirilir; paylaşmak istediğin konteyneri tek komutla eklersin. Sonrasında işlemci, bellek ve disk durumu telefondan izlenir, servisler tek dokunuşla ya da grup hâlinde başlatılıp durdurulur. Sunucu sahibi arkadaşına yalnızca belirli bir servisi yeniden başlatma izni verebilir.', 'A small agent is installed on the server and paired by scanning a QR code with the phone, and you add the container you want to share with one command. From then on you watch CPU, memory, and disk from the phone and start or stop services with one tap, one by one or as a group. The owner can let a friend restart just one particular service.'],
    system: {
      note: ['Kesik çizgi: anlık bildirim kodu hazır, gerçek telefonda henüz denenmedi', 'Dashed: push notifications are coded but not yet tried on a real phone'],
      nodes: [
        { id: 'phone', label: ['Telefon · Flutter', 'Phone · Flutter'], at: [0, 1] },
        { id: 'push', label: ['Anlık bildirim', 'Push notification'], at: [1, 0], shape: 'outside' },
        { id: 'api', label: ['Backend · Go', 'Backend · Go'], at: [1, 1] },
        { id: 'db', label: ['PostgreSQL', 'PostgreSQL'], at: [1, 2], shape: 'db' },
        { id: 'agent', label: ['Ajan · Go', 'Agent · Go'], at: [2, 1] },
        { id: 'docker', label: ['Docker servisleri', 'Docker services'], at: [3, 1] },
      ],
      edges: [
        { from: 'phone', to: 'api', label: ['HTTPS', 'HTTPS'], both: true },
        { from: 'api', to: 'push', label: ['uyarı', 'alert'], dashed: true },
        { from: 'push', to: 'phone', dashed: true },
        { from: 'api', to: 'db' },
        { from: 'agent', to: 'api', label: ['dışarı bağlanır', 'connects outward'] },
        { from: 'agent', to: 'docker', label: ['izinli komutlar', 'allowed commands'] },
      ],
    },
    flow: {
      steps: [
        { title: ['Sunucu QR ile eşleştirilir', 'The server is paired by QR'], who: ['Sunucu sahibi', 'Server owner'], note: ['Kod tek kullanımlık, 10 dakika geçerli', 'The code works once, for 10 minutes'] },
        { title: ['Metrikler ve servisler iletilir', 'Metrics and services are sent'], who: ['Ajan', 'Agent'], note: ['Yalnızca dışarı bağlanır, sunucuda port açılmaz', 'It only connects outward; no port is opened on the server'] },
        { title: ['Telefondan komut verilir', 'A command is sent from the phone'], who: ['Üye', 'Member'], note: ['Başlat, durdur, yeniden başlat ya da log iste', 'Start, stop, restart, or ask for logs'] },
        { title: ['Üyenin bu servis için izni var mı?', 'Does the member have permission for this service?'], no: { then: ['İstek reddedilir, ajana hiç ulaşmaz', 'The request is refused and never reaches the agent'] } },
        { title: ['Komut kuyruğa girer, ajan alır', 'The command is queued and the agent picks it up'] },
        { title: ['Eylem izin listesinde mi?', 'Is the action on the allowlist?'], no: { then: ['Ajan komutu yürütmez', 'The agent does not run it'] } },
        { title: ['Sonuç telefona döner', 'The result comes back to the phone'], note: ['Kim, ne zaman, ne yaptı: denetim kaydına yazılır', 'Who did what and when goes into the audit log'] },
      ],
    },
    shots: [
      { src: '/projects/serverhelm/genel.webp', light: '/projects/serverhelm/genel-acik.webp', width: 720, height: 1600, alt: ['Genel durum ve açık uyarılar', 'Overview and open alerts'], label: design },
      { src: '/projects/serverhelm/sunucular.webp', width: 720, height: 1600, alt: ['Sunucu listesi', 'Server list'], label: design },
      { src: '/projects/serverhelm/servis.webp', light: '/projects/serverhelm/servis-acik.webp', width: 720, height: 1600, alt: ['Servis detayı, loglar ve komut geçmişi', 'Service details, logs, and command history'], label: design },
      { src: '/projects/serverhelm/konsol.webp', light: '/projects/serverhelm/konsol-acik.webp', width: 720, height: 1600, alt: ['Güvenli konsol', 'The safe console'], label: design },
      { src: '/projects/serverhelm/izin.webp', light: '/projects/serverhelm/izin-acik.webp', width: 720, height: 1600, alt: ['Üye yetkileri ve ön ayarlar', 'Member permissions and presets'], label: design },
      { src: '/projects/serverhelm/metrik.webp', width: 720, height: 1600, alt: ['CPU, RAM ve disk grafikleri', 'CPU, RAM, and disk charts'], label: design },
      { src: '/projects/serverhelm/denetim.webp', width: 720, height: 1600, alt: ['Denetim kaydı', 'Audit log'], label: design },
    ],
  },
  {
    name: 'BEP-Köprü', slug: 'bep-kopru', aliases: ['bepkopru'], icon: 'route', state: 'archived',
    kind: ['Hackathon projesi · Eğitim', 'Hackathon project · Education'],
    stack: ['Next.js', 'FastAPI', 'PaddleOCR', 'SQLite', 'Docker'],
    caption: ['Disleksili öğrenci için matematik sorusunu sadeleştiren ve sorunun bozulmadığını denetleyen araç.', 'A tool that simplifies maths questions for students with dyslexia and checks that the question is still the same.'],
    overview: ['Disleksili bir çocuk matematiği bilebilir ama uzun soruyu okuyamayabilir. BEP-Köprü öğretmenin elindeki kâğıdı öğrencinin okuyabileceği hâle getirir. Asıl farkı denetimde: “verdi” yerine “aldı” yazılırsa 33 olan cevap 63 olur ve soru durur. 20 bozuk sorunun 19’unu yakaladı, 20 doğru sorunun hiçbirini boşuna durdurmadı. BİLTAG Hackathon 2026’da üç kişilik takımımızla geliştirdik; ben arayüz tarafındaydım.', 'A child with dyslexia may know the maths but struggle to read a long question. BEP-Köprü turns the teacher’s own sheet into something that student can read. What sets it apart is the check: if “gave” becomes “took”, the answer goes from 33 to 63 and the question is stopped. It caught 19 of 20 corrupted questions and never stopped any of the 20 correct ones. Our team of three built it at BİLTAG Hackathon 2026; I worked on the interface.'],
    status: ['Arşivde: hackathonda çalışan prototip olarak geliştirildi; 3-4. sınıf matematik problemleriyle sınırlı.', 'Archived: built at a hackathon as a working prototype, limited to 3rd and 4th grade maths problems.'],
    repo: 'https://github.com/OKUYOR/biltag-atreides',
    post: biltagPost,
    image: { src: '/projects/bep-kopru/karsilastir.webp', light: '/projects/bep-kopru/karsilastir-acik.webp', width: 1440, height: 1024, alt: ['Karşılaştırma ekranı: işlem değiştiği için soru durduruldu', 'Comparison screen: stopped because the operation changed'] },
    how: ['Öğretmen boş matematik kâğıdının fotoğrafını çeker. BEP-Köprü soruları okur ve disleksili öğrencinin rahat okuyacağı kısa cümlelere böler. Sonra yeni sorunun eskisiyle aynı soru olup olmadığını denetler: sayı, işlem ya da cevap değiştiyse soruyu durdurur. Son kararı öğretmen verir ve aynı düzende yeni kâğıdın çıktısını alır.', 'The teacher takes a photo of a blank maths sheet. BEP-Köprü reads the questions and splits them into short sentences a student with dyslexia can read comfortably. Then it checks that the new question is still the same question: if a number, the operation, or the answer changed, it stops. The teacher has the final say and prints a new sheet with the same layout.'],
    system: {
      nodes: [
        { id: 'web', label: ['Telefon ya da tarayıcı · Next.js', 'Phone or browser · Next.js'], at: [0, 1] },
        { id: 'api', label: ['FastAPI', 'FastAPI'], at: [1, 1] },
        { id: 'ocr', label: ['Metin okuma · PaddleOCR', 'Text reading · PaddleOCR'], at: [2, 0] },
        { id: 'check', label: ['Denetim · kod', 'Check · plain code'], at: [1, 2] },
        { id: 'db', label: ['SQLite', 'SQLite'], at: [1, 0], shape: 'db' },
        { id: 'llm', label: ['Dış yapay zekâ servisi', 'Outside AI service'], at: [2, 2], shape: 'outside' },
      ],
      edges: [
        { from: 'web', to: 'api', label: ['kâğıt ve onaylar', 'sheets and approvals'] },
        { from: 'api', to: 'ocr', label: ['fotoğraf, PDF', 'photo, PDF'], both: true },
        { from: 'api', to: 'db' },
        { from: 'api', to: 'llm', label: ['yalnızca soru metni', 'question text only'], both: true },
        { from: 'api', to: 'check', label: ['iki metin', 'both texts'], both: true },
      ],
    },
    flow: {
      steps: [
        { title: ['Boş soru kâğıdı yüklenir', 'A blank question sheet is uploaded'], who: ['Öğretmen', 'Teacher'], note: ['Fotoğraf, PDF ya da Word', 'Photo, PDF, or Word'] },
        { title: ['Metin okunur, öğretmen onaylar', 'The text is read and the teacher confirms it'], who: ['Sunucu', 'Server'], note: ['PaddleOCR ile, sunucunun içinde', 'With PaddleOCR, on the server itself'] },
        { title: ['Soru kısa cümlelere bölünür', 'The question is split into short sentences'], who: ['Yapay zekâ', 'AI'], note: ['Yalnızca soru metni ve kelime sınırı gönderilir', 'Only the question text and a word limit are sent'] },
        { title: ['İki metnin işlemi ayrı ayrı çıkarılır', 'The operation in each text is extracted separately'], who: ['Yapay zekâ', 'AI'], note: ['48 − 15 ve 48 − 15', '48 − 15 and 48 − 15'] },
        { title: ['Sayılar, işlem ve cevap aynı mı?', 'Are the numbers, operation, and answer the same?'], who: ['Kod', 'Code'], no: { then: ['Soru durur ve yeniden üretilir. Öğretmen isterse kendi düzeltir ya da asıl soruyu kullanır', 'The question stops and is generated again. The teacher can also fix it or keep the original'], to: 3 } },
        { title: ['İki hâl yan yana görülür ve onaylanır', 'Both versions are compared and approved'], who: ['Öğretmen', 'Teacher'] },
        { title: ['Uyarlanmış kâğıt yazdırılır', 'The adapted sheet is printed'], note: ['Başlık, resim ve düzen yerinde kalır', 'The heading, pictures, and layout stay in place'] },
      ],
    },
    shots: [
      { src: '/projects/bep-kopru/ana.webp', light: '/projects/bep-kopru/ana-acik.webp', width: 1440, height: 1024, alt: ['Kâğıtlar', 'Sheets'] },
      { src: '/projects/bep-kopru/yukle.webp', light: '/projects/bep-kopru/yukle-acik.webp', width: 390, height: 844, alt: ['Telefonda kâğıt yükleme', 'Uploading a sheet on the phone'] },
      { src: '/projects/bep-kopru/metin.webp', light: '/projects/bep-kopru/metin-acik.webp', width: 1440, height: 1024, alt: ['Okunan metni öğretmen onaylar', 'The teacher confirms the text that was read'] },
      { src: '/projects/bep-kopru/yazdir.webp', light: '/projects/bep-kopru/yazdir-acik.webp', width: 1440, height: 1024, alt: ['Özgün ve uyarlanmış kâğıt yan yana', 'The original and adapted sheets side by side'] },
    ],
    demo: { id: 'bep-kopru', about: ['Soruyu boz, denetim yakalasın', 'Break a question, see it caught'] },
    team: [sinan, selim],
  },
  {
    name: 'OKUR', slug: 'okur', icon: 'file', state: 'archived',
    kind: ['Ekip projesi · Sınav değerlendirme', 'Team project · Exam grading'],
    stack: ['YOLOv11', 'TrOCR', 'OpenCV'],
    caption: ['Optik formları, QR kodları ve el yazısı cevapları okuyup notlandıran sınav değerlendirme sistemi.', 'An exam grading system that reads optical forms, QR codes, and handwritten answers.'],
    overview: ['OKUR, sınav kâğıdı okuma yükünü azaltmak için takımca geliştirdiğimiz, yapay zekâ destekli bir sınav yönetimi ve notlandırma sistemi. Ben OCR ve yapay zekâ kısmında çalıştım, ara sıra arayüze de destek verdim. İNÜFEST’te stantta canlı gösterdik ve yazılım kategorisinde üçüncü olduk.', 'OKUR is an AI-assisted exam management and grading system our team built to take the load off marking. I worked on the OCR and AI side and helped with the interface now and then. We demoed it live at our İNÜFEST stand and placed third in the software category.'],
    status: ['Arşivde: İNÜFEST için geliştirildi. Kodu ve ekranları burada paylaşılmıyor.', 'Archived: built for İNÜFEST. Its code and screens are not shared here.'],
    how: ['Öğretmen sınav kâğıtlarını sisteme verir. OKUR optik formu, QR kodu ve el yazısı cevapları okuyup notlandırır. Amaç, sınav okumanın saatler süren kısmını hafifletmekti.', 'The teacher gives the exam papers to the system. OKUR reads the optical form, the QR code, and the handwritten answers, and grades them. The aim was to lighten the hours that marking takes.'],
    system: {
      nodes: [
        { id: 'paper', label: ['Sınav kâğıdı', 'Exam paper'], at: [0, 1], shape: 'outside' },
        { id: 'form', label: ['Optik form okuma', 'Optical form reading'], at: [1, 0] },
        { id: 'qr', label: ['QR kod okuma', 'QR code reading'], at: [1, 1] },
        { id: 'hand', label: ['El yazısı okuma', 'Handwriting reading'], at: [1, 2] },
        { id: 'grade', label: ['Notlandırma', 'Grading'], at: [2, 1] },
      ],
      edges: [
        { from: 'paper', to: 'form' },
        { from: 'paper', to: 'qr' },
        { from: 'paper', to: 'hand' },
        { from: 'form', to: 'grade' },
        { from: 'qr', to: 'grade' },
        { from: 'hand', to: 'grade', label: ['metin', 'text'] },
      ],
    },
    flow: {
      steps: [
        { title: ['Sınav kâğıdı sisteme verilir', 'An exam paper goes in'], who: ['Öğretmen', 'Teacher'] },
        { title: ['Kâğıt okunur', 'The page is read'], who: ['Yapay zekâ', 'AI'], parallel: [['Optik form', 'Optical form'], ['QR kod', 'QR code'], ['El yazısı cevap', 'Handwritten answer']] },
        { title: ['El yazısı metne çevrilir', 'Handwriting becomes text'] },
        { title: ['Cevaplar notlandırılır', 'The answers are graded'] },
      ],
    },
    team: [emre, sinan, selim],
  },
  {
    name: 'TakvimApp', slug: 'takvimapp', keys: ['calender planner', 'takvim uygulama', 'takvim proje', 'calendar app', 'calendar planner', 'calendar project'], icon: 'clock', state: 'archived',
    kind: ['Ders projesi · Web uygulaması', 'Course project · Web app'],
    stack: ['Java', 'Spring Boot', 'Spring Security', 'Thymeleaf', 'MySQL', 'Docker'],
    caption: ['Renkli kategorileri ve hatırlatıcıları olan, Outlook benzeri takvim ve planlama uygulaması.', 'An Outlook-style calendar and planning app with colored categories and reminders.'],
    overview: ['İnönü Üniversitesi’ndeki İnternet Programlama dersinin final projesi. Spring Boot ve Thymeleaf ile yazıldı; aylık, haftalık ve günlük görünümler FullCalendar ile çiziliyor. GlassFish üzerinde WAR olarak yayınlanıyor ve Docker Compose ile tek komutla ayağa kalkıyor.', 'The final project of the Internet Programming course at İnönü University. It is written with Spring Boot and Thymeleaf, and FullCalendar draws the month, week, and day views. It deploys as a WAR on GlassFish and starts with a single Docker Compose command.'],
    status: ['Arşivde: ders kapsamında tamamlandı.', 'Archived: completed as part of the course.'],
    repo: 'https://github.com/Mustafayildiiz/calender_planner',
    how: ['Hesap açıp giriş yaparsın, kendi renkli kategorilerini oluşturursun ve etkinliklerini takvime eklersin. Aylık, haftalık ve günlük görünüm arasında geçebilir, etkinliklerine hatırlatıcı koyabilirsin.', 'You create an account and sign in, set up your own colored categories, and add events to the calendar. You can switch between month, week, and day views and put reminders on your events.'],
    system: {
      note: ['Sunucu GlassFish üzerinde çalışır; hepsi Docker Compose ile açılır', 'The server runs on GlassFish, and Docker Compose starts it all'],
      nodes: [
        { id: 'browser', label: ['Tarayıcı · FullCalendar', 'Browser · FullCalendar'], at: [0, 0] },
        { id: 'security', label: ['Spring Security', 'Spring Security'], at: [1, 0] },
        { id: 'app', label: ['Spring Boot · Thymeleaf', 'Spring Boot · Thymeleaf'], at: [2, 0] },
        { id: 'db', label: ['MySQL', 'MySQL'], at: [3, 0], shape: 'db' },
      ],
      edges: [
        { from: 'browser', to: 'security', label: ['istek', 'request'] },
        { from: 'security', to: 'app', label: ['oturum açık', 'signed in'] },
        { from: 'app', to: 'db', label: ['JPA', 'JPA'], both: true },
      ],
    },
    flow: {
      steps: [
        { title: ['Kayıt olunur ve giriş yapılır', 'You register and sign in'], who: ['Kullanıcı', 'User'], note: ['Oturumu Spring Security yönetir', 'Spring Security handles the session'] },
        { title: ['Renkli kategoriler oluşturulur', 'Colored categories are created'] },
        { title: ['Etkinlik girilir', 'An event is entered'], note: ['Tarih, saat, kategori ve hatırlatıcı', 'Date, time, category, and reminder'] },
        { who: ['Sunucu', 'Server'], title: ['Etkinlik kaydedilir', 'The event is saved'], note: ['MySQL veritabanına', 'To the MySQL database'] },
        { title: ['Takvimde kategorisinin rengiyle görünür', 'It appears on the calendar in its category’s color'], note: ['Aylık, haftalık ya da günlük', 'By month, week, or day'] },
        { title: ['Hatırlatma zamanı geldi mi?', 'Is it time for the reminder?'], no: { then: ['Etkinlik takvimde bekler', 'The event waits on the calendar'], to: 6 } },
        { title: ['Açık sayfada uyarı çıkar', 'An alert appears on the open page'], note: ['Etkinlik anında ya da 10 dakika ile 1 gün arası önceden', 'At the event time, or from 10 minutes to 1 day before'] },
      ],
    },
    image: { src: '/projects/takvimapp/ay.webp', bright: true, width: 1440, height: 900, alt: ['Aylık takvim görünümü', 'Month view'] },
    shots: [
      { src: '/projects/takvimapp/hafta.webp', bright: true, width: 1440, height: 900, alt: ['Haftalık görünüm', 'Week view'] },
      { src: '/projects/takvimapp/etkinlik.webp', bright: true, width: 1440, height: 900, alt: ['Etkinlik formu: kategori ve hatırlatıcı', 'Event form with category and reminder'] },
      { src: '/projects/takvimapp/kategoriler.webp', bright: true, width: 1440, height: 900, alt: ['Renkli kategoriler', 'Colored categories'] },
    ],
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
  photos?: readonly Photo[]
  /** A LinkedIn post about it. */
  post?: string
  /** Normalized words that make the chat assistant pick this entry. */
  keys?: readonly string[]
}

/** Keys shared by several entries only count when no entry is named by a key of its own. */
const hackathonKeys = ['hackathon', 'hackaton', 'hekaton']
const awardKeys = ['derece', 'odul', 'odulu', 'odulleri', 'award', 'awards', 'prize']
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
    kind: 'competition', icon: 'spark', company: 'BİLTAG Hackathon', current: false,
    role: ['BEP-Köprü projesi, Atreides takımı', 'BEP-Köprü project, Team Atreides'],
    period: ['Ara 2026', 'Dec 2026'],
    award: ['Jüri Özel Ödülü', 'Jury Special Award'],
    summary: ['Fırat Üniversitesi’nde “Eğitim Eşitliğinde Yapay Zekâ” temasıyla düzenlenen 36 saatlik hackathonda BEP-Köprü’yü geliştirdik: disleksili öğrenci için matematik sorusunu sadeleştiren ve sorunun bozulmadığını denetleyen bir araç. 44 takım arasında dördüncü olduk ve Jüri Özel Ödülü’nü aldık.', 'At this 36-hour hackathon at Fırat University, themed “AI for Equality in Education”, we built BEP-Köprü: a tool that simplifies maths questions for students with dyslexia and checks that the question is still the same. We placed fourth among 44 teams and received the Jury Special Award.'],
    highlights: [
      ['Üç kişilik takımda arayüz tarafını üstlendim.', 'I took on the interface in our team of three.'],
      ['Denetim, bilerek bozulan 20 sorunun 19’unu yakaladı; doğru olan 20 sorunun hiçbirini durdurmadı.', 'The check caught 19 of 20 deliberately corrupted questions and stopped none of the 20 correct ones.'],
    ],
    stack: ['Next.js', 'FastAPI', 'PaddleOCR'],
    team: [sinan, selim],
    photos: [
      { src: '/experience/biltag-takim.webp', width: 480, height: 640, alt: ['BİLTAG Hackathon’da takımca', 'The team at BİLTAG Hackathon'], focus: '50% 62%' },
      { src: '/experience/biltag-yaka-karti.webp', width: 960, height: 1280, alt: ['Katılımcı kartı ve takım adımız', 'Participant badge and our team name'], focus: '50% 45%' },
      { src: '/experience/biltag-ayna.webp', width: 480, height: 640, alt: ['Hackathon arasında', 'During a break at the hackathon'], focus: '50% 80%' },
    ],
    post: biltagPost,
    keys: ['biltag', 'atreides', 'firat universite', 'dorduncu', 'dordunculuk', 'juri', 'jury', ...awardKeys, ...hackathonKeys, ...competitionKeys],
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
    keys: ['inufest', 'inu fest', 'ucuncu', 'ucunculuk', ...awardKeys, ...competitionKeys],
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
    keys: ['tua', 'astro', 'avicenna', 'sertifika', 'certificate', 'certificates', ...hackathonKeys, ...competitionKeys],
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

export const techStack: readonly SkillGroup[] = [
  skillGroup('database', ['Backend', 'Backend'], ['Uygulamaların API, veri ve yetki tarafı.', 'The API, data, and access side of my apps.'], [
    { name: 'Go', note: ['Fissio ve ServerHelm’in backend’i Go ile yazıldı; ServerHelm’in sunucu ajanı da.', 'The backends of Fissio and ServerHelm are written in Go, and so is ServerHelm’s server agent.'], projects: ['fissio', 'serverhelm'] },
    { name: 'Gin', note: ['Fissio API’sinin web çatısı.', 'The web framework behind Fissio’s API.'], projects: ['fissio'] },
    { name: 'Java', note: ['TakvimApp, Mühürdar ve ekip projemiz İNÜ-SKOP’un backend’i.', 'TakvimApp, Mühürdar, and the backend of our team project İNÜ-SKOP.'], projects: ['inu-skop', 'takvimapp', 'muhurdar'] },
    { name: 'Spring Boot', note: ['Java projelerimin çatısı: TakvimApp, İNÜ-SKOP ve Mühürdar.', 'The framework of my Java projects: TakvimApp, İNÜ-SKOP, and Mühürdar.'], projects: ['inu-skop', 'takvimapp', 'muhurdar'] },
    { name: 'Spring Security', note: ['Aynı üç projede giriş ve yetkilendirme.', 'Sign-in and authorization in the same three projects.'], projects: ['inu-skop', 'takvimapp', 'muhurdar'] },
    { name: 'FastAPI', note: ['Fissio’nun OCR servisi, Sezgen’in paneli, Yankı’nın REST API’si ve BEP-Köprü’nün backend’i.', 'Fissio’s OCR service, Sezgen’s dashboard, Yankı’s REST API, and BEP-Köprü’s backend.'], projects: ['fissio', 'sezgen', 'yanki', 'bep-kopru'] },
    { name: 'PostgreSQL', note: ['Fissio, İNÜ-SKOP, Mühürdar ve ServerHelm’in veritabanı.', 'The database of Fissio, İNÜ-SKOP, Mühürdar, and ServerHelm.'], projects: ['fissio', 'inu-skop', 'muhurdar', 'serverhelm'] },
    { name: 'SQLite', note: ['Yankı ve BEP-Köprü kayıtlarını burada tutuyor.', 'Where Yankı and BEP-Köprü keep their records.'], projects: ['yanki', 'bep-kopru'] },
    { name: 'MySQL', note: ['TakvimApp’in veritabanı.', 'TakvimApp’s database.'], projects: ['takvimapp'] },
  ]),
  skillGroup('spark', ['Yapay zekâ', 'AI'], ['Modeli eğitmek kadar, onu çalışan bir ürüne yerleştirmek.', 'Training models, and just as much, fitting them into a working product.'], [
    { name: 'Python', note: ['Yapay zekâ projelerimin ana dili.', 'The main language of my AI projects.'], projects: ['sezgen', 'yanki', 'fissio'] },
    { name: 'PyTorch', note: ['Sezgen’in tespit modelleri ve Yankı’nın görsel-dil modelleri bunun üzerinde çalışıyor.', 'Sezgen’s detection models and Yankı’s vision-language models run on it.'], projects: ['sezgen', 'yanki'] },
    { name: 'YOLO', note: ['Sezgen’de pistte yabancı cisim tespiti (YOLO26), OKUR’da sınav kâğıdı okuma (YOLOv11).', 'Runway debris detection in Sezgen (YOLO26), exam paper reading in OKUR (YOLOv11).'], projects: ['sezgen', 'okur'] },
    { name: 'OpenCV', note: ['Sezgen, Fissio ve OKUR’da görüntü işleme.', 'Image processing in Sezgen, Fissio, and OKUR.'], projects: ['sezgen', 'fissio', 'okur'] },
    { name: 'PaddleOCR', note: ['Fissio’da fişi, BEP-Köprü’de soru kâğıdını okuyan motor.', 'The engine that reads receipts in Fissio and question sheets in BEP-Köprü.'], projects: ['fissio', 'bep-kopru'] },
    { name: 'Hugging Face', note: ['Yankı’da BLIP, CLIP ve E5 modelleriyle alt metinlerin görsele uyup uymadığını ölçmek için.', 'In Yankı, to check with BLIP, CLIP, and E5 whether alt text really matches its image.'], projects: ['yanki'] },
    { name: 'ONNX', note: ['Sezgen modellerini PyTorch’tan bağımsız çalıştırmak için.', 'To run Sezgen’s models independently of PyTorch.'], projects: ['sezgen'] },
    { name: 'TensorFlow', note: ['Keras ile derin öğrenme çalışmalarım: görüntü sınıflandırma, duygu analizi ve Türkçe metin üretimi.', 'My deep learning exercises with Keras: image classification, sentiment analysis, and Turkish text generation.'], links: [{ label: 'CNN', url: 'https://github.com/Mustafayildiiz/YMG3' }, { label: 'RNN', url: 'https://github.com/Mustafayildiiz/RNN-duygu-analizi' }, { label: 'LSTM', url: 'https://github.com/Mustafayildiiz/LSTM-Turkish-Text-Generator' }] },
  ]),
  skillGroup('layers', ['Mobil & Arayüz', 'Mobile & UI'], ['Kullanıcının gördüğü ve dokunduğu taraf.', 'The side people see and touch.'], [
    { name: 'Flutter', note: ['Fissio ve ServerHelm’in mobil uygulamaları, İNÜ-SKOP’un web arayüzü.', 'The mobile apps of Fissio and ServerHelm, and İNÜ-SKOP’s web interface.'], projects: ['fissio', 'inu-skop', 'serverhelm'] },
    { name: 'Dart', note: ['Flutter projelerimin dili.', 'The language of my Flutter projects.'], projects: ['fissio', 'inu-skop', 'serverhelm'] },
    { name: 'Riverpod', note: ['İNÜ-SKOP istemcisinde durum yönetimi.', 'State management in the İNÜ-SKOP client.'], projects: ['inu-skop'] },
    { name: 'Next.js', note: ['BEP-Köprü’nün web arayüzü ve şu an gezdiğin site.', 'BEP-Köprü’s web interface, and the site you’re on now.'], projects: ['bep-kopru'] },
    { name: 'Streamlit', note: ['Yankı’nın denetim arayüzü.', 'Yankı’s auditing interface.'], projects: ['yanki'] },
    { name: 'Figma', note: ['Projelerimin ve bu sitenin arayüz tasarımı.', 'The interface design of my projects and this site.'], projects: ['sezgen', 'notchglow', 'inu-skop', 'bep-kopru', 'muhurdar', 'serverhelm'] },
  ]),
  skillGroup('notch', ['Masaüstü', 'Desktop'], ['Windows 11’in kendi katmanlarıyla çalışan, hafif uygulama.', 'A lightweight app built on Windows 11’s own layers.'], [
    { name: 'Rust', note: ['NotchGlow’u sıfırdan Rust ile yazıyorum.', 'I’m writing NotchGlow from scratch in Rust.'], projects: ['notchglow'] },
    { name: 'Direct2D', note: ['NotchGlow’un çizimleri.', 'NotchGlow’s drawing.'], projects: ['notchglow'] },
    { name: 'DirectComposition', note: ['NotchGlow’un katmanlarını ve animasyonlarını ekrana getiriyor.', 'Puts NotchGlow’s layers and animations on screen.'], projects: ['notchglow'] },
    { name: 'Win32 / WinRT', note: ['Medya, pencere ve sistem olayları için Windows ile konuştuğu yer.', 'How it talks to Windows about media, windows, and system events.'], projects: ['notchglow'] },
  ]),
  skillGroup('terminal', ['Test & Altyapı', 'Testing & Infra'], ['Projeyi kendi bilgisayarım dışında da çalışır hâlde tutmak için.', 'To keep projects running somewhere other than my own computer.'], [
    { name: 'Docker', note: ['Servisleri her ortamda aynı şekilde çalıştırmak için.', 'To run services the same way everywhere.'], projects: ['fissio', 'sezgen', 'yanki', 'inu-skop', 'bep-kopru', 'takvimapp', 'muhurdar', 'serverhelm'] },
    { name: 'GitHub Actions', note: ['Projelerimin otomatik test ve derleme hattı.', 'The automated test and build pipeline of my projects.'], projects: ['fissio', 'sezgen', 'yanki', 'inu-skop', 'muhurdar', 'serverhelm'] },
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
    ['Ekiple iş çıkarıyor: takımıyla BİLTAG Hackathon’da 44 takım arasında dördüncü olup Jüri Özel Ödülü aldı, İNÜFEST’te yazılım kategorisinde üçüncü oldu. Bir okçuluk topluluğunun da yönetiminde.', 'He delivers in a team: his team placed fourth of 44 at BİLTAG Hackathon and won the Jury Special Award, and came third in İNÜFEST’s software category. He also sits on an archery club’s board.'],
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

/** Arka plan sahneleri: her tema kendi listesini sırayla gezer. Yeni görsel için dosyayı public/portfolio/ altına koyup listeye ekle. */
export const landscapes = {
  dark: ['/portfolio/ay-isigi.webp', '/portfolio/kutup-isiklari.webp', '/portfolio/kor-aksam.webp'],
  light: ['/portfolio/sisli-vadi.webp', '/portfolio/berrak-gol.webp', '/portfolio/gul-safak.webp'],
} as const
/** Arka planın kaç saniyede bir değişeceği. */
export const landscapeSeconds = 30
