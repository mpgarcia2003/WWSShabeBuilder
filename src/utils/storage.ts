
import { CartItem, Fabric, BlogPost, Coupon, EmailSettings, Order, Message } from '../types';
import { ALL_FABRICS } from '../constants';

// New Interface for Saved Designs
export interface SavedDesign {
  id: string;
  name: string;
  timestamp: number;
  config: any; // Using 'any' to avoid circular dependency issues with ShadeConfig, but structurally it matches
}

const ORDER_STORAGE_KEY = 'wws_orders_db';
const FABRIC_OVERRIDES_KEY = 'wws_fabric_overrides';
const ADDED_FABRICS_KEY = 'wws_added_fabrics';
const DELETED_FABRICS_KEY = 'wws_deleted_fabric_ids';
const SAVED_DESIGNS_KEY = 'wws_saved_designs';
const BLOG_STORAGE_KEY = 'wws_blog_posts';
const COUPON_STORAGE_KEY = 'wws_coupons';
const EMAIL_SETTINGS_KEY = 'wws_email_settings';
const CART_STORAGE_KEY = 'wws_cart_v1';
const SWATCHES_STORAGE_KEY = 'wws_swatches_v1';
const MESSAGES_STORAGE_KEY = 'wws_messages_db';

// --- MESSAGES (INBOX) ---

export const getMessages = (): Message[] => {
  try {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem(MESSAGES_STORAGE_KEY);
    if (!data) {
        // Seed some dummy messages if empty
        const dummy: Message[] = [
            { id: 'msg_1', type: 'contact', name: 'Alice Smith', email: 'alice@example.com', content: 'Do you ship to Canada?', status: 'unread', timestamp: Date.now() - 3600000 },
            { id: 'msg_2', type: 'chat', name: 'Visitor', email: 'N/A', content: 'I need help measuring my bay window.', status: 'read', timestamp: Date.now() - 86400000 },
        ];
        localStorage.setItem(MESSAGES_STORAGE_KEY, JSON.stringify(dummy));
        return dummy;
    }
    return JSON.parse(data);
  } catch (error) {
    console.error('Failed to load messages:', error);
    return [];
  }
};

export const saveMessage = (msg: Omit<Message, 'id' | 'timestamp' | 'status'>) => {
    const messages = getMessages();
    const newMessage: Message = {
        ...msg,
        id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        timestamp: Date.now(),
        status: 'unread'
    };
    const updated = [newMessage, ...messages];
    localStorage.setItem(MESSAGES_STORAGE_KEY, JSON.stringify(updated));
    return newMessage;
};

export const updateMessageStatus = (id: string, status: Message['status']) => {
    const messages = getMessages();
    const updated = messages.map(m => m.id === id ? { ...m, status } : m);
    localStorage.setItem(MESSAGES_STORAGE_KEY, JSON.stringify(updated));
    return updated;
};

export const deleteMessage = (id: string) => {
    const messages = getMessages();
    const updated = messages.filter(m => m.id !== id);
    localStorage.setItem(MESSAGES_STORAGE_KEY, JSON.stringify(updated));
    return updated;
};

// --- CART PERSISTENCE ---

