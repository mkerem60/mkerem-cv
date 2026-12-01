const shared = {
  draft: false,
  name: 'Mert Kerem Koçak',
  initials: 'MK',
  email: '',
  links: [{ label: 'GitHub', href: 'https://github.com/mkerem60' }],
};

const tr = {
  title: 'Yönetim Bilişim Sistemleri Öğrencisi · Boğaziçi Üniversitesi',
  location: 'İstanbul, Türkiye',
  availability: 'Staj fırsatlarına açık',
  summary:
    'Boğaziçi Üniversitesi Yönetim Bilişim Sistemleri 2. sınıf öğrencisiyim. Veri, yazılım ve ' +
    'iş süreçlerinin kesiştiği alanda kendimi geliştiriyorum. Bunun yanında bir giyim mağazasında ' +
    'çalışarak ekip içinde ve müşteriyle doğrudan iletişimde pratik kazanıyorum. İngilizce seviyem C1.',

  experience: [
    {
      role: 'Mağaza Ekibi',
      org: 'Giyim mağazası',
      period: '2025 — Günümüz',
      place: 'İstanbul',
      bullets: [
        'Müşteri karşılama ve ürün danışmanlığında doğrudan iletişim deneyimi kazanıyorum.',
        'Ekip içinde vardiya ve mağaza düzeni sorumluluğu alıyorum.',
      ],
    },
  ],

  projects: [
    {
      name: 'CV + Rehber',
      blurb:
        'Bu site: sıfır bağımlılıklı bir Node sunucusu, Gemini destekli bir rehber ve ' +
        'Render üzerinde ücretsiz deploy. Anahtar yokken de çalışan bir SSS modu var.',
      tech: ['Node.js', 'Gemini API', 'Render'],
      href: 'https://github.com/mkerem60',
    },
    {
      name: 'Diğer projeler',
      blurb: 'Ders ve kişisel projelerimin tamamı GitHub profilimde.',
      tech: [],
      href: 'https://github.com/mkerem60',
    },
  ],

  skills: [
    { group: 'Diller', items: ['JavaScript (temel)', 'SQL (temel)', 'Python (temel)'] },
    { group: 'Araçlar', items: ['Git', 'GitHub', 'VS Code', 'Excel'] },
    { group: 'İlgi alanları', items: ['Veri analizi', 'Ürün geliştirme', 'İş süreçleri'] },
  ],

  education: [
    {
      degree: 'Yönetim Bilişim Sistemleri, Lisans',
      school: 'Boğaziçi Üniversitesi',
      period: '2024 — Günümüz',
      note: '2. sınıf öğrencisi',
    },
  ],

  languages: [
    { name: 'Türkçe', level: 'Ana dil' },
    { name: 'İngilizce', level: 'C1' },
  ],

  chat: {
    greeting:
      "Merhaba. Ben Mert Kerem'in CV rehberiyim. Eğitim, deneyim veya projeler hakkında soru sorabilirsin.",
    suggestions: [
      'Neler yapıyor?',
      'Projeleri nerede?',
      'İngilizcesi ne seviyede?',
      'Nasıl iletişime geçerim?',
    ],
    fallback:
      "Bunu CV'de bulamadım. Eğitim, deneyim, projeler veya yetenekler hakkında sorabilirsin; " +
      "ayrıntılar için github.com/mkerem60.",
    faq: [
      {
        tags: ['selam', 'merhaba', 'hello', 'hey'],
        answer: 'Merhaba. Eğitim, deneyim, projeler veya yetenekler hakkında soru sorabilirsin.',
      },
      {
        tags: ['staj', 'intern'],
        answer:
          'Evet, staj fırsatlarına açık. Henüz bir staj deneyimi yok; iletişim için ' +
          'github.com/mkerem60 adresini kullanabilirsin.',
      },
      {
        tags: ['ingilizce', 'c1', 'english', 'dil seviye', 'yabancı dil'],
        answer: 'Türkçe ana dili, İngilizce seviyesi C1.',
      },
      {
        tags: ['iletişim', 'ulaş', 'contact', 'e-posta', 'email', 'mail'],
        answer: 'Kendisine GitHub üzerinden ulaşabilirsin: github.com/mkerem60',
      },
      {
        tags: ['proje', 'project', 'github'],
        answer:
          "CV'de bu site (CV + Rehber) yer alıyor. Ders ve kişisel projelerinin tamamı " +
          "GitHub'da: github.com/mkerem60",
      },
      {
        tags: ['yetenek', 'skill', 'araç', 'bildiği', 'stack', 'teknoloji'],
        answer:
          'Temel düzeyde JavaScript, SQL ve Python; araç olarak Git, GitHub, VS Code ve Excel. ' +
          'İlgi alanları veri analizi, ürün geliştirme ve iş süreçleri.',
      },
      {
        tags: ['eğitim', 'okul', 'üniversite', 'bölüm', 'okuyor', 'education', 'university', 'school'],
        answer:
          'Boğaziçi Üniversitesi Yönetim Bilişim Sistemleri lisans programında 2. sınıf öğrencisi; ' +
          '2024 yılında başladı.',
      },
      {
        tags: ['nerede yaşıyor', 'nereli', 'konum', 'istanbul', 'location', 'where does he live'],
        answer: "İstanbul'da yaşıyor.",
      },
      {
        tags: ['deneyim', 'tecrübe', 'çalışıyor', 'çalıştı', 'mağaza', 'experience', 'work'],
        answer:
          '2025 yılından beri bir giyim mağazasında çalışıyor (yaklaşık 1,5 yıl). Burada müşteri ' +
          'iletişimi, vardiya ve mağaza düzeni sorumluluğu alıyor. Henüz bir staj deneyimi yok.',
      },
      {
        tags: ['kim', 'kısaca', 'tanıt', 'hakkında', 'neler yap', 'ne yapıyor', 'what does', 'who is', 'about'],
        answer:
          'Mert Kerem Koçak, Boğaziçi Üniversitesi Yönetim Bilişim Sistemleri 2. sınıf öğrencisi. ' +
          'Veri, yazılım ve iş süreçleriyle ilgileniyor; İngilizcesi C1 seviyesinde.',
      },
    ],
  },
};

