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
    /** Visible header label on narrow phones; must be the start of `startCta`. */
    startCtaShort: 'Empezar',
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
  about: {
    meta: {
      title: 'Sobre mí · Francisco Valle',
      description:
        'Ingeniero en Ciencias de la Computación y desarrollador fullstack en San Salvador, El Salvador. Mi fuerte es el frontend, con React y TypeScript.',
    },
    eyebrow: 'Sobre mí',
    titleLines: ['Hola, soy', 'Francisco.'],
    lede: 'Ingeniero en Ciencias de la Computación y desarrollador fullstack en San Salvador, El Salvador. Mi fuerte es el frontend, con React y TypeScript. Diseño y construyo sitios y sistemas, y cuido que funcionen igual de bien el primer día que un año después.',
    portrait: {
      alt: 'Francisco Valle',
      placeholder: 'Tu foto',
      placeholderLabel: 'Foto de Francisco (pendiente)',
    },
    bio: {
      title: 'Por qué hago esto',
      paragraphs: [
        'En 2019 entré a la Universidad Don Bosco a estudiar Ingeniería en Ciencias de la Computación, de la que me gradué en 2024. Desde el principio supe que lo mío era crear aplicaciones. Me enganché con la programación orientada a objetos y las estructuras de datos, y en el segundo año descubrí la web.',
        'Desde 2022 trabajo como desarrollador. Mi fuerte es el frontend web, pero he llevado proyectos fullstack, algunos completamente solo, y también he hecho aplicaciones móviles nativas. Eso me ayuda a entender un proyecto de punta a punta.',
        'Me importa que lo que construyo se vea bien en cualquier pantalla, que cualquiera pueda usarlo y que sea seguro. Por eso sigo aprendiendo, proyecto tras proyecto.',
      ],
    },
    timeline: {
      title: 'Trayectoria',
      items: [
        {
          when: '2019',
          title: 'Ciencias de la Computación',
          body: 'Entré a la Universidad Don Bosco y desde el primer día me gustó crear aplicaciones. Ahí aprendí programación orientada a objetos y estructuras de datos.',
        },
        {
          when: '2020',
          title: 'La web',
          body: 'En el segundo año empecé a desarrollar aplicaciones web, y desde entonces no he parado.',
        },
        {
          when: '2022',
          title: 'Desarrollador profesional',
          body: 'Desde mediados de 2022 trabajo en proyectos reales, primero para una empresa canadiense, en remoto desde El Salvador, con Gatsby, Next.js y TypeScript. Mi fuerte es el frontend web, con experiencia en apps móviles nativas y backend.',
        },
        {
          when: '2024',
          title: 'Ingeniero',
          body: 'Me gradué de Ingeniería en Ciencias de la Computación en la Universidad Don Bosco.',
        },
        {
          when: 'Ahora',
          title: 'Proyectos propios y en equipo',
          body: 'Trabajo como desarrollador fullstack en un estudio de diseño y desarrollo, y construyo proyectos propios como Checkpoint, mi blog con gestor propio.',
        },
      ],
    },
    stack: {
      title: 'Con qué trabajo',
      lede: 'Lo que uso en Checkpoint y en mis proyectos recientes, según lo que pida cada uno.',
    },
    outside: {
      eyebrow: 'Fuera del código',
      title: 'También escribo sobre videojuegos.',
      body: 'Como Cesco, publico análisis en Checkpoint y transmito en Twitch.',
      link: 'Ir a Checkpoint',
    },
    cta: {
      title: '¿Trabajamos juntos?',
      body: 'Cuéntame de qué trata tu proyecto en cinco pasos.',
    },
  },
  project: {
    ownProject: 'Proyecto propio',
    inProgress: 'En desarrollo',
    viewCase: 'Ver caso',
    /** Document title of a case page; `{title}` is the project name. */
    metaTitle: '{title} · Caso de estudio · Francisco Valle',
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
  notFound: {
    meta: {
      title: 'Página no encontrada · Francisco Valle',
      description: 'Esta página no existe o cambió de dirección.',
    },
    eyebrow: 'Error 404',
    titleLines: ['Esta página', 'no existe.'],
    lede: 'Puede que el enlace esté mal escrito o que la página haya cambiado de dirección. Desde aquí puedes volver al inicio o ver mi trabajo.',
    homeLink: 'Volver al inicio',
    workLink: 'Ver mi trabajo',
  },
  start: {
    meta: {
      title: 'Empezar un proyecto · Francisco Valle',
      description:
        'Cinco pasos cortos para entender tu proyecto. No necesitas saber de tecnología. Con esto te escribo para conocerlo y después te envío una propuesta.',
    },
    eyebrow: 'Empezar un proyecto',
    title: 'Cuéntame qué quieres construir',
    lede: 'Cinco pasos cortos para entender tu proyecto. No necesitas saber de tecnología. Con esto te escribo para conocerlo y después te envío una propuesta.',
    noscript:
      'Este formulario necesita JavaScript para funcionar. Actívalo en tu navegador y recarga la página.',
    formLabel: 'Cuéntame tu proyecto',
    progress: {
      /** `{step}` and `{total}` are replaced by the wizard. */
      step: 'Paso {step} de {total}',
      done: 'Listo',
    },
    draft: {
      saved: 'Borrador guardado en este navegador',
      restored: 'Retomaste tu borrador',
      discard: 'Descartar borrador',
    },
    nav: {
      back: 'Atrás',
      next: 'Continuar',
      submit: 'Enviar',
      submitting: 'Enviando…',
    },
    optional: '(opcional)',
    projectType: {
      title: '¿Qué tienes en mente?',
      hint: 'Elige lo más cercano. No tiene que ser exacto.',
      options: {
        new: { title: 'Algo nuevo', body: 'Empezar desde cero.' },
        improve: { title: 'Mejorar lo que ya tengo', body: 'Rediseñar, acelerar o ampliar.' },
        organize: {
          title: 'Ordenar cómo trabajamos',
          body: 'Clientes, ventas, procesos internos.',
        },
        unsure: { title: 'Todavía no lo sé', body: 'Lo vemos juntos.' },
      },
    },
    project: {
      title: 'Tu proyecto',
      business: '¿Qué hace tu negocio o proyecto?',
      audience: '¿Quién lo va a usar?',
      audienceHint: 'Por ejemplo: clientes que buscan tus servicios, tu equipo interno.',
      currentSite: 'Sitio actual, si existe',
      currentSitePlaceholder: 'https://',
    },
    assets: {
      title: '¿Qué tienes ya?',
      hint: 'Marca todo lo que aplique. Me ayuda a entender el tamaño del trabajo. «Nada todavía» quita las demás opciones.',
      options: {
        brand: 'Logo y colores',
        copy: 'Textos',
        media: 'Fotos o videos',
        domain: 'Dominio',
        integrations: 'Sistemas que conectar',
        nothing: 'Nada todavía',
      },
      notes: '¿Algo más que deba saber?',
    },
    goal: {
      title: '¿Qué debe lograr?',
      goal: 'Si todo sale bien, ¿qué cambia para ti?',
      hint: 'Por ejemplo: recibir más solicitudes, publicar cada semana sin ayuda, dejar de usar hojas de cálculo.',
    },
    contact: {
      title: 'Contacto y resumen',
      name: 'Tu nombre',
      email: 'Correo',
      honeypot: 'No escribas aquí',
      verification: {
        loading: 'Cargando verificación…',
        error: 'No se pudo cargar la verificación.',
        retry: 'Reintentar verificación',
      },
    },
    summary: {
      title: 'Revisa antes de enviar',
      edit: 'Editar',
      /** `{label}` is replaced by the row's label. */
      editLabel: 'Editar {label}',
      empty: 'Sin indicar',
      labels: {
        projectType: 'Tienes en mente',
        business: 'Tu proyecto',
        audience: 'Lo usará',
        currentSite: 'Sitio actual',
        assets: 'Tienes',
        goal: 'Debe lograr',
      },
    },
    submitError: {
      title: 'No se pudo enviar',
      body: 'Tus respuestas siguen aquí. Vuelve a intentarlo en un momento.',
      rateLimited: 'Hubo demasiados intentos seguidos. Espera un minuto y vuelve a intentarlo.',
      retry: 'Reintentar',
    },
    done: {
      title: 'Recibido',
      body: 'Gracias. Te escribo para conocer el proyecto y, con eso, te envío una propuesta pensada para él.',
      restart: 'Empezar de nuevo',
    },
    /** Validation messages, keyed by the codes `startSubmissionSchema` reports. */
    errors: {
      projectTypeRequired: 'Elige una opción para continuar. Si dudas, marca «Todavía no lo sé».',
      businessTooShort: 'Cuéntame en una o dos frases qué hace tu negocio.',
      businessTooLong: 'Resúmelo en menos de 2000 caracteres.',
      audienceTooLong: 'Resúmelo en menos de 500 caracteres.',
      currentSiteInvalid: 'Escribe la dirección completa, por ejemplo https://tusitio.com.',
      assetsInvalid: 'Elige solo entre las opciones de la lista.',
      notesTooLong: 'Resúmelo en menos de 2000 caracteres.',
      goalTooShort: 'Describe en una frase qué debería cambiar.',
      goalTooLong: 'Resúmelo en menos de 2000 caracteres.',
      nameRequired: 'Escribe tu nombre para saber cómo llamarte.',
      nameTooLong: 'Usa menos de 120 caracteres.',
      emailInvalid: 'Escribe un correo válido, por ejemplo nombre@dominio.com.',
      verificationRequired: 'Completa la verificación antes de enviar.',
      spamDetected: 'No pudimos enviar el formulario. Inténtalo de nuevo.',
      invalidCharacters: 'Quita los caracteres especiales o invisibles que pegaste.',
    },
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
    startCtaShort: 'Start',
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
  about: {
    meta: {
      title: 'About · Francisco Valle',
      description:
        'Computer Science engineer and fullstack developer in San Salvador, El Salvador. My strength is frontend, with React and TypeScript.',
    },
    eyebrow: 'About',
    titleLines: ["Hi, I'm", 'Francisco.'],
    lede: 'Computer Science engineer and fullstack developer in San Salvador, El Salvador. My strength is frontend, with React and TypeScript. I design and build sites and systems, and make sure they work as well on day one as they do a year later.',
    portrait: {
      alt: 'Francisco Valle',
      placeholder: 'Your photo',
      placeholderLabel: 'Photo of Francisco (pending)',
    },
    bio: {
      title: 'Why I do this',
      paragraphs: [
        'In 2019 I started Computer Science Engineering at Universidad Don Bosco, and I graduated in 2024. From the start I knew building applications was my thing. I got hooked on object-oriented programming and data structures, and in my second year I discovered the web.',
        "I've worked as a developer since 2022. My strength is frontend web, but I've led fullstack projects, some entirely on my own, and I've also built native mobile apps. That helps me understand a project end to end.",
        "I care that what I build looks good on any screen, that anyone can use it, and that it's secure. That's why I keep learning, project after project.",
      ],
    },
    timeline: {
      title: 'Journey',
      items: [
        {
          when: '2019',
          title: 'Computer Science',
          body: "I started at Universidad Don Bosco, and from day one I loved building applications. That's where I learned object-oriented programming and data structures.",
        },
        {
          when: '2020',
          title: 'The web',
          body: "In my second year I started building web applications, and I haven't stopped since.",
        },
        {
          when: '2022',
          title: 'Professional developer',
          body: "Since mid-2022 I've worked on real projects, first for a Canadian company, remotely from El Salvador, with Gatsby, Next.js and TypeScript. My strength is frontend web, with experience in native mobile apps and backend.",
        },
        {
          when: '2024',
          title: 'Engineer',
          body: 'I graduated in Computer Science Engineering from Universidad Don Bosco.',
        },
        {
          when: 'Now',
          title: 'Personal and team projects',
          body: 'I work as a fullstack developer at a design and development studio, and I build my own projects like Checkpoint, my blog with its own CMS.',
        },
      ],
    },
    stack: {
      title: 'What I work with',
      lede: 'What I use in Checkpoint and my recent projects, depending on what each one needs.',
    },
    outside: {
      eyebrow: 'Outside of code',
      title: 'I also write about video games.',
      body: 'As Cesco, I publish analyses on Checkpoint and stream on Twitch.',
      link: 'Go to Checkpoint',
    },
    cta: {
      title: 'Shall we work together?',
      body: 'Tell me about your project in five steps.',
    },
  },
  project: {
    ownProject: 'Personal project',
    inProgress: 'In progress',
    viewCase: 'View case',
    metaTitle: '{title} · Case study · Francisco Valle',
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
  notFound: {
    meta: {
      title: 'Page not found · Francisco Valle',
      description: "This page doesn't exist or has moved.",
    },
    eyebrow: 'Error 404',
    titleLines: ['This page', "doesn't exist."],
    lede: 'The link may be mistyped, or the page may have moved. From here you can go back home or see my work.',
    homeLink: 'Back to home',
    workLink: 'See my work',
  },
  start: {
    meta: {
      title: 'Start a project · Francisco Valle',
      description:
        "Five short steps to understand your project. You don't need to know about technology. With this, I'll reach out to learn more and then send you a proposal.",
    },
    eyebrow: 'Start a project',
    title: 'Tell me what you want to build',
    lede: "Five short steps to understand your project. You don't need to know about technology. With this, I'll reach out to learn more and then send you a proposal.",
    noscript: 'This form needs JavaScript to work. Turn it on in your browser and reload the page.',
    formLabel: 'Tell me about your project',
    progress: {
      step: 'Step {step} of {total}',
      done: 'Done',
    },
    draft: {
      saved: 'Draft saved in this browser',
      restored: 'You picked up your draft',
      discard: 'Discard draft',
    },
    nav: {
      back: 'Back',
      next: 'Continue',
      submit: 'Send',
      submitting: 'Sending…',
    },
    optional: '(optional)',
    projectType: {
      title: 'What do you have in mind?',
      hint: "Pick the closest one. It doesn't have to be exact.",
      options: {
        new: { title: 'Something new', body: 'Start from scratch.' },
        improve: { title: 'Improve what I have', body: 'Redesign, speed up or expand.' },
        organize: { title: 'Organize how we work', body: 'Clients, sales, internal processes.' },
        unsure: { title: "I don't know yet", body: "We'll figure it out together." },
      },
    },
    project: {
      title: 'Your project',
      business: 'What does your business or project do?',
      audience: 'Who will use it?',
      audienceHint: 'For example: clients looking for your services, your internal team.',
      currentSite: 'Current site, if there is one',
      currentSitePlaceholder: 'https://',
    },
    assets: {
      title: 'What do you already have?',
      hint: 'Check everything that applies. It helps me understand the size of the work. "Nothing yet" clears the other options.',
      options: {
        brand: 'Logo and colors',
        copy: 'Copy',
        media: 'Photos or videos',
        domain: 'Domain',
        integrations: 'Systems to connect',
        nothing: 'Nothing yet',
      },
      notes: 'Anything else I should know?',
    },
    goal: {
      title: 'What should it achieve?',
      goal: 'If everything goes well, what changes for you?',
      hint: 'For example: get more requests, publish every week without help, stop using spreadsheets.',
    },
    contact: {
      title: 'Contact and summary',
      name: 'Your name',
      email: 'Email',
      honeypot: 'Leave this empty',
      verification: {
        loading: 'Loading verification…',
        error: "The verification couldn't load.",
        retry: 'Retry verification',
      },
    },
    summary: {
      title: 'Review before sending',
      edit: 'Edit',
      editLabel: 'Edit {label}',
      empty: 'Not specified',
      labels: {
        projectType: 'You have in mind',
        business: 'Your project',
        audience: 'Who will use it',
        currentSite: 'Current site',
        assets: 'You have',
        goal: 'It should achieve',
      },
    },
    submitError: {
      title: "It couldn't be sent",
      body: 'Your answers are still here. Try again in a moment.',
      rateLimited: 'There were too many attempts in a row. Wait a minute and try again.',
      retry: 'Try again',
    },
    done: {
      title: 'Received',
      body: "Thanks. I'll reach out to learn about the project and, with that, send you a proposal made for it.",
      restart: 'Start over',
    },
    errors: {
      projectTypeRequired:
        'Pick an option to continue. If you\'re unsure, choose "I don\'t know yet".',
      businessTooShort: 'Tell me in a sentence or two what your business does.',
      businessTooLong: 'Keep it under 2000 characters.',
      audienceTooLong: 'Keep it under 500 characters.',
      currentSiteInvalid: 'Enter the full address, for example https://yoursite.com.',
      assetsInvalid: 'Choose only from the options in the list.',
      notesTooLong: 'Keep it under 2000 characters.',
      goalTooShort: 'Describe in one sentence what should change.',
      goalTooLong: 'Keep it under 2000 characters.',
      nameRequired: 'Write your name so I know what to call you.',
      nameTooLong: 'Use fewer than 120 characters.',
      emailInvalid: 'Enter a valid email, for example name@domain.com.',
      verificationRequired: 'Complete the verification before sending.',
      spamDetected: "We couldn't send the form. Please try again.",
      invalidCharacters: 'Remove the special or invisible characters you pasted.',
    },
  },
} as const satisfies Messages;

export const messages: Record<Locale, Messages> = { es, en };
