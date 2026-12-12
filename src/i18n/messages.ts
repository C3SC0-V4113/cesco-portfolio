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
  how: {
    meta: {
      title: 'Cómo trabajo · Francisco Valle',
      description:
        'Un proceso claro, de la primera llamada a lo que viene después. No necesitas saber de tecnología para empezar.',
    },
    eyebrow: 'Cómo trabajo',
    titleLines: ['Un proceso claro,', 'de la primera llamada', 'a lo que viene después.'],
    lede: 'No necesitas saber de tecnología para empezar. Necesitas saber qué quieres lograr. Del resto me encargo yo, y te explico cada decisión.',
    phasesTitle: 'Las cuatro fases',
    deliverableLabel: 'Recibes:',
    phases: [
      {
        title: 'Entender',
        body: 'Una conversación para conocer tu negocio, lo que ya tienes y lo que quieres lograr. Pregunto mucho al principio para no adivinar después.',
        deliverable:
          'Un resumen de lo que entendí, para confirmar que vamos en la misma dirección.',
      },
      {
        title: 'Proponer',
        body: 'Defino el alcance, lo divido en etapas y preparo los primeros bocetos. Si algo no te convence, lo cambiamos aquí, que es cuando cuesta menos.',
        deliverable: 'Una propuesta con lo que incluye cada etapa, su costo y los bocetos.',
      },
      {
        title: 'Construir',
        body: 'Trabajo por etapas que puedes abrir y revisar. Lo que no puede fallar lleva pruebas, y las decisiones importantes quedan escritas.',
        deliverable: 'Avances que puedes probar y notas claras de cada decisión.',
      },
      {
        title: 'Acompañar',
        body: 'Publicamos juntos. Después sigo disponible para ajustes, mantenimiento y lo que tu proyecto necesite más adelante.',
        deliverable: 'Tu sitio o sistema en línea, con acceso a todo lo que es tuyo.',
      },
    ],
    expect: {
      title: 'Lo que puedes esperar',
      items: [
        {
          title: 'Hablo claro',
          body: 'Sin jerga. Si una decisión técnica te afecta, te explico qué cambia para ti.',
        },
        {
          title: 'Nada sin que lo veas',
          body: 'Cada etapa empieza con algo que puedes revisar antes de construirlo.',
        },
        {
          title: 'Lo tuyo es tuyo',
          body: 'Dominio, código y accesos quedan a tu nombre desde el principio.',
        },
      ],
    },
    faq: {
      title: 'Preguntas frecuentes',
      items: [
        {
          question: '¿Cuánto cuesta?',
          answer:
            'Depende de lo que necesites. Después de conocer tu proyecto te envío una propuesta con el alcance y el costo de cada etapa, sin compromiso.',
        },
        {
          question: '¿Cuánto tarda?',
          answer:
            'También depende del alcance. La propuesta incluye un calendario por etapas, y cada etapa termina con algo que puedes revisar.',
        },
        {
          question: 'Ya tengo un sitio o un sistema. ¿Puedes trabajar sobre él?',
          answer:
            'Sí. Primero lo reviso para entender cómo está hecho y te digo qué conviene mejorar, mantener o reemplazar.',
        },
        {
          question: '¿Cuándo trabajas en mi proyecto?',
          answer:
            'Trabajo a tiempo completo como desarrollador, y tomo proyectos propios fuera de mi horario laboral. En la propuesta acordamos un calendario realista y cómo nos comunicamos.',
        },
        {
          question: '¿Qué pasa después de publicar?',
          answer:
            'Sigo disponible para ajustes y mantenimiento. Lo acordamos en la propuesta para que sepas qué incluye.',
        },
      ],
    },
    cta: {
      title: '¿Empezamos por entender tu proyecto?',
      body: 'Cuéntame de qué trata en cinco pasos. Es la primera fase, y no te compromete a nada.',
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
  how: {
    meta: {
      title: 'How I work · Francisco Valle',
      description:
        "A clear process, from the first call to what comes after. You don't need to know about technology to get started.",
    },
    eyebrow: 'How I work',
    titleLines: ['A clear process,', 'from the first call', 'to what comes after.'],
    lede: "You don't need to know about technology to get started. You need to know what you want to achieve. I'll handle the rest, and explain every decision.",
    phasesTitle: 'The four phases',
    deliverableLabel: 'You get:',
    phases: [
      {
        title: 'Understand',
        body: "A conversation to get to know your business, what you already have and what you want to achieve. I ask a lot at the start so I don't have to guess later.",
        deliverable: "A summary of what I understood, to confirm we're heading the same way.",
      },
      {
        title: 'Propose',
        body: "I define the scope, split it into stages and prepare the first sketches. If something doesn't convince you, we change it here, when it costs the least.",
        deliverable: 'A proposal with what each stage includes, its cost and the sketches.',
      },
      {
        title: 'Build',
        body: "I work in stages you can open and review. What can't fail gets tests, and important decisions are written down.",
        deliverable: 'Progress you can try out, and clear notes on every decision.',
      },
      {
        title: 'Support',
        body: 'We launch together. Afterwards I stay available for adjustments, maintenance and whatever your project needs later on.',
        deliverable: "Your site or system live, with access to everything that's yours.",
      },
    ],
    expect: {
      title: 'What you can expect',
      items: [
        {
          title: 'Plain talk',
          body: 'No jargon. If a technical decision affects you, I explain what changes for you.',
        },
        {
          title: "Nothing you haven't seen",
          body: "Every stage starts with something you can review before it's built.",
        },
        {
          title: "What's yours is yours",
          body: 'Domain, code and access are in your name from the start.',
        },
      ],
    },
    faq: {
      title: 'Frequently asked questions',
      items: [
        {
          question: 'How much does it cost?',
          answer:
            'It depends on what you need. Once I know your project, I send you a proposal with the scope and cost of each stage, with no commitment.',
        },
        {
          question: 'How long does it take?',
          answer:
            'That also depends on scope. The proposal includes a timeline by stage, and each stage ends with something you can review.',
        },
        {
          question: 'I already have a site or a system. Can you work on it?',
          answer:
            "Yes. First I review it to understand how it's built, and tell you what's worth improving, keeping or replacing.",
        },
        {
          question: 'When do you work on my project?',
          answer:
            "I work full time as a developer and take on projects outside my working hours. In the proposal we agree on a realistic timeline and how we'll keep in touch.",
        },
        {
          question: 'What happens after launch?',
          answer:
            "I stay available for adjustments and maintenance. We agree on it in the proposal so you know what's included.",
        },
      ],
    },
    cta: {
      title: 'Shall we start by understanding your project?',
      body: "Tell me about it in five steps. It's the first phase, and it doesn't commit you to anything.",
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
