export type Locale = 'es' | 'en';

export const locales = ['es', 'en'] as const satisfies readonly Locale[];

export const defaultLocale: Locale = 'es';

export const es = {
  meta: {
    title: 'Francisco Valle · Desarrollador web',
    description:
      'Soy Francisco, desarrollador web. Desde la página que presenta tu negocio hasta el sistema con el que lo administras, lo construyo con el mismo cuidado.',
    ogImageAlt: 'Francisco Valle, desarrollador web.',
  },
  chrome: {
    skipLink: 'Saltar al contenido',
    homeLink: 'Francisco Valle, inicio',
    mainNavLabel: 'Principal',
    nav: {
      work: 'Trabajo',
      how: 'Cómo trabajo',
      about: 'Sobre mí',
    },
    startCta: 'Empezar un proyecto',
    languageLabel: 'Idioma',
    languageNames: {
      es: 'Español',
      en: 'English',
    },
    theme: {
      toDark: 'Cambiar a tema oscuro',
      toLight: 'Cambiar a tema claro',
    },
    footerNavLabel: 'Enlaces',
    checkpointLinkLabel: 'Cesco, mi blog de videojuegos Checkpoint',
  },
  home: {
    availability: 'Disponible para proyectos fuera de mi horario laboral',
    titleLines: ['Sitios y sistemas', 'que se ven bien', 'y no fallan.'],
    lede: 'Soy Francisco, desarrollador web. Desde la página que presenta tu negocio hasta el sistema con el que lo administras, lo construyo con el mismo cuidado.',
    workCta: 'Ver mi trabajo',
    work: {
      title: 'Trabajo seleccionado',
      allLink: 'Todo el trabajo',
    },
    how: {
      eyebrow: 'Cómo trabajo',
      titleLines: ['Cada proyecto es distinto.', 'La forma de llevarlo, no.'],
      link: 'Ver el proceso completo',
      steps: [
        {
          title: 'Entender',
          body: 'Me cuentas qué quieres lograr y qué tienes. Hago preguntas hasta tener claro el problema, no solo la pantalla.',
        },
        {
          title: 'Proponer',
          body: 'Te envío una propuesta con alcance, etapas y bocetos. Nada se construye sin que lo hayas visto.',
        },
        {
          title: 'Construir',
          body: 'Entregas que puedes revisar en cada etapa, con pruebas en lo que no puede fallar y decisiones documentadas.',
        },
        {
          title: 'Acompañar',
          body: 'Publicamos juntos y sigo disponible para ajustes, mantenimiento y lo que venga después.',
        },
      ],
    },
    cta: {
      title: '¿Tienes un proyecto en mente?',
      body: 'Cuéntame de qué trata en cinco pasos. Te escribo para conocerlo y después te envío una propuesta.',
    },
  },
  work: {
    meta: {
      title: 'Trabajo · Francisco Valle',
      description:
        'Proyectos propios, de la idea al código. En cada uno cuento qué resolví y cómo.',
    },
    eyebrow: 'Trabajo',
    titleLines: ['Lo que he', 'construido.'],
    lede: 'Proyectos propios, de la idea al código. En cada uno cuento qué resolví y cómo.',
    projectCount: { one: 'proyecto', other: 'proyectos' },
    inProgressCount: 'en desarrollo',
    gridTitle: 'Todos los proyectos',
    cta: {
      title: '¿Tu proyecto podría ser el siguiente?',
      body: 'Cuéntame de qué trata en cinco pasos. Te escribo para conocerlo y después te envío una propuesta.',
    },
  },
  project: {
    ownProject: 'Proyecto propio',
    inProgress: 'En desarrollo',
    viewCase: 'Ver caso',
    breadcrumbLabel: 'Ruta',
    chaptersLabel: 'Capítulos del caso',
    facts: {
      role: 'Rol',
      stack: 'Stack',
      infra: 'Infraestructura',
      links: 'Enlaces',
    },
    liveLink: 'Sitio',
    repoLink: 'Código',
    screenshotsLabel: 'Capturas del proyecto',
    nextLabel: 'Siguiente proyecto',
    nextAction: 'Ver proyecto',
    draft: 'borrador',
  },
} as const;

