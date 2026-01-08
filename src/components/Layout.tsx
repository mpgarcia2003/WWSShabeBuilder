
import React, { useState } from 'react';
import { Menu, Search, ShoppingCart, Instagram, Twitter, Facebook, Lock, ShieldCheck, CreditCard, X, Home, Settings, Phone, BookOpen, Globe } from 'lucide-react';
import { useLanguage } from '../LanguageContext';
import { COMPANY_NAME } from '../constants';

interface LayoutProps {
  children: React.ReactNode;
  cartCount: number;
  swatchCount: number;
  onOpenCart: () => void;
  onOpenSwatches: () => void;
  currentPage: string;
  onNavigate: (page: string, params?: Record<string, any>) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, cartCount, swatchCount, onOpenCart, onOpenSwatches, currentPage, onNavigate }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { t, toggleLanguage, language } = useLanguage();
  
  const handleMobileNavigate = (page: string) => {
    onNavigate(page);
    setIsMobileMenuOpen(false);
    window.scrollTo(0, 0);
  };

  const handleFooterLink = (path: string) => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    onNavigate('landing', { path });
  }

  // Dynamic Footer Sections using translation
  const footerSections = {
    [t('footer.shopByType')]: [
      { text: 'Blackout Shades', path: '/shades/blackout-roller-shades' },
      { text: 'Light Filtering Shades', path: '/shades/light-filtering-roller-shades' },
      { text: 'Solar Shades', path: '/shades/solar-screen-shades' },
      { text: 'Motorized Shades', path: '/shades/motorized-smart-shades' },
      { text: 'Cellular Shades', path: '/shades/cellular-honeycomb-shades' },
      { text: 'Room Darkening Shades', path: '/shades/room-darkening-shades' }
    ],
    [t('footer.shopByRoom')]: [
      { text: 'Bedroom Shades', path: '/rooms/bedroom-window-shades' },
      { text: 'Living Room Shades', path: '/rooms/living-room-shades' },
      { text: 'Kitchen Shades', path: '/rooms/kitchen-window-treatments' },
      { text: 'Bathroom Privacy', path: '/rooms/bathroom-window-shades' },
      { text: 'Office/Zoom Shades', path: '/rooms/home-office-shades' },
      { text: 'Nursery Blackout', path: '/rooms/nursery-blackout-shades' }
    ],
    [t('footer.learn')]: [
      { text: 'Measuring Guide', path: '/guides/how-to-measure-windows' },
      { text: 'Shade Calculator', path: '/tools/shade-price-calculator' },
      { text: 'Fabric Samples', path: '/free-fabric-samples' },
      { text: 'Installation Videos', path: '/installation/video-guides' },
      { text: 'Energy Savings Guide', path: '/guides/energy-savings-window-shades' },
      { text: 'Child Safety Info', path: '/safety/child-safe-window-shades' }
    ],
    [t('footer.company')]: [
      { text: 'Reviews', path: '/reviews' },
      { text: 'About Us', path: '/about' },
      { text: 'Warranty', path: '/warranty-guarantee' },
      { text: 'Commercial/Bulk', path: '/commercial' },
      { text: 'Become an Installer', path: '/installers/join' },
      { text: 'Affiliate Program', path: '/partners/affiliate' }
    ]
  };

  return (
    <div className="min-h-screen flex flex-col font-sans bg-white text-slate-900 relative">
      
      {/* Navigation */}
      <header className={`sticky top-0 z-[60] transition-colors duration-300 border-b ${currentPage === 'builder' || currentPage === 'home' ? 'bg-white border-gray-200 text-slate-900' : 'bg-white border-gray-200 text-slate-900'}`}>
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsMobileMenuOpen(true)} 
              className="lg:hidden text-slate-900 p-2 -ml-2 hover:bg-gray-100 rounded-full transition-colors"
              aria-label="Open Menu"
            >
               <Menu size={24} />
            </button>
            <button onClick={() => onNavigate('builder')} className="text-xl font-bold tracking-tight">
              World Wide <span className="text-indigo-600">Shades</span>.
            </button>
          </div>
          
          <nav className="hidden md:flex gap-8 text-sm font-medium">
            <button onClick={() => onNavigate('builder')} className={`hover:text-indigo-600 transition-colors ${currentPage === 'builder' || currentPage === 'home' ? 'text-indigo-600 font-bold' : 'text-slate-600'}`}>
              {t('nav.visualizer')}
            </button>
            <button onClick={() => onNavigate('blogs')} className={`hover:text-indigo-600 transition-colors ${currentPage === 'blogs' ? 'text-indigo-600 font-bold' : 'text-slate-600'}`}>
              {t('nav.inspiration')}
            </button>
             <button onClick={() => onNavigate('contact')} className={`hover:text-indigo-600 transition-colors ${currentPage === 'contact' ? 'text-indigo-600 font-bold' : 'text-slate-600'}`}>
              {t('nav.contact')}
            </button>
          </nav>
          
          <div className="flex items-center gap-2 md:gap-4">
            {/* Click to Call - Visible on Tablet+ */}
            <a href="tel:+18446742716" className="hidden lg:flex items-center gap-2 text-sm font-bold text-slate-700 hover:text-indigo-600 transition-colors mr-2">
                <Phone size={16} /> (844) 674-2716
            </a>

            {/* Language Switcher - Desktop */}
            <button 
                onClick={toggleLanguage}
                className="hidden md:flex items-center gap-1.5 text-slate-600 hover:text-indigo-600 font-bold text-xs mr-2 border border-gray-200 px-2 py-1 rounded transition-colors"
                title="Change Language"
            >
                <Globe size={14} />
                {language === 'en' ? 'ES' : 'EN'}
            </button>

            {currentPage !== 'builder' && currentPage !== 'home' && <Search className="w-5 h-5 text-slate-400 hidden md:block" />}
            
            <button 
              onClick={onOpenSwatches} 
              className="relative px-4 py-2 rounded-full transition-colors bg-slate-100 hover:bg-slate-200 text-slate-900 flex items-center gap-2"
              title="Order Free Swatches"
            >
               <span className="font-bold text-xs hidden sm:inline">{t('nav.swatches')}</span>
               <span className="font-bold text-xs sm:hidden">Swatches</span>
               {swatchCount > 0 && (
                 <span className="absolute -top-1 -right-1 bg-slate-800 text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full animate-in zoom-in font-bold">
                   {swatchCount}
                 </span>
               )}
            </button>

            <button onClick={onOpenCart} className="relative p-2 rounded-full transition-colors hover:bg-gray-100">
               <ShoppingCart className="w-6 h-6 text-slate-700" />
               {cartCount > 0 && (
                 <span className="absolute top-0 right-0 bg-indigo-600 text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full animate-in zoom-in font-bold">
                   {cartCount}
                 </span>
               )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-[100] bg-slate-900/50 backdrop-blur-sm lg:hidden">
           <div className="absolute inset-y-0 left-0 w-[80%] max-w-sm bg-white shadow-2xl animate-in slide-in-from-left duration-300 flex flex-col">
              <div className="p-5 border-b border-gray-100 flex justify-between items-center">
                 <span className="text-xl font-bold">{t('nav.menu')}</span>
                 <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 hover:bg-gray-100 rounded-full"><X size={24} /></button>
              </div>
              <div className="p-6 space-y-6 flex-1 overflow-y-auto">
                 {/* Prominent Phone Number at TOP of Menu */}
                 <a href="tel:+18446742716" className="flex items-center gap-4 text-lg font-bold text-indigo-700 p-4 bg-indigo-50 border border-indigo-100 rounded-xl mb-6 justify-center shadow-sm">
                    <Phone size={24} className="fill-indigo-600 text-indigo-600" /> (844) 674-2716
                 </a>

                 <nav className="flex flex-col gap-4">
                    <button onClick={() => handleMobileNavigate('builder')} className="flex items-center gap-4 text-lg font-medium text-slate-700 p-2 hover:bg-gray-50 rounded-lg">
                       <Settings size={20} /> {t('nav.visualizer')}
                    </button>
                    <button onClick={() => handleMobileNavigate('blogs')} className="flex items-center gap-4 text-lg font-medium text-slate-700 p-2 hover:bg-gray-50 rounded-lg">
                       <BookOpen size={20} /> {t('nav.inspiration')}
                    </button>
                    <button onClick={() => handleMobileNavigate('contact')} className="flex items-center gap-4 text-lg font-medium text-slate-700 p-2 hover:bg-gray-50 rounded-lg">
                       <Phone size={20} /> {t('nav.contact')}
                    </button>
                 </nav>
                 
                 <div className="pt-6 border-t border-gray-100">
                    <h4 className="font-bold text-sm text-slate-400 mb-3 uppercase tracking-wider">Collections</h4>
                    <div className="flex flex-col gap-3 text-slate-600">
                        <button onClick={() => { handleFooterLink('/shades/blackout-roller-shades'); setIsMobileMenuOpen(false); }} className="text-left">Blackout Shades</button>
                        <button onClick={() => { handleFooterLink('/shades/light-filtering-roller-shades'); setIsMobileMenuOpen(false); }} className="text-left">Light Filtering</button>
                        <button onClick={() => { handleFooterLink('/shades/motorized-smart-shades'); setIsMobileMenuOpen(false); }} className="text-left">Motorized</button>
                    </div>
                 </div>
              </div>
              <div className="p-6 bg-gray-50 border-t border-gray-100 flex flex-col gap-6">
                 <button onClick={toggleLanguage} className="flex items-center gap-2 text-slate-600 font-bold justify-center bg-white p-3 rounded-lg border border-gray-200 shadow-sm">
                    <Globe size={18} /> {t('actions.changeLanguage')}
                 </button>
                 <div className="flex gap-6 justify-center text-slate-400">
                    <button onClick={() => window.open('https://instagram.com', '_blank')} className="hover:text-indigo-600"><Instagram size={24} /></button>
                    <button onClick={() => window.open('https://twitter.com', '_blank')} className="hover:text-indigo-600"><Twitter size={24} /></button>
                    <button onClick={() => window.open('https://facebook.com', '_blank')} className="hover:text-indigo-600"><Facebook size={24} /></button>
                 </div>
              </div>
           </div>
           <div className="absolute inset-0 -z-10" onClick={() => setIsMobileMenuOpen(false)} />
        </div>
      )}

      <main className="flex-1 w-full">
        {children}
      </main>

      {currentPage !== 'builder' && currentPage !== 'home' && (
        <footer className="bg-slate-900 text-white pt-20 pb-10 border-t border-slate-800">
          <div className="max-w-7xl mx-auto px-6">
             
             {/* Press Logos */}
             <div className="pb-12 border-b border-slate-800 mb-12 flex flex-wrap justify-center gap-8 md:gap-16 opacity-40 grayscale hover:grayscale-0 transition-all duration-500">
                <div className="text-xl font-serif font-bold">VOGUE</div>
                <div className="text-xl font-serif font-bold">ArchDigest</div>
                <div className="text-xl font-serif font-bold">Forbes</div>
                <div className="text-xl font-serif font-bold">HOUZZ</div>
                <div className="text-xl font-serif font-bold">TechCrunch</div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 mb-12">
                <div className="space-y-6 lg:col-span-1">
                   <h3 className="text-2xl font-bold tracking-tight">World Wide <span className="text-indigo-500">Shades</span>.</h3>
                   <p className="text-slate-400 text-sm leading-relaxed max-w-xs">
                      {t('footer.slogan')}
                   </p>
                   <div className="flex gap-4 text-slate-400">
                      <button onClick={() => window.open('https://instagram.com', '_blank')} className="hover:text-white cursor-pointer"><Instagram size={20} /></button>
                      <button onClick={() => window.open('https://twitter.com', '_blank')} className="hover:text-white cursor-pointer"><Twitter size={20} /></button>
                      <button onClick={() => window.open('https://facebook.com', '_blank')} className="hover:text-white cursor-pointer"><Facebook size={20} /></button>
                   </div>
                </div>
                
                {Object.entries(footerSections).map(([title, links]) => (
                  <div key={title}>
                    <h4 className="font-bold mb-4">{title}</h4>
                    <ul className="space-y-3 text-sm text-slate-400">
                      {links.map((link) => (
                        <li key={link.path}>
                          <button onClick={() => handleFooterLink(link.path)} className="hover:text-white text-left transition-colors">
                            {link.text}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
             </div>
             
             {/* Trust Badges */}
             <div className="py-8 border-t border-slate-800 flex flex-wrap justify-center gap-6 md:gap-12 text-slate-500 text-xs font-medium uppercase tracking-wider mb-4">
                <div className="flex items-center gap-2">
                   <button 
                     onClick={() => onNavigate('admin')} 
                     className="hover:text-white hover:underline transition-all flex items-center gap-2 cursor-pointer"
                     title="Go to Admin Dashboard"
                   >
                      <Lock size={16} /> {t('footer.secure')}
                   </button>
                </div>
                <div className="flex items-center gap-2">
                   <ShieldCheck size={16} /> {t('footer.warranty')}
                </div>
                <div className="flex items-center gap-2">
                   <CreditCard size={16} /> {t('footer.financing')}
                </div>
             </div>

             <div className="pt-8 border-t border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-500">
                <div className="flex items-center gap-4">
                    <p>&copy; {new Date().getFullYear()} {COMPANY_NAME}, Inc. {t('footer.rights')}</p>
                    <button 
                        onClick={toggleLanguage}
                        className="flex items-center gap-1.5 text-slate-400 hover:text-white transition-colors bg-slate-800 px-3 py-1 rounded-full"
                    >
                        <Globe size={12} /> {t('actions.changeLanguage')}
                    </button>
                </div>
                <div className="flex gap-6">
                   <button onClick={() => handleFooterLink('/privacy')} className="hover:text-white">{t('footer.privacy')}</button>
                   <button onClick={() => handleFooterLink('/terms')} className="hover:text-white">{t('footer.terms')}</button>
                </div>
             </div>
          </div>
        </footer>
      )}
    </div>
  );
};

export default Layout;
