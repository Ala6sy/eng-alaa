import type { LangCode } from './translations';
import type { NavSnapshot } from './siteRoutes';
import { buildShareUrl, navToPath } from './siteRoutes';

const ORIGIN = 'https://eng-alaa.com';

const SAME_AS = [
  'https://www.linkedin.com/in/alaa-almasri',
  'https://www.behance.net/ala999777',
  'https://eng-alaa.com/profile.html',
];

function setMeta(name: string, content: string, attr: 'name' | 'property' = 'name') {
  if (typeof document === 'undefined') return;
  let el = document.querySelector(`meta[${attr}="${name}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.content = content;
}

function setLink(rel: string, href: string) {
  if (typeof document === 'undefined') return;
  let el = document.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.rel = rel;
    document.head.appendChild(el);
  }
  el.href = href;
}

function setJsonLd(id: string, data: object) {
  if (typeof document === 'undefined') return;
  let el = document.getElementById(id) as HTMLScriptElement | null;
  if (!el) {
    el = document.createElement('script');
    el.id = id;
    el.type = 'application/ld+json';
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify(data);
}

export interface SeoContext {
  portal: NavSnapshot['portal'];
  lang: LangCode;
  nav?: Partial<NavSnapshot>;
  webProjectTitle?: string;
  gfxProjectTitle?: string;
  articleTitle?: string;
}

function pageSeo(ctx: SeoContext): { title: string; description: string; type?: string } {
  const { portal, lang, webProjectTitle, gfxProjectTitle, articleTitle } = ctx;
  const nameAr = 'م. علاء أحمد المصري';
  const nameEn = 'Alaa Ahmad Almasri';

  if (portal === 'about') {
    return lang === 'ar'
      ? { title: `السيرة الذاتية | ${nameAr}`, description: 'سيرة مهنية تفاعلية — هندسة زراعية، تصميم هندسي وبرمجة. تحميل PDF بالعربية والإنجليزية والألمانية.' }
      : lang === 'de'
        ? { title: `Lebenslauf | ${nameEn}`, description: 'Interaktiver Lebenslauf — Agrartechnik, Design und Softwareentwicklung. PDF auf Arabisch, Englisch und Deutsch.' }
        : { title: `CV & Resume | ${nameEn}`, description: 'Interactive CV — agricultural engineering, design and software development. PDF in Arabic, English and German.' };
  }
  if (portal === 'agri') {
    const extra = articleTitle ? ` — ${articleTitle}` : '';
    return lang === 'ar'
      ? { title: `الهندسة الزراعية والبيوتكنولوجي | ${nameAr}${extra}`, description: 'مقالات زراعية، مكتبة كتب، تشخيص نباتي، تقارير موسمية وتحليل تربة — علاء أحمد المصري، الإمارات.' }
      : lang === 'de'
        ? { title: `Agrartechnik & Biotechnologie | ${nameEn}${extra}`, description: 'Agrarartikel, Bücher, Pflanzendiagnose, Saisonberichte und Bodenanalyse — Alaa Ahmad Almasri, UAE.' }
        : { title: `Agricultural Engineering | ${nameEn}${extra}`, description: 'Agri articles, library, plant diagnostics, seasonal reports and soil analysis — Alaa Ahmad Almasri, UAE.' };
  }
  if (portal === 'graphics') {
    const extra = gfxProjectTitle ? ` — ${gfxProjectTitle}` : '';
    return lang === 'ar'
      ? { title: `التصاميم الهندسية والمطبوعات وCNC | ${nameAr}${extra}`, description: 'معرض تصاميم لاندسكيب ومعماري وداخلي، مطبوعات، هوية بصرية، نماذج ثلاثية الأبعاد وملفات تصنيع CNC.' }
      : lang === 'de'
        ? { title: `Design, Druck & CNC | ${nameEn}${extra}`, description: 'Portfolio für Landschafts-, Architektur- und Innendesign, Print, Branding, 3D und CNC-Fertigungsdateien.' }
        : { title: `Design, Print & CNC | ${nameEn}${extra}`, description: 'Landscape, architectural and interior design, print, branding, 3D models and CNC manufacturing files.' };
  }
  if (portal === 'software') {
    const extra = webProjectTitle ? ` — ${webProjectTitle}` : '';
    return lang === 'ar'
      ? { title: `تطوير المواقع والتطبيقات | ${nameAr}${extra}`, description: 'مشاريع ويب وتطبيقات وأكشاك تفاعلية ولوحات إدارة — React وPHP وFlutter. أمثلة: رصيد العائلة، مدينتي، كاربيت.' }
      : lang === 'de'
        ? { title: `Web- & App-Entwicklung | ${nameEn}${extra}`, description: 'Websites, Apps, Kioske und Admin-Dashboards — React, PHP, Flutter. Projekte wie Family Balance, Res-City, Carbit.' }
        : { title: `Web & App Development | ${nameEn}${extra}`, description: 'Websites, apps, interactive kiosks and admin dashboards — React, PHP, Flutter. Projects include Family Balance, Res-City, Carbit.' };
  }
  if (portal === 'cv') {
    return lang === 'ar'
      ? { title: `محرك السيرة الذاتية A4 | ${nameAr}`, description: 'إنشاء وتصدير سيرة ذاتية احترافية بصيغة PDF.' }
      : { title: `CV export A4 | ${nameEn}`, description: 'Build and export a professional CV as PDF.' };
  }
  if (portal === 'admin') {
    return { title: 'Admin', description: 'Site administration' };
  }
  return lang === 'ar'
    ? { title: `${nameAr} | مواقع وتطبيقات وتصميم ثلاثي الأبعاد والهندسة الزراعية`, description: 'أنا علاء أحمد المصري، مهندس زراعي ومصمّم ومطوّر برمجيات في الإمارات. أطوّر مواقع وتطبيقات وأكشاكاً تفاعلية، وأصمّم نماذج ثلاثية الأبعاد وملفات CNC، وأرشد مشاريع الطلاب.' }
    : lang === 'de'
      ? { title: `${nameEn} | Web, Apps, 3D-Design & Agrartechnik`, description: 'Agraringenieur, Designer und Softwareentwickler in den VAE — Websites, Apps, Kioske, 3D/CNC und Studienprojekt-Betreuung.' }
      : { title: `${nameEn} | Web, Apps, 3D Design & Agricultural Engineering`, description: 'Agricultural engineer, designer and software developer in the UAE — websites, apps, kiosks, 3D/CNC files and student project mentoring.' };
}

export function applySiteSeo(ctx: SeoContext) {
  if (typeof document === 'undefined') return;
  const { title, description } = pageSeo(ctx);
  const nav: NavSnapshot = { portal: ctx.portal || 'home', ...ctx.nav };
  const path = navToPath(nav);
  const canonical = `${ORIGIN}${path === '/' ? '/' : path}`;
  const shareUrl = buildShareUrl(nav).replace(/^https?:\/\/[^/]+/, ORIGIN);

  document.title = title;
  document.documentElement.lang = ctx.lang;
  document.documentElement.dir = ctx.lang === 'ar' ? 'rtl' : 'ltr';

  setMeta('description', description);
  setMeta('og:title', title, 'property');
  setMeta('og:description', description, 'property');
  setMeta('og:url', shareUrl, 'property');
  setMeta('og:type', 'website', 'property');
  setMeta('og:image', `${ORIGIN}/opengraph.jpg`, 'property');
  setMeta('twitter:card', 'summary_large_image');
  setMeta('twitter:title', title);
  setMeta('twitter:description', description);
  setLink('canonical', canonical);

  setJsonLd('site-jsonld-person', {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: 'Alaa Ahmad Almasri',
    alternateName: ['علاء أحمد المصري', 'م. علاء أحمد المصري', 'Eng. Alaa Ahmad Almasri'],
    url: `${ORIGIN}/`,
    telephone: '+971561534995',
    email: 'ala1990999@gmail.com',
    jobTitle: ctx.lang === 'ar'
      ? 'مهندس زراعي ومصمم ومطور برمجيات'
      : 'Agricultural engineer, designer and software developer',
    knowsAbout: [
      'Web development', 'Mobile applications', 'Interactive kiosks',
      '3D modeling', 'CNC manufacturing', 'LED displays',
      'Agricultural engineering', 'Student project mentoring',
    ],
    workLocation: { '@type': 'Place', name: 'United Arab Emirates' },
    sameAs: SAME_AS,
  });

  if (ctx.portal === 'home') {
    setJsonLd('site-jsonld-profile', {
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      url: `${ORIGIN}/`,
      inLanguage: ['ar', 'en', 'de'],
      mainEntity: { '@type': 'Person', name: 'Alaa Ahmad Almasri', url: `${ORIGIN}/profile.html` },
    });
  } else {
    const el = document.getElementById('site-jsonld-profile');
    if (el) el.remove();
  }

  if (ctx.portal === 'software' && ctx.webProjectTitle) {
    setJsonLd('site-jsonld-creative', {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: ctx.webProjectTitle,
      author: { '@type': 'Person', name: 'Alaa Ahmad Almasri' },
      url: shareUrl,
    });
  } else {
    const el = document.getElementById('site-jsonld-creative');
    if (el) el.remove();
  }
}

export function socialLinkLabel(icon: string, url: string, lang: LangCode): string {
  const i = icon.toLowerCase();
  const u = url.toLowerCase();
  if (i.includes('phone') || u.startsWith('tel:')) {
    return lang === 'ar' ? 'اتصال هاتفي' : lang === 'de' ? 'Anrufen' : 'Phone call';
  }
  if (i.includes('envelope') || u.startsWith('mailto:')) {
    return lang === 'ar' ? 'بريد إلكتروني' : lang === 'de' ? 'E-Mail' : 'Email';
  }
  if (i.includes('whatsapp') || u.includes('wa.me')) {
    return lang === 'ar' ? 'واتساب' : 'WhatsApp';
  }
  if (i.includes('linkedin')) return 'LinkedIn';
  if (i.includes('behance')) return 'Behance';
  if (i.includes('github')) return 'GitHub';
  if (i.includes('instagram')) return 'Instagram';
  if (i.includes('facebook')) return 'Facebook';
  return lang === 'ar' ? 'تواصل' : lang === 'de' ? 'Kontakt' : 'Contact';
}

export function homeWhatsAppUrl(lang: LangCode): string {
  const text =
    lang === 'ar'
      ? 'مرحباً م. علاء، أود مناقشة مشروع معك.\nنوع المشروع: \nالفكرة باختصار: \nالموعد المتوقع: '
      : lang === 'de'
        ? 'Hallo Alaa, ich möchte ein Projekt mit Ihnen besprechen.\nArt: \nIdee: \nZeitplan: '
        : 'Hello Alaa, I would like to discuss a project.\nType: \nIdea: \nTimeline: ';
  return `https://wa.me/971561534995?text=${encodeURIComponent(text)}`;
}

const FEATURED_WEB_IDS = ['18irpai', 'zqdfifv', 'qzmvnx4'];

export function sortWebProjectsForDisplay<T extends { id: string }>(projects: T[]): T[] {
  const rank = new Map(FEATURED_WEB_IDS.map((id, idx) => [id, idx]));
  return [...projects].sort((a, b) => {
    const ra = rank.has(a.id) ? rank.get(a.id)! : 1000;
    const rb = rank.has(b.id) ? rank.get(b.id)! : 1000;
    if (ra !== rb) return ra - rb;
    return 0;
  });
}