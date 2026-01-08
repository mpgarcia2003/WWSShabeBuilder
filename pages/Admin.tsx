
import React, { useState, useEffect } from 'react';
import { Package, Search, CircleX, LogOut, Settings, Layers, ShieldCheck, Loader2, Trash2, Edit, Save, RotateCcw, Check, Ruler, Sliders, Palette, BookOpen, Plus, Image as ImageIcon, Tag, Ticket, Mail, User, Calendar, Truck, Info, MessageSquare, Send } from 'lucide-react';
import { getOrders, updateOrderStatus, seedMockData, getDynamicFabrics, saveFabricOverride, resetFabricOverrides, getBlogPosts, saveBlogPost, deleteBlogPost, addCustomFabric, deleteFabric, getCoupons, saveCoupon, deleteCoupon, getEmailSettings, saveEmailSettings, getMessages, updateMessageStatus, deleteMessage } from '../utils/storage';
import { sendAdminNotification, sendOrderConfirmation } from '../utils/email';
import { getFabricUrl, SHAPE_CONFIGS } from '../constants';
import { Order, Fabric, BlogPost, Coupon, EmailSettings, ShapeType, Message } from '../types';

interface AdminProps {
  onNavigate: (page: string) => void;
}

const PRICE_GROUPS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];

// Helper to format dimensions with fractions
const formatDim = (val: number, frac: string) => {
  return (frac && frac !== '0') ? `${val} ${frac}` : `${val}`;
};

