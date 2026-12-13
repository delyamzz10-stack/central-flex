export type Locale = "pt" | "en" | "es";

export const DEFAULT_LOCALE: Locale = "pt";
export const SUPPORTED_LOCALES: readonly Locale[] = ["pt", "en", "es"];

export interface Dictionary {
  brand: {
    name: string;
    subtitle: string;
    protectedFooter: string;
  };
  nav: {
    howItWorks: string;
    offers: string;
    myOrders: string;
    account: string;
    admin: string;
    logout: string;
    hello: string;
    demoBanner: string;
  };
  common: {
    loading: string;
    empty: string;
    error: string;
    retry: string;
    back: string;
    save: string;
    cancel: string;
    close: string;
    perItem: string;
    fromPrice: string;
    male: string;
    female: string;
    all: string;
  };
  auth: {
    loginEyebrow: string;
    loginTitle: string;
    loginSubtitle: string;
    registerEyebrow: string;
    registerTitle: string;
    registerSubtitle: string;
    emailLabel: string;
    passwordLabel: string;
    confirmPasswordLabel: string;
    fullNameLabel: string;
    phoneLabel: string;
    forgotPassword: string;
    signIn: string;
    signInGoogle: string;
    signUpGoogle: string;
    createFreeAccount: string;
    createAccount: string;
    alreadyHaveAccount: string;
    orDivider: string;
    dataProtectedNotice: string;
    allowlistError: string;
  };
  home: {
    eyebrow: string;
    titlePrefix: string;
    titleHighlight: string;
    subtitle: string;
    foundationReady: string;
    foundationDesc: string;
    nextMilestones: string;
    viewCatalogPreview: string;
    viewAdminPreview: string;
  };
}
