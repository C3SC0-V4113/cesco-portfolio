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
  },
} as const satisfies Messages;

export const messages: Record<Locale, Messages> = { es, en };
