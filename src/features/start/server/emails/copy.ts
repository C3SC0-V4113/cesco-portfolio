import type { AssetOption, ProjectType } from '@/features/start/shared/start-schema';
import type { Locale } from '@/i18n/messages';

/**
 * Email copy. It lives with the templates rather than in `src/i18n/messages.ts`
 * because it is never rendered on the site; the option labels match the
 * wizard's.
 */
export type SummaryField =
  'projectType' | 'business' | 'audience' | 'currentSite' | 'assets' | 'notes' | 'goal';

interface EmailCopy {
  projectTypes: Record<ProjectType, string>;
  assets: Record<AssetOption, string>;
  notSpecified: string;
  /** Labels for the owner, who reads about the visitor. */
  fields: {
    projectType: string;
    business: string;
    audience: string;
    currentSite: string;
    assets: string;
    notes: string;
    goal: string;
    name: string;
    email: string;
    locale: string;
    id: string;
  };
  localeNames: Record<Locale, string>;
  owner: {
    subject: (name: string, projectType: string) => string;
    heading: string;
    intro: string;
    replyHint: string;
  };
  visitor: {
    /** The same rows addressed to the visitor, as the wizard summary words them. */
    fields: Record<SummaryField, string>;
    subject: string;
    greeting: (name: string) => string;
    body: string;
    summaryHeading: string;
    noReplyHint: string;
    signature: string;
  };
}

export const emailCopy: Record<Locale, EmailCopy> = {
  es: {
    projectTypes: {
      new: 'Algo nuevo',
      improve: 'Mejorar lo que ya tengo',
      organize: 'Ordenar cómo trabajamos',
      unsure: 'Todavía no lo sé',
    },
    assets: {
      brand: 'Logo y colores',
      copy: 'Textos',
      media: 'Fotos o videos',
      domain: 'Dominio',
      integrations: 'Sistemas que conectar',
      nothing: 'Nada todavía',
    },
    notSpecified: 'Sin indicar',
    fields: {
      projectType: 'Tiene en mente',
      business: 'Su proyecto',
      audience: 'Lo usará',
      currentSite: 'Sitio actual',
      assets: 'Tiene',
      notes: 'Algo más',
      goal: 'Debe lograr',
      name: 'Nombre',
      email: 'Correo',
      locale: 'Idioma',
      id: 'Referencia',
    },
    localeNames: { es: 'Español', en: 'Inglés' },
    owner: {
      subject: (name, projectType) => `Nueva solicitud de ${name}: ${projectType}`,
      heading: 'Nueva solicitud desde el sitio',
      intro: 'Alguien completó el formulario de Empezar un proyecto.',
      replyHint: 'Responde a este correo para escribirle directamente.',
    },
    visitor: {
      fields: {
        projectType: 'Tienes en mente',
        business: 'Tu proyecto',
        audience: 'Lo usará',
        currentSite: 'Sitio actual',
        assets: 'Tienes',
        notes: 'Algo más',
        goal: 'Debe lograr',
      },
      subject: 'Recibí tu proyecto',
      greeting: (name) => `Hola, ${name}:`,
      body: 'Gracias por contarme de tu proyecto. Te escribo para conocerlo y, con eso, te envío una propuesta pensada para él.',
      summaryHeading: 'Esto es lo que me enviaste:',
      noReplyHint: 'Si quieres agregar algo, responde a este correo.',
      signature: 'Francisco Valle',
    },
  },
  en: {
    projectTypes: {
      new: 'Something new',
      improve: 'Improve what I have',
      organize: 'Organize how we work',
      unsure: "I don't know yet",
    },
    assets: {
      brand: 'Logo and colors',
      copy: 'Copy',
      media: 'Photos or videos',
      domain: 'Domain',
      integrations: 'Systems to connect',
      nothing: 'Nothing yet',
    },
    notSpecified: 'Not specified',
    fields: {
      projectType: 'Has in mind',
      business: 'Their project',
      audience: 'Who will use it',
      currentSite: 'Current site',
      assets: 'Has',
      notes: 'Anything else',
      goal: 'It should achieve',
      name: 'Name',
      email: 'Email',
      locale: 'Language',
      id: 'Reference',
    },
    localeNames: { es: 'Spanish', en: 'English' },
    owner: {
      subject: (name, projectType) => `New inquiry from ${name}: ${projectType}`,
      heading: 'New inquiry from the site',
      intro: 'Someone completed the Start a project form.',
      replyHint: 'Reply to this email to write to them directly.',
    },
    visitor: {
      fields: {
        projectType: 'You have in mind',
        business: 'Your project',
        audience: 'Who will use it',
        currentSite: 'Current site',
        assets: 'You have',
        notes: 'Anything else',
        goal: 'It should achieve',
      },
      subject: 'I got your project',
      greeting: (name) => `Hi ${name},`,
      body: "Thanks for telling me about your project. I'll reach out to learn about it and, with that, send you a proposal made for it.",
      summaryHeading: 'This is what you sent me:',
      noReplyHint: 'If you want to add anything, just reply to this email.',
      signature: 'Francisco Valle',
    },
  },
};