type Localized<T> = T extends readonly unknown[]
  ? { [Key in keyof T]: Localized<T[Key]> }
  : T extends object
    ? { [Key in keyof T]: Localized<T[Key]> }
    : string;

export type Messages = Localized<typeof es>;

export const en = {
  meta: {
    title: 'Francisco Valle · Web developer',
    description:
      "I'm Francisco, a web developer. From the page that introduces your business to the system you run it with, I build everything with the same care.",
    ogImageAlt: 'Francisco Valle, web developer.',
  },
  chrome: {
    skipLink: 'Skip to content',
    homeLink: 'Francisco Valle, home',
    mainNavLabel: 'Main',
    nav: {
      work: 'Work',
      how: 'How I work',
      about: 'About',
    },
    startCta: 'Start a project',
    languageLabel: 'Language',
    languageNames: {
      es: 'Español',
      en: 'English',
    },
    theme: {
      toDark: 'Switch to dark theme',
      toLight: 'Switch to light theme',
    },
    footerNavLabel: 'Links',
    checkpointLinkLabel: 'Cesco, my Checkpoint video game blog',
  },
  home: {
    availability: 'Available for projects outside my working hours',
    titleLines: ['Sites and systems', 'that look good', "and don't break."],
    lede: "I'm Francisco, a web developer. From the page that introduces your business to the system you run it with, I build everything with the same care.",
    workCta: 'See my work',
    work: {
      title: 'Selected work',
      allLink: 'All work',
    },
    how: {
      eyebrow: 'How I work',
      titleLines: ['Every project is different.', "The way I run it isn't."],
      link: 'See the full process',
      steps: [
        {
          title: 'Understand',
          body: 'You tell me what you want to achieve and what you already have. I ask questions until the problem is clear, not just the screen.',
        },
        {
          title: 'Propose',
          body: "I send you a proposal with scope, stages and sketches. Nothing gets built before you've seen it.",
        },
        {
          title: 'Build',
          body: "Work you can review at every stage, with tests on what can't fail and decisions written down.",
        },
        {
          title: 'Support',
          body: 'We launch together, and I stay available for adjustments, maintenance and whatever comes next.',
        },
      ],
    },
    cta: {
      title: 'Have a project in mind?',
      body: "Tell me about it in five steps. I'll reach out to learn more, then send you a proposal.",
    },
  },
  work: {
    meta: {
      title: 'Work · Francisco Valle',
      description:
        'My own projects, from idea to code. For each one I explain what I solved and how.',
    },
    eyebrow: 'Work',
    titleLines: ["What I've", 'built.'],
    lede: 'My own projects, from idea to code. For each one I explain what I solved and how.',
    projectCount: { one: 'project', other: 'projects' },
    inProgressCount: 'in progress',
    gridTitle: 'All projects',
    cta: {
      title: 'Could your project be next?',
      body: "Tell me about it in five steps. I'll reach out to learn more, then send you a proposal.",
    },
  },
  project: {
    ownProject: 'Personal project',
    inProgress: 'In progress',
    viewCase: 'View case',
    breadcrumbLabel: 'Breadcrumb',
    chaptersLabel: 'Case chapters',
    facts: {
      role: 'Role',
      stack: 'Stack',
      infra: 'Infrastructure',
      links: 'Links',
    },
    liveLink: 'Live site',
    repoLink: 'Code',
    screenshotsLabel: 'Project screenshots',
    nextLabel: 'Next project',
    nextAction: 'View project',
    draft: 'draft',
  },
} as const satisfies Messages;

export const messages: Record<Locale, Messages> = { es, en };
