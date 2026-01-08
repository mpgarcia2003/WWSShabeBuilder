import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Contact from './pages/Contact';
import Builder from './pages/Builder';
import Admin from './pages/Admin';
import Blogs from './pages/Blogs';
import ProductLanding from './pages/ProductLanding';
import PriceSheet from './pages/PriceSheet';
import CheckoutDrawer from './components/CheckoutDrawer';
import { CartItem, Fabric } from './types';
import { initAnalytics, trackEvent } from './utils/analytics';
import { getLandingData } from './data/landingContent';
import { getSavedCart, persistCart, getSavedSwatches, persistSwatches } from './utils/storage';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState('builder');
  const [currentPath, setCurrentPath] = useState('/'); 
  const [activeArticleId, setActiveArticleId] = useState<string | null>(null);
  
  const [cart, setCart] = useState<CartItem[]>(() => {
    try { return getSavedCart(); } catch(e) { return []; }
  });
  const [swatches, setSwatches] = useState<Fabric[]>(() => {
    try { return getSavedSwatches(); } catch(e) { return []; }
  });
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    initAnalytics();

    const handleLocationChange = () => {
      const path = window.location.pathname;
      const params = new URLSearchParams(window.location.search);
      
      const pageParam = params.get('page');
      const articleParam = params.get('article');

      if (pageParam) {
        setCurrentPage(pageParam === 'home' ? 'builder' : pageParam);
        if (articleParam) setActiveArticleId(articleParam);
      } else {
        if (path === '/' || path === '/index.html' || path === '/builder') {
          setCurrentPage('builder');
        } else if (path === '/contact') {
          setCurrentPage('contact');
        } else if (path === '/blogs') {
          setCurrentPage('blogs');
        } else if (path === '/admin') {
          setCurrentPage('admin');
        } else if (
          path.startsWith('/shades/') || 
          path.startsWith('/solutions/') || 
          path.startsWith('/rooms/') ||
          path.startsWith('/guides/') ||
          path.startsWith('/free-fabric-samples')
        ) {
          setCurrentPage('landing');
        } else {
          setCurrentPage('builder');
        }
      }
      setCurrentPath(path);
    };

    handleLocationChange();
    window.addEventListener('popstate', handleLocationChange);
    return () => window.removeEventListener('popstate', handleLocationChange);
  }, []);

  useEffect(() => { persistCart(cart); }, [cart]);
  useEffect(() => { persistSwatches(swatches); }, [swatches]);

  const navigate = (page: string, extraParams?: Record<string, string>) => {
    let url = page === 'builder' || page === 'home' ? '/' : `/${page}`;
    if (page === 'landing' && extraParams?.path) url = extraParams.path;
    
    setCurrentPage(page === 'home' ? 'builder' : page);
    setCurrentPath(url);
    setActiveArticleId(extraParams?.article || null);

    try { window.history.pushState({}, '', url); } catch (e) {}
    window.scrollTo(0, 0);
    trackEvent('page_view', { page_path: url });
  };

  const addToCart = (item: CartItem) => {
    setCart(prev => [...prev, item]);
    setIsCartOpen(true);
    trackEvent('add_to_cart', { currency: 'USD', value: item.totalPrice });
  };

  const addToSwatches = (fabric: Fabric) => {
    setSwatches(prev => {
      if (!prev.find(s => s.id === fabric.id)) {
        trackEvent('add_to_swatches', { fabric_id: fabric.id });
        return [...prev, fabric];
      }
      return prev;
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const removeSwatch = (id: string) => {
    setSwatches(prev => prev.filter(s => s.id !== id));
  };

  const updateCartItem = (id: string, updates: Partial<CartItem>) => {
    setCart(prev => prev.map(item => item.id === id ? { ...item, ...updates } : item));
  };

  const landingData = currentPage === 'landing' ? getLandingData(currentPath) : null;

  return (
    <Layout 
      cartCount={cart.length} 
      swatchCount={swatches.length}
      onOpenCart={() => setIsCartOpen(true)}
      onOpenSwatches={() => setIsCartOpen(true)}
      currentPage={currentPage}
      onNavigate={navigate}
    >
      {currentPage === 'landing' && landingData && <ProductLanding data={landingData} onNavigate={navigate} />}
      {currentPage === 'contact' && <Contact />}
      {currentPage === 'blogs' && <Blogs onNavigate={navigate} activeArticleId={activeArticleId} />}
      {(currentPage === 'builder' || currentPage === 'home') && (
         <div className="h-[calc(100vh-64px)]">
            <Builder addToCart={addToCart} addToSwatches={addToSwatches} swatches={swatches} />
         </div>
      )}
      {currentPage === 'admin' && <Admin onNavigate={navigate} />}

      <CheckoutDrawer 
        isOpen={isCartOpen} 
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        swatches={swatches}
        onRemoveItem={removeFromCart}
        onRemoveSwatch={removeSwatch}
        onUpdateItem={updateCartItem}
        onClearCart={() => setCart([])}
        onClearSwatches={() => setSwatches([])}
        onNavigate={navigate}
      />
    </Layout>
  );
};

export default App;