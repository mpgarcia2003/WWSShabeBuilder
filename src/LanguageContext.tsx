
import React, { createContext, useState, useContext, ReactNode } from 'react';

type Language = 'en' | 'es';

interface LanguageContextType {
  language: Language;
  toggleLanguage: () => void;
  t: (key: string) => string;
}

const translations = {
  en: {
    "nav.visualizer": "Visualizer",
    "nav.inspiration": "Inspiration",
    "nav.contact": "Contact",
    "nav.swatches": "Free Swatches",
    "nav.menu": "Menu",
    "footer.shopByType": "Shop by Type",
    "footer.shopByRoom": "Shop by Room",
    "footer.learn": "Learn",
    "footer.company": "Company",
    "footer.rights": "All rights reserved.",
    "footer.privacy": "Privacy Policy",
    "footer.terms": "Terms of Service",
    "footer.slogan": "Pioneering the future of interior design with AI and Computer Vision.",
    "footer.secure": "SSL Secure Checkout",
    "footer.warranty": "Lifetime Warranty",
    "footer.financing": "Financing Available",
    "actions.changeLanguage": "Español",
    "actions.langCode": "ES"
  },
  es: {
    "nav.visualizer": "Visualizador",
    "nav.inspiration": "Inspiración",
    "nav.contact": "Contacto",
    "nav.swatches": "Muestras Gratis",
    "nav.menu": "Menú",
    "footer.shopByType": "Compra por Tipo",
    "footer.shopByRoom": "Compra por Habitación",
    "footer.learn": "Aprende",
    "footer.company": "Compañía",
    "footer.rights": "Todos los derechos reservados.",
    "footer.privacy": "Política de Privacidad",
    "footer.terms": "Términos de Servicio",
    "footer.slogan": "Pioneros en el futuro del diseño de interiores con IA y visión por computadora.",
    "footer.secure": "Pago Seguro SSL",
    "footer.warranty": "Garantía de Por Vida",
    "footer.financing": "Financiamiento Disponible",
    "actions.changeLanguage": "English",
    "actions.langCode": "EN"
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('en');

  const toggleLanguage = () => {
    setLanguage((prev) => (prev === 'en' ? 'es' : 'en'));
  };

  const t = (key: string): string => {
    // @ts-ignore
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