const Admin: React.FC<AdminProps> = ({ onNavigate }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [view, setView] = useState<'orders' | 'messages' | 'fabrics' | 'blogs' | 'coupons' | 'settings'>('orders');
  
  // Data States
  const [orders, setOrders] = useState<Order[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [fabrics, setFabrics] = useState<Fabric[]>([]);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [emailSettings, setEmailSettings] = useState<EmailSettings>({
    serviceId: '', publicKey: '', adminTemplateId: '', customerTemplateId: '', adminEmail: ''
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [replyText, setReplyText] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Fabric Editing State
  const [editingFabric, setEditingFabric] = useState<Fabric | null>(null);
  const [editForm, setEditForm] = useState({ name: '', priceGroup: '', category: '' });

  // Fabric Adding State
  const [isAddingFabric, setIsAddingFabric] = useState(false);
  const [addFabricForm, setAddFabricForm] = useState({ 
      name: '', 
      category: 'Light Filtering', 
      priceGroup: 'A', 
      image: '' 
  });

  // Blog Editing State
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [blogForm, setBlogForm] = useState<Partial<BlogPost>>({});

  // Coupon Editing State
  const [isAddingCoupon, setIsAddingCoupon] = useState(false);
  const [couponForm, setCouponForm] = useState<Partial<Coupon>>({
      code: '',
      type: 'percent',
      value: 10,
      isActive: true
  });

  useEffect(() => {
    if (isAuthenticated) {
      try {
        seedMockData();
        refreshData();
      } catch (e) {
        console.error("Error loading admin data", e);
        setOrders([]);
      }
    }
  }, [isAuthenticated]);

  const refreshData = () => {
    setOrders(getOrders());
    setMessages(getMessages());
    setFabrics(getDynamicFabrics());
    setBlogPosts(getBlogPosts());
    setCoupons(getCoupons());
    setEmailSettings(getEmailSettings());
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setTimeout(() => {
      if (password === 'admin123') {
        setIsAuthenticated(true);
        setIsLoggingIn(false);
      } else {
        alert('Invalid password (try: admin123)');
        setPassword('');
        setIsLoggingIn(false);
      }
    }, 600);
  };

  const handleResetData = () => {
    if (window.confirm('WARNING: This will delete all saved orders, blogs, coupons, custom fabrics, and reset the database. Continue?')) {
        localStorage.clear();
        window.location.reload();
    }
  };

  // --- MESSAGES LOGIC ---
  const handleOpenMessage = (msg: Message) => {
      setSelectedMessage(msg);
      setReplyText('');
      if(msg.status === 'unread') {
          updateMessageStatus(msg.id, 'read');
          refreshData();
      }
  };

  const handleReplyMessage = (e: React.FormEvent) => {
      e.preventDefault();
      if(!selectedMessage || !replyText) return;
      
      alert(`Reply sent to ${selectedMessage.email}: \n\n"${replyText}"`);
      
      updateMessageStatus(selectedMessage.id, 'replied');
      setSelectedMessage(null);
      refreshData();
  };

  const handleDeleteMessage = (id: string) => {
      if(confirm('Delete message?')) {
          deleteMessage(id);
          if(selectedMessage?.id === id) setSelectedMessage(null);
          refreshData();
      }
  };

  // --- EMAIL TESTING ---
  const handleTestEmail = async () => {
      const targetEmail = prompt("Enter email for Test Admin Notification:", emailSettings.adminEmail || "you@example.com");
      if (!targetEmail) return;
      
      const testOrder: Order = {
          id: `TEST-${Math.floor(Math.random() * 1000)}`,
          customer: {
              firstName: "Admin",
              lastName: "User",
              email: "admin@example.com",
              address: "123 Test Street",
              city: "Design City",
              state: "NY",
              zip: "10001",
              phone: "(555) 123-4567"
          },
          items: [
              {
                  id: 'test_item_1',
                  config: {
                      shape: 'Standard',
                      step: 6,
                      shadeType: "Blackout",
                      material: { 
                          id: "test_fab", 
                          name: "Midnight Blue Texture", 
                          category: "Blackout", 
                          priceGroup: "C", 
                          cloudinaryId: "test", 
                          description: "", 
                          tone: "dark", 
                          features: [], 
                          rgb: {r:0,g:0,b:0} 
                      },
                      mountType: "Inside Mount",
                      width: 36,
                      widthFraction: "1/2",
                      height: 60,
                      heightFraction: "0",
                      controlType: "Motorized",
                      motorizedController: true,
                      motorizedHub: false,
                      quantity: 1,
                      zipCode: "",
                      installer: null,
                      measureService: false,
                      installService: false,
                      controlPosition: "Right",
                      rollType: "Reverse",
                      bottomBar: "Exposed Silver",
                      isMeasurementOnly: false,
                      // Fix missing properties from ShadeConfig
                      valanceType: 'none',
                      sideChannelType: 'none'
                  },
                  unitPrice: 250,
                  installerFee: 0,
                  totalPrice: 250,
                  timestamp: Date.now()
              }
          ],
          swatches: [],
          customizations: {
              'test_item_1': {
                  controlPosition: "Right",
                  rollType: "Reverse",
                  bottomBar: "Exposed Silver"
              }
          },
          total: 374.99,
          status: 'Pending',
          date: new Date().toISOString(),
          paymentMethod: 'Test Button'
      };

      alert(`Sending test email to ${targetEmail}...`);
      const result = await sendAdminNotification(testOrder, targetEmail);
      if(result) alert("✅ Email sent successfully!");
  };

  const handleTestCustomerEmail = async () => {
      const targetEmail = prompt("Enter email for Test Customer Receipt:");
      if (!targetEmail) return;

      const dummy: Order = orders[0] || {
          id: 'TEST-CUST',
          customer: { firstName: 'Test', lastName: 'Customer', email: targetEmail, address: '123 Test St', city: 'City', state: 'ST', zip: '12345' },
          items: [], swatches: [], customizations: {}, total: 100, date: new Date().toISOString(), paymentMethod: 'Test', status: 'Pending'
      };
      
      alert(`Sending customer receipt to ${targetEmail}...`);
      const res = await sendOrderConfirmation(dummy, targetEmail);
      if(res) alert("✅ Customer Email Sent!");
  };

  // --- SETTINGS LOGIC ---
  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    saveEmailSettings(emailSettings);
    alert("Settings Saved Successfully");
  };

  // --- COUPON LOGIC ---
  const handleSaveCoupon = () => {
      if(!couponForm.code || !couponForm.value) return;
      const newCoupon: Coupon = {
          id: `coupon_${Date.now()}`,
          code: couponForm.code.toUpperCase(),
          type: couponForm.type as 'percent' | 'flat',
          value: Number(couponForm.value),
          isActive: couponForm.isActive ?? true
      };
      saveCoupon(newCoupon);
      setIsAddingCoupon(false);
      setCouponForm({ code: '', type: 'percent', value: 10, isActive: true });
      refreshData();
  };

  const handleDeleteCoupon = (id: string) => {
      if(confirm('Delete this coupon?')) {
          deleteCoupon(id);
          refreshData();
      }
  };

  const toggleCouponStatus = (coupon: Coupon) => {
      saveCoupon({ ...coupon, isActive: !coupon.isActive });
      refreshData();
  };

  // --- FABRIC LOGIC ---
  const handleResetFabrics = () => {
    if (window.confirm('This will delete all CUSTOM fabrics and restore deleted ones. Continue?')) {
      resetFabricOverrides();
      refreshData();
    }
  };

  const openEditFabric = (fabric: Fabric) => {
    setEditingFabric(fabric);
    setEditForm({ name: fabric.name, priceGroup: fabric.priceGroup, category: fabric.category });
  };

  const saveFabricChanges = () => {
    if (!editingFabric) return;
    saveFabricOverride(editingFabric.id, {
      name: editForm.name,
      priceGroup: editForm.priceGroup,
      category: editForm.category as any
    });
    setEditingFabric(null);
    refreshData();
  };

  const handleAddFabric = () => {
      if (!addFabricForm.name || !addFabricForm.image) {
          alert("Name and Image URL are required.");
          return;
      }
      const newFabric: Fabric = {
          id: `custom_${Date.now()}`,
          name: addFabricForm.name,
          category: addFabricForm.category as any,
          priceGroup: addFabricForm.priceGroup,
          cloudinaryId: addFabricForm.image,
          description: `Custom ${addFabricForm.category} Fabric`,
          features: ['Custom'],
          tone: 'neutral',
          rgb: { r: 128, g: 128, b: 128 }
      };
      addCustomFabric(newFabric);
      setIsAddingFabric(false);
      setAddFabricForm({ name: '', category: 'Light Filtering', priceGroup: 'A', image: '' });
      refreshData();
  };

  const handleDeleteFabric = (id: string) => {
      if (confirm('Are you sure you want to delete this fabric? It will be hidden from the catalog.')) {
          deleteFabric(id);
          // Small delay to ensure localStorage write completes before state refresh
          setTimeout(() => {
              refreshData();
          }, 50);
      }
  };

  // --- BLOG LOGIC ---
  const handleNewPost = () => {
    const newPost: BlogPost = {
      id: '', title: '', excerpt: '', content: '', image: '', category: 'Design Trends', author: 'WWS Team', date: new Date().toLocaleDateString(), readTime: '3 min read'
    };
    setEditingPost(newPost);
    setBlogForm(newPost);
  };

  const handleEditPost = (post: BlogPost) => {
    setEditingPost(post);
    setBlogForm({ ...post });
  };

  const handleDeletePost = (id: string) => {
    if (confirm('Delete this article?')) {
      deleteBlogPost(id);
      refreshData();
    }
  };

  const savePost = () => {
    if (!blogForm.title) return alert('Title is required');
    const postToSave: BlogPost = {
      id: blogForm.id || `post_${Date.now()}`,
      title: blogForm.title || 'Untitled',
      excerpt: blogForm.excerpt || '',
      content: blogForm.content || '',
      image: blogForm.image || 'https://images.unsplash.com/photo-1616486338812-3dadae4b4f9d',
      category: blogForm.category || 'General',
      author: blogForm.author || 'WWS Team',
      date: blogForm.date || new Date().toLocaleDateString(),
      readTime: blogForm.readTime || '5 min read'
    };
    saveBlogPost(postToSave);
    setEditingPost(null);
    refreshData();
  };

  // --- ORDER LOGIC ---
  const handleStatusUpdate = (orderId: string, status: Order['status']) => {
    const updated = updateOrderStatus(orderId, status);
    setOrders(updated);
    if (selectedOrder && selectedOrder.id === orderId) {
      setSelectedOrder(updated.find(o => o.id === orderId) || null);
    }
  };

  const safeOrders = Array.isArray(orders) ? orders : [];
  const filteredOrders = safeOrders.filter(o => 
    (o?.id && o.id.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (o?.customer?.email && o.customer.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (o?.customer?.lastName && o.customer.lastName.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const filteredFabrics = fabrics.filter(f => 
    f.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    f.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    f.priceGroup.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredMessages = messages.filter(m => 
      m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.content.toLowerCase().includes(searchTerm.toLowerCase())
  ).sort((a,b) => b.timestamp - a.timestamp);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 relative">
        <div className="bg-white rounded-xl p-8 w-full max-w-md shadow-2xl animate-in fade-in zoom-in duration-300">
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-100 text-indigo-600 rounded-full mb-4">
              <ShieldCheck size={32} />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">Admin Dashboard</h2>
            <p className="text-slate-500">Enter secure access code</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-shadow"
              placeholder="Password"
              autoComplete="current-password"
              autoFocus
            />
            <button 
              type="submit" 
              disabled={isLoggingIn}
              className="w-full bg-slate-900 text-white py-3 rounded-lg font-bold hover:bg-slate-800 transition-colors flex items-center justify-center gap-2 disabled:opacity-70"
            >
              {isLoggingIn ? <><Loader2 size={18} className="animate-spin" /> Accessing...</> : 'Access Dashboard'}
            </button>
            <button type="button" onClick={() => onNavigate('home')} className="w-full text-slate-500 text-sm hover:text-slate-800 mt-2">
              Return to Site
            </button>
          </form>
        </div>
        <button onClick={handleResetData} className="absolute bottom-4 right-4 text-slate-700 text-xs opacity-50 hover:opacity-100 hover:text-red-400 flex items-center gap-1 transition-all">
            <Trash2 size={12} /> Reset Data
        </button>
      </div>
    );
  }

  const unreadCount = messages.filter(m => m.status === 'unread').length;

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col md:flex-row">
      <aside className="bg-slate-900 text-white w-full md:w-64 shrink-0 flex flex-col">
        <div className="p-6 border-b border-slate-800">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Settings className="text-indigo-500" /> WWS Admin
          </h2>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <button onClick={() => setView('orders')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${view === 'orders' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}>
            <Package size={20} /> Orders
          </button>
          <button onClick={() => setView('messages')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${view === 'messages' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}>
            <div className="relative">
                <MessageSquare size={20} />
                {unreadCount > 0 && <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-slate-900"></span>}
            </div>
            Inbox
          </button>
          <button onClick={() => setView('fabrics')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${view === 'fabrics' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}>
            <Layers size={20} /> Fabrics
          </button>
          <button onClick={() => setView('blogs')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${view === 'blogs' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}>
            <BookOpen size={20} /> Blog
          </button>
          <button onClick={() => setView('coupons')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${view === 'coupons' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}>
            <Ticket size={20} /> Coupons
          </button>
          <button onClick={() => setView('settings')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${view === 'settings' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}>
            <Settings size={20} /> Settings
          </button>
        </nav>
        <div className="p-4 border-t border-slate-800">
          <button onClick={() => setIsAuthenticated(false)} className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors">
            <LogOut size={18} /> Sign Out
          </button>
        </div>
      </aside>

      <main className="flex-1 p-6 overflow-auto">
        
        {/* --- ORDER VIEW --- */}
        {view === 'orders' && (
          <div className="max-w-6xl mx-auto space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <h1 className="text-2xl font-bold text-slate-900">Order Management</h1>
              <div className="flex gap-2">
                <button onClick={handleTestCustomerEmail} className="px-3 py-2 border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-bold flex items-center gap-2 transition-colors shadow-sm">
                    <Mail size={14} /> Test Cust.
                </button>
                <button onClick={handleTestEmail} className="px-3 py-2 border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-bold flex items-center gap-2 transition-colors shadow-sm">
                    <Mail size={14} /> Test Admin
                </button>
                <div className="relative">
                    <Search className="absolute left-3 top-2.5 text-gray-400 w-4 h-4" />
                    <input type="text" placeholder="Search orders..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-indigo-500 w-48 text-sm" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 border-b border-gray-200 text-gray-500 font-medium">
                  <tr>
                    <th className="p-4">Order ID</th>
                    <th className="p-4">Customer</th>
                    <th className="p-4">Date</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Total</th>
                    <th className="p-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredOrders.map(order => (
                    <tr key={order.id} className="hover:bg-gray-50">
                      <td className="p-4 font-mono font-medium text-slate-900">{order.id}</td>
                      <td className="p-4">
                        <div className="font-bold text-slate-800">{order.customer?.firstName} {order.customer?.lastName}</div>
                        <div className="text-gray-500 text-xs">{order.customer?.email}</div>
                      </td>
                      <td className="p-4 text-gray-500">{order.date ? new Date(order.date).toLocaleDateString() : 'N/A'}</td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                          order.status === 'Delivered' ? 'bg-green-100 text-green-700' :
                          order.status === 'Shipped' ? 'bg-blue-100 text-blue-700' :
                          order.status === 'Processing' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-gray-100 text-gray-600'
                        }`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="p-4 font-bold text-slate-900">${order.total?.toFixed(2)}</td>
                      <td className="p-4">
                        <button onClick={() => setSelectedOrder(order)} className="text-indigo-600 hover:underline font-medium">View Details</button>
                      </td>
                    </tr>
                  ))}
                  {filteredOrders.length === 0 && (
                    <tr><td colSpan={6} className="p-8 text-center text-gray-500">No orders found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* --- MESSAGES VIEW --- */}
        {view === 'messages' && (
            <div className="max-w-5xl mx-auto space-y-6">
                <div className="flex justify-between items-center">
                    <h1 className="text-2xl font-bold text-slate-900">Inbox</h1>
                    <div className="relative">
                        <Search className="absolute left-3 top-2.5 text-gray-400 w-4 h-4" />
                        <input type="text" placeholder="Search messages..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-indigo-500 w-64 text-sm" />
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col md:flex-row h-[600px]">
                    {/* Message List */}
                    <div className="w-full md:w-1/3 border-r border-gray-200 overflow-y-auto">
                        {filteredMessages.map(msg => (
                            <div 
                                key={msg.id} 
                                onClick={() => handleOpenMessage(msg)}
                                className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${selectedMessage?.id === msg.id ? 'bg-indigo-50' : ''} ${msg.status === 'unread' ? 'bg-white border-l-4 border-l-indigo-500' : ''}`}
                            >
                                <div className="flex justify-between items-start mb-1">
                                    <span className={`font-bold text-sm ${msg.status === 'unread' ? 'text-slate-900' : 'text-slate-600'}`}>{msg.name}</span>
                                    <span className="text-[10px] text-gray-400">{new Date(msg.timestamp).toLocaleDateString()}</span>
                                </div>
                                <div className="text-xs text-slate-500 mb-2 truncate">{msg.content}</div>
                                <div className="flex gap-2">
                                    <span className={`text-[10px] px-1.5 py-0.5 rounded ${msg.type === 'chat' ? 'bg-blue-100 text-blue-700' : msg.type === 'quote' ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-600'}`}>
                                        {msg.type.toUpperCase()}
                                    </span>
                                    {msg.status === 'replied' && <span className="text-[10px] text-green-600 font-bold flex items-center gap-1"><Check size={10}/> Replied</span>}
                                </div>
                            </div>
                        ))}
                        {filteredMessages.length === 0 && <div className="p-8 text-center text-gray-400 text-sm">No messages.</div>}
                    </div>

                    {/* Message Detail */}
                    <div className="flex-1 flex flex-col bg-gray-50">
                        {selectedMessage ? (
                            <>
                                <div className="p-6 bg-white border-b border-gray-200 flex justify-between items-start">
                                    <div>
                                        <h2 className="text-xl font-bold text-slate-900">{selectedMessage.name}</h2>
                                        <div className="flex items-center gap-2 text-sm text-slate-500 mt-1">
                                            <span>{selectedMessage.email}</span>
                                            {selectedMessage.phone && <span>• {selectedMessage.phone}</span>}
                                        </div>
                                    </div>
                                    <button onClick={() => handleDeleteMessage(selectedMessage.id)} className="text-red-400 hover:text-red-600 p-2"><Trash2 size={18}/></button>
                                </div>
                                
                                <div className="flex-1 p-6 overflow-y-auto">
                                    <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 text-slate-700 leading-relaxed whitespace-pre-wrap">
                                        {selectedMessage.content}
                                    </div>
                                    <div className="text-xs text-gray-400 mt-2 text-right">Received: {new Date(selectedMessage.timestamp).toLocaleString()}</div>
                                </div>

                                <div className="p-4 bg-white border-t border-gray-200">
                                    <form onSubmit={handleReplyMessage} className="flex flex-col gap-2">
                                        <textarea 
                                            placeholder="Type your reply here..." 
                                            className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:border-indigo-500 h-24 resize-none"
                                            value={replyText}
                                            onChange={(e) => setReplyText(e.target.value)}
                                        />
                                        <div className="flex justify-end">
                                            <button type="submit" disabled={!replyText} className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-indigo-700 flex items-center gap-2 disabled:opacity-50">
                                                <Send size={16} /> Send Reply
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </>
                        ) : (
                            <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
                                <Mail size={48} className="mb-4 opacity-20" />
                                <p>Select a message to read</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        )}

        {/* --- FABRIC VIEW --- */}
        {view === 'fabrics' && (
          <div className="max-w-6xl mx-auto space-y-6">
             <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-slate-900">Fabric Database</h1>
                  <p className="text-slate-500 text-sm">Modify names and pricing groups.</p>
                </div>
                <div className="flex gap-3">
                  <button onClick={() => setIsAddingFabric(true)} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-indigo-700">
                    <Plus size={16} /> Add Fabric
                  </button>
                  <button onClick={handleResetFabrics} className="px-4 py-2 border border-red-200 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg text-sm font-bold flex items-center gap-2">
                    <RotateCcw size={14} /> Reset Defaults
                  </button>
                  <div className="relative">
                    <Search className="absolute left-3 top-2.5 text-gray-400 w-4 h-4" />
                    <input type="text" placeholder="Search fabrics..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-indigo-500 w-64" />
                  </div>
                </div>
             </div>

             <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="max-h-[600px] overflow-y-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50 border-b border-gray-200 text-gray-500 font-medium sticky top-0 z-10">
                      <tr>
                        <th className="p-4 w-20">Preview</th>
                        <th className="p-4">Fabric Name</th>
                        <th className="p-4">Category</th>
                        <th className="p-4">Price Group</th>
                        <th className="p-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredFabrics.map((fabric) => (
                        <tr key={fabric.id} className="hover:bg-gray-50 group">
                          <td className="p-4">
                            <div className="w-10 h-10 rounded bg-gray-100 overflow-hidden border border-gray-200">
                              <img src={getFabricUrl(fabric.cloudinaryId, 'thumb')} alt="" className="w-full h-full object-cover" />
                            </div>
                          </td>
                          <td className="p-4 font-medium text-slate-900">{fabric.name}</td>
                          <td className="p-4 text-gray-600">
                            <span className={`px-2 py-1 rounded text-xs ${fabric.category === 'Blackout' ? 'bg-slate-100 text-slate-700' : 'bg-yellow-50 text-yellow-700'}`}>{fabric.category}</span>
                          </td>
                          <td className="p-4 font-mono font-bold text-slate-700"><span className="bg-gray-100 px-2 py-1 rounded">{fabric.priceGroup}</span></td>
                          <td className="p-4 text-right flex justify-end gap-2">
                            <button onClick={() => openEditFabric(fabric)} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg"><Edit size={16} /></button>
                            <button onClick={() => handleDeleteFabric(fabric.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg"><Trash2 size={16} /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
             </div>
          </div>
        )}

        {/* --- BLOG VIEW --- */}
        {view === 'blogs' && (
          <div className="max-w-6xl mx-auto space-y-6">
             <div className="flex justify-between items-center">
                <div>
                  <h1 className="text-2xl font-bold text-slate-900">Editorial Content</h1>
                  <p className="text-slate-500 text-sm">Manage blog posts.</p>
                </div>
                <button onClick={handleNewPost} className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-bold text-sm flex items-center gap-2 hover:bg-indigo-700">
                  <Plus size={16} /> New Article
                </button>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {blogPosts.map(post => (
                   <div key={post.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden flex flex-col group">
                      <div className="h-40 overflow-hidden relative">
                         <img src={post.image} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                         <div className="absolute top-2 right-2 bg-white/90 backdrop-blur px-2 py-1 rounded text-[10px] font-bold">{post.category}</div>
                      </div>
                      <div className="p-4 flex-1 flex flex-col">
                         <h3 className="font-bold text-slate-900 line-clamp-2 mb-2 h-12">{post.title}</h3>
                         <div className="flex justify-between items-center pt-4 border-t border-gray-100 mt-auto">
                            <span className="text-xs text-slate-400">{post.date}</span>
                            <div className="flex gap-2">
                               <button onClick={() => handleEditPost(post)} className="p-2 text-slate-400 hover:text-indigo-600"><Edit size={16}/></button>
                               <button onClick={() => handleDeletePost(post.id)} className="p-2 text-slate-400 hover:text-red-600"><Trash2 size={16}/></button>
                            </div>
                         </div>
                      </div>
                   </div>
                ))}
             </div>
          </div>
        )}

        {/* --- COUPON VIEW --- */}
        {view === 'coupons' && (
            <div className="max-w-4xl mx-auto space-y-6">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">Coupons</h1>
                        <p className="text-slate-500 text-sm">Manage discounts.</p>
                    </div>
                    <button onClick={() => setIsAddingCoupon(true)} className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-bold text-sm flex items-center gap-2 hover:bg-indigo-700">
                        <Plus size={16} /> Add Coupon
                    </button>
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 border-b border-gray-200 text-gray-500 font-medium">
                            <tr>
                                <th className="p-4">Code</th>
                                <th className="p-4">Discount</th>
                                <th className="p-4">Status</th>
                                <th className="p-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {coupons.map(coupon => (
                                <tr key={coupon.id} className="hover:bg-gray-50">
                                    <td className="p-4"><div className="font-mono font-bold text-slate-800 bg-gray-100 inline-block px-2 py-1 rounded border border-gray-200">{coupon.code}</div></td>
                                    <td className="p-4 font-medium text-slate-700">{coupon.type === 'percent' ? `${coupon.value}% Off` : `$${coupon.value} Off`}</td>
                                    <td className="p-4">
                                        <button onClick={() => toggleCouponStatus(coupon)} className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${coupon.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                                            {coupon.isActive ? 'Active' : 'Inactive'}
                                        </button>
                                    </td>
                                    <td className="p-4 text-right">
                                        <button onClick={() => handleDeleteCoupon(coupon.id)} className="p-2 text-slate-400 hover:text-red-600"><Trash2 size={16} /></button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        )}

        {/* --- SETTINGS VIEW --- */}
        {view === 'settings' && (
          <div className="max-w-4xl mx-auto space-y-6">
            <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <Mail size={20} className="text-indigo-600"/> Email Configuration (EmailJS)
                </h3>
                <form onSubmit={handleSaveSettings} className="space-y-4 max-w-lg">
                    <div><label className="block text-sm font-medium text-slate-700 mb-1">Service ID</label><input type="text" value={emailSettings.serviceId} onChange={e => setEmailSettings({...emailSettings, serviceId: e.target.value})} className="w-full border border-gray-300 rounded px-3 py-2 text-sm" /></div>
                    <div><label className="block text-sm font-medium text-slate-700 mb-1">Public Key</label><input type="text" value={emailSettings.publicKey} onChange={e => setEmailSettings({...emailSettings, publicKey: e.target.value})} className="w-full border border-gray-300 rounded px-3 py-2 text-sm" /></div>
                    <div>
                        <div className="flex justify-between"><label className="block text-sm font-medium text-slate-700 mb-1">Admin Template ID</label><a href="https://dashboard.emailjs.com/admin/templates" target="_blank" className="text-xs text-indigo-600 hover:underline">Find ID</a></div>
                        <input type="text" value={emailSettings.adminTemplateId} onChange={e => setEmailSettings({...emailSettings, adminTemplateId: e.target.value})} className="w-full border border-gray-300 rounded px-3 py-2 text-sm" />
                    </div>
                    <div>
                        <div className="flex justify-between"><label className="block text-sm font-medium text-slate-700 mb-1">Customer Template ID</label><a href="https://dashboard.emailjs.com/admin/templates" target="_blank" className="text-xs text-indigo-600 hover:underline">Find ID</a></div>
                        <input type="text" value={emailSettings.customerTemplateId} onChange={e => setEmailSettings({...emailSettings, customerTemplateId: e.target.value})} className="w-full border border-gray-300 rounded px-3 py-2 text-sm" />
                    </div>
                    <div><label className="block text-sm font-medium text-slate-700 mb-1">Admin Notification Email</label><input type="email" value={emailSettings.adminEmail} onChange={e => setEmailSettings({...emailSettings, adminEmail: e.target.value})} className="w-full border border-gray-300 rounded px-3 py-2 text-sm" /></div>
                    <button type="submit" className="bg-slate-900 text-white px-4 py-2 rounded font-bold hover:bg-slate-800">Save Settings</button>
                </form>
            </div>
          </div>
        )}
      </main>

      {/* --- ORDER DETAIL MODAL --- */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setSelectedOrder(null)}>
          <div className="bg-white rounded-xl shadow-xl w-full max-w-3xl overflow-hidden max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-900">Order #{selectedOrder.id}</h2>
              <button onClick={() => setSelectedOrder(null)}><CircleX className="text-gray-400 hover:text-gray-600" /></button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 bg-gray-50 p-4 rounded-lg">
                <div className="flex-1">
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Order Status</label>
                    <select 
                    value={selectedOrder.status}
                    onChange={(e) => handleStatusUpdate(selectedOrder.id, e.target.value as Order['status'])}
                    className="bg-white border border-gray-300 rounded px-3 py-1.5 text-sm outline-none focus:border-indigo-500 w-full max-w-[200px]"
                    >
                    <option value="Pending">Pending</option>
                    <option value="Processing">Processing</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                    </select>
                </div>
                <div className="text-right">
                    <div className="text-xs text-gray-500 uppercase font-bold">Placed On</div>
                    <div className="font-medium text-slate-900">{new Date(selectedOrder.date).toLocaleString()}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg border border-gray-100">
                <div>
                  <h4 className="font-bold text-xs text-gray-500 uppercase mb-2">Customer</h4>
                  <p className="font-bold text-slate-900">{selectedOrder.customer.firstName} {selectedOrder.customer.lastName}</p>
                  <p className="text-sm text-slate-600">{selectedOrder.customer.email}</p>
                  <p className="text-sm text-slate-600">{selectedOrder.customer.phone || 'No phone provided'}</p>
                </div>
                <div>
                  <h4 className="font-bold text-xs text-gray-500 uppercase mb-2">Shipping Address</h4>
                  <p className="text-sm text-slate-600">{selectedOrder.customer.address}</p>
                  <p className="text-sm text-slate-600">{selectedOrder.customer.city}, {selectedOrder.customer.state} {selectedOrder.customer.zip}</p>
                </div>
              </div>

              {/* LOGISTICS & SURVEY DATA */}
              {(selectedOrder.referralSource || selectedOrder.deliveryNotes || (selectedOrder.appointmentSlots && selectedOrder.appointmentSlots.length > 0)) && (
                  <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-100">
                      <h4 className="font-bold text-xs text-indigo-900 uppercase mb-3 flex items-center gap-2">
                          <Info size={14} /> Survey & Logistics
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                          {selectedOrder.referralSource && (
                              <div>
                                  <span className="font-bold text-indigo-900 block text-[10px] uppercase mb-1">Referral Source</span>
                                  <div className="bg-white px-2 py-1 rounded border border-indigo-100 text-slate-700">{selectedOrder.referralSource}</div>
                              </div>
                          )}
                          {selectedOrder.isCommercial && (
                               <div>
                                  <span className="font-bold text-indigo-900 block text-[10px] uppercase mb-1">Address Type</span>
                                  <div className="bg-white px-2 py-1 rounded border border-indigo-100 text-slate-700 font-bold flex items-center gap-2">
                                      <Truck size={12}/> Commercial Address
                                  </div>
                              </div>
                          )}
                          {selectedOrder.appointmentSlots && selectedOrder.appointmentSlots.length > 0 && (
                              <div className="col-span-2">
                                  <span className="font-bold text-indigo-900 block text-[10px] uppercase mb-1">Requested Appointments</span>
                                  <div className="bg-white p-2 rounded border border-indigo-100">
                                      <ul className="list-disc pl-4 space-y-1 text-slate-700">
                                          {selectedOrder.appointmentSlots.map((slot, i) => (
                                              <li key={i}>{slot}</li>
                                          ))}
                                      </ul>
                                  </div>
                              </div>
                          )}
                           {selectedOrder.deliveryNotes && (
                              <div className="col-span-2">
                                  <span className="font-bold text-indigo-900 block text-[10px] uppercase mb-1">Delivery Notes</span>
                                  <p className="bg-white p-2 rounded border border-indigo-100 text-slate-600">{selectedOrder.deliveryNotes}</p>
                              </div>
                          )}
                      </div>
                  </div>
              )}

              <div className="space-y-4">
                <h4 className="font-bold text-slate-900 border-b border-gray-100 pb-2">Order Items ({selectedOrder.items.length})</h4>
                {selectedOrder.items.map((item, index) => {
                  // Determine Dimensions Display
                  const shape = item.config.shape;
                  
                  return (
                    <div key={item.id} className="flex gap-4 p-3 border border-gray-100 rounded-lg bg-white">
                       <div className="w-16 h-16 bg-gray-100 rounded shrink-0 border border-gray-200 overflow-hidden">
                          {item.config.material && <img src={getFabricUrl(item.config.material.cloudinaryId, 'thumb')} className="w-full h-full object-cover"/>}
                          {item.config.isMeasurementOnly && <div className="w-full h-full flex items-center justify-center bg-green-50 text-green-600"><Ruler size={24}/></div>}
                       </div>
                       <div className="flex-1 text-sm">
                          <div className="flex justify-between">
                             <span className="font-bold text-slate-800">{item.config.isMeasurementOnly ? 'Pro Measurement Service' : item.config.material?.name}</span>
                             <span className="font-bold">${item.totalPrice.toFixed(2)}</span>
                          </div>
                          {!item.config.isMeasurementOnly && (
                             <div className="text-slate-500 text-xs mt-1 space-y-1">
                               {/* Shape Header */}
                               <div className="font-bold text-slate-700">{shape}</div>
                               
                               {/* Dimensions Rendering */}
                               {shape === 'Standard' ? (
                                  <div>{formatDim(item.config.width, item.config.widthFraction)}" x {formatDim(item.config.height, item.config.heightFraction)}"</div>
                               ) : (
                                  // Specialty Shape Dimensions
                                  <div className="grid grid-cols-2 gap-x-4 gap-y-1 pl-2 border-l-2 border-slate-200 my-1">
                                      {SHAPE_CONFIGS[shape as ShapeType]?.inputs.map(input => {
                                          const val = item.config.customDims?.[input.key] || 0;
                                          const frac = item.config.customFracs?.[input.key] || '0';
                                          return (
                                              <div key={input.key}>
                                                  <span className="text-gray-400 mr-1">{input.label}:</span>
                                                  <span className="font-medium text-slate-700">{formatDim(val, frac)}"</span>
                                              </div>
                                          );
                                      })}
                                  </div>
                               )}
                               
                               <div>{item.config.mountType} • {item.config.controlType}</div>
                             </div>
                          )}
                          {selectedOrder.customizations && selectedOrder.customizations[item.id] && (
                            <div className="mt-2 grid grid-cols-3 gap-2 text-[10px] bg-slate-50 p-2 rounded text-slate-600 border border-gray-100">
                               <span><strong>Control:</strong> {selectedOrder.customizations[item.id].controlPosition}</span>
                               <span><strong>Roll:</strong> {selectedOrder.customizations[item.id].rollType}</span>
                               <span><strong>Hem:</strong> {selectedOrder.customizations[item.id].bottomBar}</span>
                            </div>
                          )}
                          {item.config.installer && (
                              <div className="mt-2 text-[10px] bg-blue-50 text-blue-700 p-1.5 rounded flex items-center gap-2">
                                  <User size={12} /> Installer: {item.config.installer.name} ({item.config.installer.location})
                              </div>
                          )}
                       </div>
                    </div>
                  );
                })}
                {selectedOrder.swatches.length > 0 && (
                  <div className="pt-2">
                     <h4 className="font-bold text-xs text-gray-500 uppercase mb-3">Swatches Requested</h4>
                     <div className="flex flex-wrap gap-2">
                       {selectedOrder.swatches.map(swatch => (
                         <div key={swatch.id} className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded p-1 pr-3">
                            <div className="w-6 h-6 rounded bg-gray-200 overflow-hidden"><img src={getFabricUrl(swatch.cloudinaryId, 'thumb')} className="w-full h-full object-cover"/></div>
                            <span className="text-xs text-slate-700">{swatch.name}</span>
                         </div>
                       ))}
                     </div>
                  </div>
                )}
              </div>
              <div className="border-t border-gray-100 pt-4 space-y-2">
                  {selectedOrder.discount && (
                      <div className="flex justify-between items-center text-sm text-green-600">
                          <span>Discount ({selectedOrder.discount.code})</span>
                          <span>-${selectedOrder.discount.amount.toFixed(2)}</span>
                      </div>
                  )}
                  <div className="flex justify-between items-center">
                      <span className="text-sm font-bold text-slate-500">Total Paid</span>
                      <span className="text-2xl font-bold text-slate-900">${selectedOrder.total?.toFixed(2)}</span>
                  </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- ADD FABRIC MODAL --- */}
      {isAddingFabric && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden flex flex-col animate-in zoom-in-95">
             <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                <h3 className="font-bold text-slate-900">Add New Fabric</h3>
                <button onClick={() => setIsAddingFabric(false)} className="text-gray-400 hover:text-slate-600"><CircleX size={20} /></button>
             </div>
             <div className="p-6 space-y-4">
                <div><label className="block text-xs font-bold text-slate-700 uppercase mb-1">Name</label><input type="text" value={addFabricForm.name} onChange={(e) => setAddFabricForm({...addFabricForm, name: e.target.value})} className="w-full p-2 border border-gray-300 rounded" /></div>
                <div><label className="block text-xs font-bold text-slate-700 uppercase mb-1">Image URL</label><input type="text" value={addFabricForm.image} onChange={(e) => setAddFabricForm({...addFabricForm, image: e.target.value})} className="w-full p-2 border border-gray-300 rounded" placeholder="https://..." /></div>
                <div><label className="block text-xs font-bold text-slate-700 uppercase mb-1">Category</label><select value={addFabricForm.category} onChange={(e) => setAddFabricForm({...addFabricForm, category: e.target.value})} className="w-full p-2 border border-gray-300 rounded"><option>Light Filtering</option><option>Blackout</option></select></div>
                <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Price Group</label>
                    <select value={addFabricForm.priceGroup} onChange={(e) => setAddFabricForm({...addFabricForm, priceGroup: e.target.value})} className="w-full p-2 border border-gray-300 rounded">
                        {PRICE_GROUPS.map(g=><option key={g} value={g}>{g}</option>)}
                    </select>
                </div>
             </div>
             <div className="p-5 border-t border-gray-100 flex justify-end gap-3">
                <button onClick={() => setIsAddingFabric(false)} className="px-4 py-2 text-sm font-bold text-slate-500 hover:bg-gray-100 rounded-lg">Cancel</button>
                <button onClick={handleAddFabric} className="px-6 py-2 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg">Add Fabric</button>
             </div>
          </div>
        </div>
      )}

      {/* --- ADD COUPON MODAL --- */}
      {isAddingCoupon && (
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-xl shadow-xl w-full max-w-sm overflow-hidden flex flex-col animate-in zoom-in-95">
                  <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50"><h3 className="font-bold text-slate-900">Create Coupon</h3><button onClick={() => setIsAddingCoupon(false)}><CircleX size={20}/></button></div>
                  <div className="p-6 space-y-4">
                      <div><label className="block text-xs font-bold text-slate-700 uppercase mb-1">Code</label><input type="text" value={couponForm.code} onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })} className="w-full p-2 border border-gray-300 rounded font-bold uppercase" /></div>
                      <div className="grid grid-cols-2 gap-4">
                          <div><label className="block text-xs font-bold text-slate-700 uppercase mb-1">Type</label><select value={couponForm.type} onChange={(e) => setCouponForm({ ...couponForm, type: e.target.value as any })} className="w-full p-2 border border-gray-300 rounded"><option value="percent">%</option><option value="flat">$</option></select></div>
                          <div><label className="block text-xs font-bold text-slate-700 uppercase mb-1">Value</label><input type="number" value={couponForm.value} onChange={(e) => setCouponForm({ ...couponForm, value: Number(e.target.value) })} className="w-full p-2 border border-gray-300 rounded" /></div>
                      </div>
                  </div>
                  <div className="p-5 border-t border-gray-100 flex justify-end gap-3">
                      <button onClick={() => setIsAddingCoupon(false)} className="px-4 py-2 text-sm font-bold text-slate-500 hover:bg-gray-100 rounded-lg">Cancel</button>
                      <button onClick={handleSaveCoupon} className="px-6 py-2 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg">Save</button>
                  </div>
              </div>
          </div>
      )}

      {/* --- EDIT FABRIC MODAL --- */}
      {editingFabric && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden flex flex-col animate-in zoom-in-95">
             <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                <h3 className="font-bold text-slate-900">Edit Fabric</h3>
                <button onClick={() => setEditingFabric(null)} className="text-gray-400 hover:text-slate-600"><CircleX size={20} /></button>
             </div>
             <div className="p-6 space-y-4">
                <div className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg border border-gray-200 mb-4">
                   <div className="w-12 h-12 rounded bg-white overflow-hidden border border-gray-200 shrink-0"><img src={getFabricUrl(editingFabric.cloudinaryId, 'thumb')} className="w-full h-full object-cover" /></div>
                   <div className="text-xs text-gray-500">ID: <span className="font-mono select-all">{editingFabric.id}</span></div>
                </div>
                <div><label className="block text-xs font-bold text-slate-700 uppercase mb-1">Name</label><input type="text" value={editForm.name} onChange={(e) => setEditForm({...editForm, name: e.target.value})} className="w-full p-2 border border-gray-300 rounded" /></div>
                <div><label className="block text-xs font-bold text-slate-700 uppercase mb-1">Category</label><select value={editForm.category} onChange={(e) => setEditForm({...editForm, category: e.target.value})} className="w-full p-2 border border-gray-300 rounded"><option>Light Filtering</option><option>Blackout</option></select></div>
                <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Price Group</label>
                    <select value={editForm.priceGroup} onChange={(e) => setEditForm({...editForm, priceGroup: e.target.value})} className="w-full p-2 border border-gray-300 rounded">
                        {PRICE_GROUPS.map(g=><option key={g} value={g}>{g}</option>)}
                    </select>
                </div>
             </div>
             <div className="p-5 border-t border-gray-100 flex justify-end gap-3">
                <button onClick={() => setEditingFabric(null)} className="px-4 py-2 text-sm font-bold text-slate-500 hover:bg-gray-100 rounded-lg">Cancel</button>
                <button onClick={saveFabricChanges} className="px-6 py-2 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg">Save Changes</button>
             </div>
          </div>
        </div>
      )}

      {/* --- EDIT BLOG MODAL --- */}
      {editingPost && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl overflow-hidden flex flex-col animate-in zoom-in-95 max-h-[90vh]">
             <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50"><h3 className="font-bold text-slate-900">{editingPost.id ? 'Edit Article' : 'New Article'}</h3><button onClick={() => setEditingPost(null)}><CircleX size={20} /></button></div>
             <div className="flex-1 overflow-y-auto p-6 space-y-4">
                <div><label className="block text-xs font-bold text-slate-700 uppercase mb-1">Title</label><input type="text" value={blogForm.title} onChange={(e) => setBlogForm({...blogForm, title: e.target.value})} className="w-full p-2 border border-gray-300 rounded font-bold" /></div>
                <div className="grid grid-cols-2 gap-4">
                    <div><label className="block text-xs font-bold text-slate-700 uppercase mb-1">Category</label><input type="text" value={blogForm.category} onChange={(e) => setBlogForm({...blogForm, category: e.target.value})} className="w-full p-2 border border-gray-300 rounded" /></div>
                    <div><label className="block text-xs font-bold text-slate-700 uppercase mb-1">Author</label><input type="text" value={blogForm.author} onChange={(e) => setBlogForm({...blogForm, author: e.target.value})} className="w-full p-2 border border-gray-300 rounded" /></div>
                </div>
                <div><label className="block text-xs font-bold text-slate-700 uppercase mb-1">Image URL</label><input type="text" value={blogForm.image} onChange={(e) => setBlogForm({...blogForm, image: e.target.value})} className="w-full p-2 border border-gray-300 rounded" /></div>
                <div><label className="block text-xs font-bold text-slate-700 uppercase mb-1">Excerpt</label><textarea value={blogForm.excerpt} onChange={(e) => setBlogForm({...blogForm, excerpt: e.target.value})} className="w-full p-2 border border-gray-300 rounded h-20" /></div>
                <div><label className="block text-xs font-bold text-slate-700 uppercase mb-1">Content</label><textarea value={blogForm.content} onChange={(e) => setBlogForm({...blogForm, content: e.target.value})} className="w-full p-4 border border-gray-300 rounded h-64 font-mono text-sm" /></div>
             </div>
             <div className="p-5 border-t border-gray-100 flex justify-end gap-3">
                <button onClick={() => setEditingPost(null)} className="px-4 py-2 text-sm font-bold text-slate-500 hover:bg-gray-100 rounded-lg">Cancel</button>
                <button onClick={savePost} className="px-6 py-2 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg">Publish</button>
             </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Admin;