export const getSavedCart = (): CartItem[] => {
  try {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem(CART_STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Failed to load cart:', error);
    return [];
  }
};

export const persistCart = (cart: CartItem[]) => {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch (error) {
    console.error('Failed to save cart:', error);
  }
};

export const getSavedSwatches = (): Fabric[] => {
  try {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem(SWATCHES_STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Failed to load swatches:', error);
    return [];
  }
};

export const persistSwatches = (swatches: Fabric[]) => {
  try {
    localStorage.setItem(SWATCHES_STORAGE_KEY, JSON.stringify(swatches));
  } catch (error) {
    console.error('Failed to save swatches:', error);
  }
};

// --- EMAIL SETTINGS ---

const defaultEmailSettings: EmailSettings = {
  serviceId: 'service_m9n45oo',
  publicKey: '8b2s8hObjmNngJm9Y',
  // Placeholder IDs to prevent initial failure if user hasn't configured admin yet.
  // User will eventually need to update these in the Admin panel.
  adminTemplateId: 'template_admin_notification', 
  customerTemplateId: 'template_order_confirmation', 
  adminEmail: 'hello@worldwideshades.com'
};

export const getEmailSettings = (): EmailSettings => {
  try {
    if (typeof window === 'undefined') return defaultEmailSettings;
    const data = localStorage.getItem(EMAIL_SETTINGS_KEY);
    if (!data) return defaultEmailSettings;
    
    const parsed = JSON.parse(data);
    return { ...defaultEmailSettings, ...parsed };
  } catch (error) {
    console.error('Failed to load email settings:', error);
    return defaultEmailSettings;
  }
};

export const saveEmailSettings = (settings: EmailSettings) => {
  localStorage.setItem(EMAIL_SETTINGS_KEY, JSON.stringify(settings));
};

// --- COUPONS ---

export const getCoupons = (): Coupon[] => {
  try {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem(COUPON_STORAGE_KEY);
    if (!data) {
       const defaultCoupon: Coupon = {
           id: 'default_1',
           code: 'WELCOME20',
           type: 'percent',
           value: 20,
           isActive: true
       };
       localStorage.setItem(COUPON_STORAGE_KEY, JSON.stringify([defaultCoupon]));
       return [defaultCoupon];
    }
    return JSON.parse(data);
  } catch (error) {
    console.error('Failed to load coupons:', error);
    return [];
  }
};

export const saveCoupon = (coupon: Coupon) => {
  const coupons = getCoupons();
  const existingIndex = coupons.findIndex(c => c.id === coupon.id);
  
  let updated;
  if (existingIndex >= 0) {
    updated = [...coupons];
    updated[existingIndex] = coupon;
  } else {
    updated = [coupon, ...coupons];
  }
  
  localStorage.setItem(COUPON_STORAGE_KEY, JSON.stringify(updated));
  return updated;
};

export const deleteCoupon = (id: string) => {
  const coupons = getCoupons();
  const updated = coupons.filter(c => c.id !== id);
  localStorage.setItem(COUPON_STORAGE_KEY, JSON.stringify(updated));
  return updated;
};

// --- BLOG POSTS ---

export const getBlogPosts = (): BlogPost[] => {
  try {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem(BLOG_STORAGE_KEY);
    if (!data) {
      const initialPosts = seedMockBlogs();
      return initialPosts;
    }
    return JSON.parse(data);
  } catch (error) {
    console.error('Failed to load blog posts:', error);
    return [];
  }
};

export const saveBlogPost = (post: BlogPost) => {
  const posts = getBlogPosts();
  const existingIndex = posts.findIndex(p => p.id === post.id);
  
  let updatedPosts;
  if (existingIndex >= 0) {
    updatedPosts = [...posts];
    updatedPosts[existingIndex] = post;
  } else {
    updatedPosts = [post, ...posts];
  }
  
  localStorage.setItem(BLOG_STORAGE_KEY, JSON.stringify(updatedPosts));
  return updatedPosts;
};

export const deleteBlogPost = (id: string) => {
  const posts = getBlogPosts();
  const updatedPosts = posts.filter(p => p.id !== id);
  localStorage.setItem(BLOG_STORAGE_KEY, JSON.stringify(updatedPosts));
  return updatedPosts;
};

const seedMockBlogs = (): BlogPost[] => {
  const mocks: BlogPost[] = [
    {
      id: 'trends-2025',
      title: "2025 Interior Trends: Why Texture is Everything",
      excerpt: "Minimalism is warming up. Discover why top designers are swapping flat surfaces for rich, tactile fabrics like boucle and woven woods.",
      image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4f9d?q=80&w=2070&auto=format&fit=crop",
      category: "Design Trends",
      author: "Sarah Jenkins",
      date: "Oct 12, 2024",
      readTime: "4 min read",
      content: `For years, "sleek" and "smooth" were the watchwords of modern interior design. But as we move into 2025, the pendulum is swinging back towards warmth, comfort, and most importantly—texture.\n\nThe Death of the 'Flat' Wall\nHomeowners are tired of sterile white boxes. They want homes that feel lived-in and organic. This shift is most visible in window treatments. The standard vinyl roller shade, while functional, adds nothing to the room's personality.\n\nEnter the Woven Collection. By integrating natural fibers, jute-like textures, and complex weaves into roller shades, we bridge the gap between the functionality of a modern roller and the aesthetic depth of drapery.`
    },
    {
      id: 'blackout-vs-light-filtering',
      title: "The Ultimate Bedroom Guide: Blackout vs. Light Filtering",
      excerpt: "Sleep science meets interior design. We break down exactly which opacity you need for your sleep style.",
      image: "https://images.unsplash.com/photo-1505693416388-b034680950ed?q=80&w=2070&auto=format&fit=crop",
      category: "Guides",
      author: "Mike Ross",
      date: "Sep 28, 2024",
      readTime: "6 min read",
      content: `It's the most common question we get: "Do I really need blackout shades?"\n\nThe answer depends entirely on your relationship with the sun. While natural light is beautiful, it is the enemy of deep REM sleep.\n\nThe Case for Blackout\nOur BlackoutX fabrics are engineered to block 100% of light passing through the fabric. However, light can still bleed around the edges (the "halo effect"). For shift workers or light sleepers, we recommend an Outside Mount installation to cover the frame overlap.`
    },
    {
      id: 'smart-home-automation',
      title: "Smart Shades 101: HomeKit, Alexa, or Google?",
      excerpt: "Automating your windows doesn't have to be complicated. Here is how to choose the right ecosystem for your shades.",
      image: "https://images.unsplash.com/photo-1558002038-1091a166111c?q=80&w=2070&auto=format&fit=crop",
      category: "Smart Home",
      author: "Tech Team",
      date: "Sep 15, 2024",
      readTime: "5 min read",
      content: `Motorization used to be a luxury. Now, it's a standard for modern convenience and energy efficiency.\n\nThe Hub Dilemma\nMost smart shades require a "bridge" or "hub" to talk to your WiFi. World Wide Shades uses a dedicated Zigbee Hub which ensures that even if your WiFi goes down, your local remote still works perfectly.\n\nWhether you use Apple HomeKit, Amazon Alexa, or Google Home, our hub translates the signal instantly.`
    }
  ];
  localStorage.setItem(BLOG_STORAGE_KEY, JSON.stringify(mocks));
  return mocks;
};

// --- SAVED DESIGNS (DRAFTS) ---

export const getSavedDesigns = (): SavedDesign[] => {
  try {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem(SAVED_DESIGNS_KEY);
    if (!data) return [];
    return JSON.parse(data);
  } catch (error) {
    console.error('Failed to load saved designs:', error);
    return [];
  }
};

export const saveDesign = (name: string, config: any): SavedDesign => {
  const designs = getSavedDesigns();
  const newDesign: SavedDesign = {
    id: `design_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
    name,
    timestamp: Date.now(),
    config
  };
  
  const updatedDesigns = [newDesign, ...designs];
  localStorage.setItem(SAVED_DESIGNS_KEY, JSON.stringify(updatedDesigns));
  return newDesign;
};

export const deleteDesign = (id: string) => {
  const designs = getSavedDesigns();
  const updatedDesigns = designs.filter(d => d.id !== id);
  localStorage.setItem(SAVED_DESIGNS_KEY, JSON.stringify(updatedDesigns));
  return updatedDesigns;
};

// --- ORDERS ---

export const getOrders = (): Order[] => {
  try {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem(ORDER_STORAGE_KEY);
    if (!data) return [];
    
    let parsed;
    try {
        parsed = JSON.parse(data);
    } catch (e) {
        console.error("Corrupt order data found in storage, resetting...");
        return [];
    }
    
    if (!Array.isArray(parsed)) return [];
    
    return parsed.filter((o: any) => o && typeof o === 'object' && o.id && (o.customer || o.items));
  } catch (error) {
    console.error('Failed to load orders:', error);
    return [];
  }
};

export const saveOrder = (order: Order) => {
  try {
    const existingOrders = getOrders();
    const newOrders = [order, ...existingOrders];
    localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(newOrders));
  } catch (error) {
    console.error('Failed to save order:', error);
  }
};

export const updateOrderStatus = (orderId: string, status: Order['status']) => {
  try {
    const orders = getOrders();
    const updatedOrders = orders.map(o => 
      o.id === orderId ? { ...o, status } : o
    );
    localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(updatedOrders));
    return updatedOrders;
  } catch (error) {
    console.error('Failed to update order status:', error);
    return getOrders();
  }
};

// --- FABRICS ---

export interface FabricOverride {
  name?: string;
  priceGroup?: string;
  category?: 'Blackout' | 'Light Filtering';
}

export const getDynamicFabrics = (): Fabric[] => {
  try {
    if (typeof window === 'undefined') return ALL_FABRICS;
    
    // 1. Get Added Fabrics (Safely)
    let addedFabrics: Fabric[] = [];
    try {
      const addedStr = localStorage.getItem(ADDED_FABRICS_KEY);
      addedFabrics = addedStr ? JSON.parse(addedStr) : [];
    } catch (e) { console.error("Error reading added fabrics", e); }
    
    // 2. Get Deleted IDs (Safely)
    let deletedIds: string[] = [];
    try {
      const deletedStr = localStorage.getItem(DELETED_FABRICS_KEY);
      deletedIds = deletedStr ? JSON.parse(deletedStr) : [];
    } catch (e) { console.error("Error reading deleted fabrics", e); }

    // 3. Combine Base + Added
    const combined = [...addedFabrics, ...ALL_FABRICS];

    // 4. Filter Deleted
    const visible = combined.filter(f => !deletedIds.includes(f.id));

    // 5. Apply Overrides (Safely)
    let overrides: Record<string, FabricOverride> = {};
    try {
      const overrideStr = localStorage.getItem(FABRIC_OVERRIDES_KEY);
      overrides = overrideStr ? JSON.parse(overrideStr) : {};
    } catch (e) { console.error("Error reading fabric overrides", e); }
    
    if (Object.keys(overrides).length === 0) return visible;

    return visible.map(fabric => {
      const override = overrides[fabric.id];
      if (override) {
        return { ...fabric, ...override };
      }
      return fabric;
    });
  } catch (e) {
    console.error("Error loading fabrics", e);
    return ALL_FABRICS;
  }
};

export const addCustomFabric = (fabric: Fabric) => {
    try {
        const addedStr = localStorage.getItem(ADDED_FABRICS_KEY);
        const addedFabrics: Fabric[] = addedStr ? JSON.parse(addedStr) : [];
        const updated = [fabric, ...addedFabrics];
        localStorage.setItem(ADDED_FABRICS_KEY, JSON.stringify(updated));
    } catch (e) {
        console.error("Error adding fabric", e);
    }
}

export const deleteFabric = (id: string) => {
    try {
        // 1. Remove from Custom List (if it exists there)
        const addedStr = localStorage.getItem(ADDED_FABRICS_KEY);
        if (addedStr) {
            let addedFabrics: Fabric[] = [];
            try {
                addedFabrics = JSON.parse(addedStr);
            } catch(e) { addedFabrics = []; }
            
            const newAdded = addedFabrics.filter(f => f.id !== id);
            localStorage.setItem(ADDED_FABRICS_KEY, JSON.stringify(newAdded));
        }

        // 2. Add to Deleted Blocklist (Always do this to be safe)
        const deletedStr = localStorage.getItem(DELETED_FABRICS_KEY);
        let deletedIds: string[] = [];
        try {
            deletedIds = deletedStr ? JSON.parse(deletedStr) : [];
        } catch(e) { deletedIds = []; }

        if (!deletedIds.includes(id)) {
            deletedIds.push(id);
            localStorage.setItem(DELETED_FABRICS_KEY, JSON.stringify(deletedIds));
        }
    } catch (e) {
        console.error("Error deleting fabric", e);
    }
}

export const saveFabricOverride = (id: string, override: FabricOverride) => {
  try {
    const stored = localStorage.getItem(FABRIC_OVERRIDES_KEY);
    let overrides: Record<string, FabricOverride> = {};
    
    try {
        overrides = stored ? JSON.parse(stored) : {};
    } catch(e) {
        console.warn("Fabric overrides corrupted, resetting.");
        overrides = {};
    }
    
    // Merge new override with existing
    overrides[id] = { 
        ...(overrides[id] || {}), 
        ...override 
    };
    
    localStorage.setItem(FABRIC_OVERRIDES_KEY, JSON.stringify(overrides));
  } catch (e) {
    console.error("Error saving fabric override", e);
  }
};

export const resetFabricOverrides = () => {
  localStorage.removeItem(FABRIC_OVERRIDES_KEY);
  localStorage.removeItem(ADDED_FABRICS_KEY);
  localStorage.removeItem(DELETED_FABRICS_KEY);
};

export const seedMockData = () => {
  try {
    getBlogPosts();
    getCoupons(); 
    getMessages(); // Seed messages

    const current = getOrders();
    if (current.length === 0) {
      const mockOrders: Order[] = [
        {
          id: 'WWS-9928',
          customer: { firstName: 'Sarah', lastName: 'Jenkins', email: 'sarah@example.com', address: '42 Wallaby Way', city: 'Sydney', state: 'AU', zip: '2000', phone: '555-0123' },
          items: [],
          swatches: [], 
          customizations: {},
          total: 1250.00,
          status: 'Processing',
          date: new Date(Date.now() - 86400000).toISOString(),
          paymentMethod: 'Credit Card'
        },
        {
          id: 'WWS-9929',
          customer: { firstName: 'Mike', lastName: 'Ross', email: 'mike@example.com', address: '12 Pearson St', city: 'New York', state: 'NY', zip: '10001', phone: '555-0124' },
          items: [],
          swatches: [],
          customizations: {},
          total: 0.00,
          status: 'Shipped',
          date: new Date(Date.now() - 172800000).toISOString(),
          paymentMethod: 'Free Swatches'
        }
      ];
      localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(mockOrders));
    }
  } catch (error) {
    console.error('Failed to seed mock data:', error);
  }
};
