/**
 * Expected behaviour of the chat parser. Each case: the question, the kind of the first (strongest)
 * match — or 'none' — and optionally the detected language and the kinds that must also appear.
 * Run with: npx jiti tests/chat.test.ts
 */
export type Case = { q: string; first: string; lang?: 'tr' | 'en'; also?: string[]; not?: string[] }

export const cases: Case[] = [
  // Greetings and small talk
  { q: 'Merhaba', first: 'greeting', lang: 'tr' },
  { q: 'selam nasılsın', first: 'greeting', lang: 'tr' },
  { q: 'Selamlar', first: 'greeting', lang: 'tr' },
  { q: 'günaydın', first: 'greeting', lang: 'tr' },
  { q: 'hello', first: 'greeting', lang: 'en' },
  { q: 'hi there', first: 'greeting', lang: 'en' },
  { q: 'hey, how are you?', first: 'greeting', lang: 'en' },
  { q: 'teşekkürler', first: 'greeting', lang: 'tr' },
  { q: 'çok teşekkür ederim', first: 'greeting', lang: 'tr' },
  { q: 'sağ ol', first: 'greeting', lang: 'tr' },
  { q: 'thanks', first: 'greeting', lang: 'en' },
  { q: 'thank you!', first: 'greeting', lang: 'en' },
  { q: 'görüşürüz', first: 'greeting', lang: 'tr' },
  { q: 'bye', first: 'greeting', lang: 'en' },
  { q: 'Sen kimsin?', first: 'greeting', lang: 'tr' },
  { q: 'What can you do?', first: 'greeting', lang: 'en' },
  { q: 'Neler sorabilirim?', first: 'greeting', lang: 'tr' },

  // Projects
  { q: 'Projeleri neler?', first: 'projects', lang: 'tr' },
  { q: 'Neler geliştiriyor?', first: 'projects', lang: 'tr' },
  { q: 'What are his projects?', first: 'projects', lang: 'en' },
  { q: 'What does he build?', first: 'projects', lang: 'en' },
  { q: 'Aktif projeleri', first: 'projects', lang: 'tr' },
  { q: 'planlanan projeler', first: 'projects', lang: 'tr' },
  { q: 'show me his work', first: 'projects', lang: 'en' },
  { q: 'En iyi projesi hangisi?', first: 'projects', lang: 'tr' },
  { q: "What's his best project?", first: 'projects', lang: 'en' },
  { q: 'proejleri neler', first: 'projects', lang: 'tr' },
  { q: 'projets', first: 'projects' },
  { q: 'Mobil uygulama yaptı mı?', first: 'tech_usage', lang: 'tr' },
  { q: 'Yapay zeka projeleri', first: 'tech_usage', lang: 'tr' },
  { q: 'AI projects', first: 'tech_usage', lang: 'en' },
  { q: 'görüntü işleme projesi var mı', first: 'tech_usage', lang: 'tr' },
  { q: 'computer vision work', first: 'tech_usage', lang: 'en' },

  // Project detail
  { q: 'Fissio nedir?', first: 'project_detail', lang: 'tr' },
  { q: 'Tell me about Yankı', first: 'project_detail', lang: 'en' },
  { q: 'yanki ne ise yariyor', first: 'project_detail', lang: 'tr' },
  { q: 'Sezgen nasıl çalışıyor', first: 'project_detail', lang: 'tr' },
  { q: 'notch projesi', first: 'project_detail', lang: 'tr' },
  { q: 'what is notchglow', first: 'project_detail', lang: 'en' },
  { q: 'fisio', first: 'project_detail' },
  { q: 'Sezgn hakkında', first: 'project_detail', lang: 'tr' },
  { q: 'Mühürdar ne zaman çıkacak', first: 'project_detail', lang: 'tr' },
  { q: 'serverhelm', first: 'project_detail' },

  // Tech usage
  { q: 'Flutter projeleri', first: 'tech_usage', lang: 'tr' },
  { q: 'Python ile ne yaptı?', first: 'tech_usage', lang: 'tr' },
  { q: 'Does he know Python?', first: 'tech_usage', lang: 'en' },
  { q: 'Go ile yazdığı proje', first: 'tech_usage', lang: 'tr' },
  { q: 'Rust biliyor mu', first: 'tech_usage', lang: 'tr' },
  { q: 'projects using Spring Boot', first: 'tech_usage', lang: 'en' },
  { q: 'React biliyor mu?', first: 'tech_usage', lang: 'tr' },
  { q: 'Does he use Kubernetes?', first: 'tech_usage', lang: 'en' },
  { q: 'Docker kullanıyor mu', first: 'tech_usage', lang: 'tr' },
  { q: 'PostgreSQL deneyimi', first: 'tech_usage', lang: 'tr' },

  // Stack / about
  { q: 'Teknoloji yığını', first: 'about_stack', lang: 'tr' },
  { q: 'Hangi teknolojileri kullanıyor?', first: 'about_stack', lang: 'tr' },
  { q: 'What is his tech stack?', first: 'about_stack', lang: 'en' },
  { q: 'skills', first: 'about_stack', lang: 'en' },
  { q: 'Mustafa kimdir?', first: 'about_stack', lang: 'tr' },
  { q: 'Who is Mustafa?', first: 'about_stack', lang: 'en' },
  { q: 'Kendinden bahset', first: 'about_stack', lang: 'tr' },
  { q: 'tell me about mustafa', first: 'about_stack', lang: 'en' },
  { q: 'Hangi programlama dillerini biliyor?', first: 'about_stack', lang: 'tr' },
  { q: 'teknolji yığını', first: 'about_stack', lang: 'tr' },

  // Experience
  { q: 'Deneyim özeti', first: 'experience', lang: 'tr' },
  { q: 'Experience summary', first: 'experience', lang: 'en' },
  { q: 'Staj yaptı mı?', first: 'experience', lang: 'tr' },
  { q: 'Did he do an internship?', first: 'experience', lang: 'en' },
  { q: 'İş deneyimi var mı', first: 'experience', lang: 'tr' },
  { q: 'where has he worked', first: 'experience', lang: 'en' },
  { q: 'expereince', first: 'experience', lang: 'en' },
  { q: 'deneyimm', first: 'experience', lang: 'tr' },
  { q: 'CV indir', first: 'experience', lang: 'tr' },
  { q: 'resume pls', first: 'experience', lang: 'en' },

  // Job detail
  { q: "KPMG'de ne yaptı?", first: 'job_detail', lang: 'tr' },
  { q: 'What did he do at KPMG?', first: 'job_detail', lang: 'en' },
  { q: 'TUA Astro Hackathon', first: 'job_detail' },
  { q: 'TUA hackathonunda ne yaptı?', first: 'job_detail', lang: 'tr' },
  { q: 'What did he do at the TUA hackathon?', first: 'job_detail', lang: 'en' },
  { q: "İNÜFEST'te kaçıncı oldu?", first: 'job_detail', lang: 'tr', not: ['project_detail'] },
  { q: 'Hangi yarışmalara katıldı?', first: 'job_detail', lang: 'tr' },
  { q: 'Which competitions did he join?', first: 'job_detail', lang: 'en' },
  { q: 'ödülü var mı', first: 'job_detail', lang: 'tr' },
  { q: 'Did he win any awards?', first: 'job_detail', lang: 'en' },
  { q: 'Takım arkadaşları kim?', first: 'job_detail', lang: 'tr' },
  { q: 'Who are his teammates?', first: 'job_detail', lang: 'en' },
  { q: 'sertifikası var mı', first: 'job_detail', lang: 'tr' },
  { q: 'TrOCR', first: 'tech_usage' },
  { q: 'hackathon', first: 'job_detail' },
  { q: 'İNÜ-SKOP ekibinde rolü ne', first: 'project_detail', lang: 'tr', not: ['job_detail'] },

  // Education
  { q: 'Nerede okuyor?', first: 'education', lang: 'tr' },
  { q: 'Hangi üniversitede?', first: 'education', lang: 'tr' },
  { q: 'Where does he study?', first: 'education', lang: 'en' },
  { q: 'Eğitimi', first: 'education', lang: 'tr' },
  { q: 'Ne zaman mezun oluyor?', first: 'education', lang: 'tr' },
  { q: 'When does he graduate?', first: 'education', lang: 'en' },
  { q: 'kaçıncı sınıf', first: 'education', lang: 'tr' },
  { q: 'What did he study?', first: 'education', lang: 'en' },
  { q: 'Hangi dersleri aldı', first: 'education', lang: 'tr' },

  // Hobbies
  { q: 'Hobileri neler?', first: 'hobbies', lang: 'tr' },
  { q: 'What are his hobbies?', first: 'hobbies', lang: 'en' },
  { q: 'Okçuluk', first: 'hobbies', lang: 'tr' },
  { q: 'Boş zamanlarında ne yapıyor', first: 'hobbies', lang: 'tr' },
  { q: 'what does he do for fun', first: 'hobbies', lang: 'en' },
  { q: 'archery', first: 'hobbies', lang: 'en' },

  // Location
  { q: 'Nerede yaşıyor?', first: 'location', lang: 'tr' },
  { q: 'Where is he based?', first: 'location', lang: 'en' },
  { q: 'Saat kaç orada', first: 'location', lang: 'tr' },
  { q: 'what time zone', first: 'location', lang: 'en' },
  { q: 'Uzaktan çalışabilir mi', first: 'availability', lang: 'tr' },

  // Availability
  { q: 'İş arıyor mu?', first: 'availability', lang: 'tr' },
  { q: 'Is he open to work?', first: 'availability', lang: 'en', not: ['projects'] },
  { q: 'Freelance çalışır mı?', first: 'availability', lang: 'tr' },
  { q: 'Is he available for hire?', first: 'availability', lang: 'en' },
  { q: 'Stajyer arıyoruz, uygun mu', first: 'availability', lang: 'tr' },

  // Strengths
  { q: 'Neden birlikte çalışmalıyız?', first: 'strengths', lang: 'tr' },
  { q: 'Why work together?', first: 'strengths', lang: 'en' },
  { q: 'Güçlü yönleri neler?', first: 'strengths', lang: 'tr' },
  { q: 'strengths', first: 'strengths', lang: 'en' },
  { q: 'Why should we hire him?', first: 'strengths', lang: 'en' },
  { q: 'Ekip çalışmasına yatkın mı?', first: 'strengths', lang: 'tr' },
  { q: 'Neden ben?', first: 'strengths', lang: 'tr' },

  // Not shared
  { q: 'Kaç yaşında?', first: 'not_shared', lang: 'tr' },
  { q: 'How old is he?', first: 'not_shared', lang: 'en' },
  { q: 'Maaş beklentisi ne', first: 'not_shared', lang: 'tr' },
  { q: 'İngilizcesi nasıl?', first: 'not_shared', lang: 'tr' },
  { q: 'Hangi dilleri konuşuyor?', first: 'not_shared', lang: 'tr' },
  { q: 'What languages does he speak?', first: 'not_shared', lang: 'en' },
  { q: 'telefon numarası', first: 'not_shared', lang: 'tr' },

  // Contact
  { q: 'GitHub adresi', first: 'contact_social', lang: 'tr' },
  { q: 'linkedin', first: 'contact_social' },
  { q: 'İletişim bilgileri', first: 'contact_social', lang: 'tr' },
  { q: 'How can I contact him?', first: 'contact_social', lang: 'en' },
  { q: 'e-posta adresi ne', first: 'contact_social', lang: 'tr' },
  { q: 'linkdin', first: 'contact_social' },

  // Mail and guestbook
  { q: 'Mail gönder', first: 'mail', lang: 'tr' },
  { q: 'İş teklifi yapmak istiyorum', first: 'mail', lang: 'tr' },
  { q: 'I want to send him an email', first: 'mail', lang: 'en' },
  { q: 'Yorum bırak', first: 'guestbook', lang: 'tr', not: ['notes'] },
  { q: 'yorum yap', first: 'guestbook', lang: 'tr', not: ['notes'] },
  { q: 'yorum yapmak istiyorum', first: 'guestbook', lang: 'tr', not: ['notes'] },
  { q: 'Yorum yapabilir miyim?', first: 'guestbook', lang: 'tr', not: ['notes'] },
  { q: 'yorum yazmak istiyorum', first: 'guestbook', lang: 'tr', not: ['notes'] },
  { q: 'I want to write a comment', first: 'guestbook', lang: 'en', not: ['notes'] },
  { q: 'yorumlar', first: 'notes', lang: 'tr', not: ['guestbook'] },
  { q: 'Yorumları göster', first: 'notes', lang: 'tr', not: ['guestbook'] },
  { q: 'ziyaretçi yorumları', first: 'notes', lang: 'tr', not: ['guestbook'] },
  { q: 'Ziyaretçiler ne yazmış?', first: 'notes', lang: 'tr', not: ['guestbook'] },
  { q: 'yapılan yorumlar', first: 'notes', lang: 'tr', not: ['guestbook'] },
  { q: 'show me the comments', first: 'notes', lang: 'en', not: ['guestbook'] },
  { q: 'comments', first: 'notes', lang: 'en', not: ['guestbook'] },
  { q: 'Riverpod nerede kullandı?', first: 'tech_usage', lang: 'tr' },
  { q: 'Hugging Face', first: 'tech_usage' },
  { q: 'leave a note', first: 'guestbook', lang: 'en' },
  { q: 'Adım Ayşe, harika bir site!', first: 'guestbook', lang: 'tr' },

  // Combined
  { q: 'Projeleri ve deneyimi', first: 'projects', lang: 'tr', also: ['experience'] },
  { q: 'Fissio and his experience', first: 'project_detail', lang: 'en', also: ['experience'] },

  { q: 'Mustafa', first: 'about_stack' },
  { q: 'Golang biliyor mu', first: 'tech_usage', lang: 'tr' },
  { q: 'nasıl iletişime geçebilirim', first: 'contact_social', lang: 'tr', not: ['mail'] },
  { q: 'Merhaba, projeleri neler?', first: 'projects', lang: 'tr', not: ['greeting'] },
  { q: 'C# biliyor mu', first: 'tech_usage', lang: 'tr' },
  { q: 'Hangi şirkette staj yaptı', first: 'experience', lang: 'tr' },
  { q: 'sezgen ve fissio farkı', first: 'project_detail', lang: 'tr' },
  { q: 'go', first: 'none' },
  { q: 'iletisme geç', first: 'contact_social', not: ['mail'] },
  { q: 'deneyimlerni', first: 'experience' },
  { q: 'Mustafa nerelidir', first: 'location' },

  // Unknown: no match, but should produce suggestions
  { q: 'asdfgh', first: 'none' },
  { q: 'hava nasıl', first: 'none' },
]