const en = {
  title: 'Management Information Systems Student · Boğaziçi University',
  location: 'Istanbul, Türkiye',
  availability: 'Open to internships',
  summary:
    'I am a second-year Management Information Systems student at Boğaziçi University, developing ' +
    'my skills where data, software and business processes meet. Alongside my studies I work at a ' +
    'clothing store, gaining hands-on experience in teamwork and direct customer communication. ' +
    'My English level is C1.',

  experience: [
    {
      role: 'Store Team Member',
      org: 'Clothing store',
      period: '2025 — Present',
      place: 'Istanbul',
      bullets: [
        'Gaining hands-on experience in customer service and product advice through direct communication.',
        'Taking responsibility for shifts and store organisation within the team.',
      ],
    },
  ],

  projects: [
    {
      name: 'CV + Guide',
      blurb:
        'This site: a zero-dependency Node server, a Gemini-powered guide and a free deployment ' +
        'on Render. It also has an FAQ mode that works without an API key.',
      tech: ['Node.js', 'Gemini API', 'Render'],
      href: 'https://github.com/mkerem60',
    },
    {
      name: 'Other projects',
      blurb: 'All of my course and personal projects are on my GitHub profile.',
      tech: [],
      href: 'https://github.com/mkerem60',
    },
  ],

  skills: [
    { group: 'Languages', items: ['JavaScript (basic)', 'SQL (basic)', 'Python (basic)'] },
    { group: 'Tools', items: ['Git', 'GitHub', 'VS Code', 'Excel'] },
    { group: 'Interests', items: ['Data analysis', 'Product development', 'Business processes'] },
  ],

  education: [
    {
      degree: 'Management Information Systems, BSc',
      school: 'Boğaziçi University',
      period: '2024 — Present',
      note: 'Second-year student',
    },
  ],

  languages: [
    { name: 'Turkish', level: 'Native' },
    { name: 'English', level: 'C1' },
  ],

  chat: {
    greeting:
      "Hi. I'm Mert Kerem's CV guide. Ask me about his education, experience or projects.",
    suggestions: [
      'What does he do?',
      'Where are his projects?',
      'What is his English level?',
      'How can I get in touch?',
    ],
    fallback:
      "I couldn't find that in the CV. You can ask about his education, experience, projects or " +
      'skills; for more, see github.com/mkerem60.',
    faq: [
      {
        tags: ['hello', 'hi', 'hey'],
        answer: 'Hi. Ask me about his education, experience, projects or skills.',
      },
      {
        tags: ['intern'],
        answer:
          'Yes, he is open to internship opportunities. He does not have an internship yet; ' +
          'you can reach him at github.com/mkerem60.',
      },
      {
        tags: ['english', 'language', 'c1'],
        answer: 'Turkish is his native language and his English level is C1.',
      },
      {
        tags: ['contact', 'email', 'reach', 'touch', 'get in touch'],
        answer: 'You can reach him on GitHub: github.com/mkerem60',
      },
      {
        tags: ['project', 'github', 'portfolio'],
        answer:
          'His CV features this site (CV + Guide). All of his course and personal projects ' +
          'are on GitHub: github.com/mkerem60',
      },
      {
        tags: ['skill', 'tool', 'stack', 'technology', 'know'],
        answer:
          'He works with JavaScript, SQL and Python at a basic level, and uses Git, GitHub, ' +
          'VS Code and Excel. His interests are data analysis, product development and business processes.',
      },
      {
        tags: ['education', 'university', 'school', 'study', 'student', 'degree'],
        answer:
          'He is a second-year Management Information Systems student at Boğaziçi University; ' +
          'he started in 2024.',
      },
      {
        tags: ['live', 'location', 'istanbul', 'based', 'where does he live'],
        answer: 'He lives in Istanbul, Türkiye.',
      },
      {
        tags: ['experience', 'work', 'job', 'store', 'retail'],
        answer:
          'He has worked at a clothing store since 2025 (about 1.5 years), gaining experience in ' +
          'customer communication, shifts and store organisation. He does not have an internship yet.',
      },
      {
        tags: ['who', 'about', 'what does', 'summary'],
        answer:
          'Mert Kerem Koçak is a second-year Management Information Systems student at Boğaziçi ' +
          'University. He is interested in data, software and business processes, and his English is C1.',
      },
    ],
  },
};

module.exports = { ...shared, defaultLang: 'tr', tr, en };
