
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
    "hero.title": "Custom Premium Window Shades Built for Your Home",
    "hero.subtitle": "Designer Fabrics. Expert Fit.",
    "hero.cta": "Build My Shade",
    "hero.consult": "Free Consultation",
    "home.magic.title": "See the Magic",
    "home.magic.desc": "Transform your space from dated blinds to modern designer shades in seconds.",
    "home.calc.title": "Luxury Shades. Fair Prices.",
    "home.calc.save": "You Save 42%",
    "home.calc.width": "Width",
    "home.calc.height": "Height",
    "home.calc.estimate": "Estimated Price",
    "builder.help": "Need Design Help?",
    "builder.total": "Estimated Total",
    "builder.add": "Add to Order",
    "builder.measure": "Book Measurement",
    "builder.shipping": "Ships Free in 3 Days",
    "step.1": "Window Shape",
    "step.2": "Type of Shades",
    "step.3": "Measurements",
    "step.4": "Material & Color",
    "step.5": "Mount Type",
    "step.6": "Control Type",
    "step.7": "Accessories",
    "step.8": "Quantity",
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
    "hero.title": "Persianas de Primera Calidad Hechas a Medida",
    "hero.subtitle": "Telas de Diseño. Ajuste Experto.",
    "hero.cta": "Crear mi Persiana",
    "hero.consult": "Consulta Gratuita",
    "home.magic.title": "Mira la Magia",
    "home.magic.desc": "Transforme su espacio de persianas anticuadas a persianas de diseño moderno en segundos.",
    "home.calc.title": "Persianas de Lujo. Precios Justos.",
    "home.calc.save": "Ahorras un 42%",
    "home.calc.width": "Ancho",
    "home.calc.height": "Altura",
    "home.calc.estimate": "Precio Estimado",
    "builder.help": "¿Necesitas ayuda?",
    "builder.total": "Total Estimado",
    "builder.add": "Añadir al pedido",
    "builder.measure": "Reservar Medición",
    "builder.shipping": "Envío gratis en 3 días",
    "step.1": "Forma de Ventana",
    "step.2": "Tipo de Persianas",
    "step.3": "Medidas",
    "step.4": "Material y Color",
    "step.5": "Tipo de Montaje",
    "step.6": "Tipo de Control",
    "step.7": "Accesorios",
    "step.8": "Cantidad",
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
