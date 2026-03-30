import React, { useState, useEffect } from 'react';
import { LayoutDashboard, ShoppingCart, Package, Settings as SettingsIcon, Users, FileText, Search, Menu, LogOut, X, Truck, Wallet, Maximize, Minimize } from 'lucide-react';
import Dashboard from './components/Dashboard';
import POS from './components/POS';
import Inventory from './components/Inventory';
import Login from './components/Login';
import BillModal from './components/BillModal';
import Dealers from './components/Dealers';
import Customers from './components/Customers';
import VerifyBill from './components/VerifyBill';
import Settings from './components/Settings';
import SessionManager from './components/SessionManager';
import { productApi, customerApi, salesApi, sessionApi } from './api/api';
import { initialProducts } from './data/products';
import { initialCustomers } from './data/customers';
import { initialDealers, initialTransactions } from './data/dealers';
import { ROLE_PERMISSIONS, PERMISSIONS } from './data/users';

function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('expronix_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [activeSession, setActiveSession] = useState(null);

  const [activeTab, setActiveTab] = useState('dashboard');

  const [products, setProducts] = useState(() => {
    const saved = localStorage.getItem('expronix_products_v2');
    return saved ? JSON.parse(saved) : initialProducts;
  });

  const [customers, setCustomers] = useState(() => {
    const saved = localStorage.getItem('expronix_customers_v3');
    return saved ? JSON.parse(saved) : initialCustomers;
  });

  const [dealers, setDealers] = useState(() => {
    const saved = localStorage.getItem('expronix_dealers');
    return saved ? JSON.parse(saved) : initialDealers;
  });

  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem('expronix_transactions');
    return saved ? JSON.parse(saved) : initialTransactions;
  });

  const [currentBill, setCurrentBill] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [inventoryFilter, setInventoryFilter] = useState(null);

  // Full Screen Toggle
  const toggleFullScreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  };

  useEffect(() => {
    const handleFullScreenChange = () => {
      setIsFullScreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullScreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullScreenChange);
  }, []);

  // Persistence Effects
  useEffect(() => {
    if (products.length > 0) localStorage.setItem('expronix_products_v2', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    if (customers.length > 0) localStorage.setItem('expronix_customers_v3', JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem('expronix_dealers', JSON.stringify(dealers));
  }, [dealers]);

  useEffect(() => {
    localStorage.setItem('expronix_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('expronix_user', JSON.stringify(currentUser));
  }, [currentUser]);



  const fetchData = React.useCallback(async () => {
    try {
      const [productsRes, customersRes] = await Promise.all([
        productApi.getAll(),
        customerApi.getAll()
      ]);
      setProducts(productsRes.data);
      setCustomers(customersRes.data);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }, []);

  useEffect(() => {
    if (currentUser) {
      fetchData();

      // Check for active session from localStorage first (offline mode)
      const savedSession = localStorage.getItem('expronix_active_session');
      if (savedSession) {
        try {
          const session = JSON.parse(savedSession);
          setActiveSession(session);
        } catch (err) {
          console.error("Error parsing saved session:", err);
          localStorage.removeItem('expronix_active_session');
        }
      } else {
        // Try to check backend if no local session
        sessionApi.getActive().then(res => {
          if (res.data) {
            const data = res.data;
            const session = {
              ...data,
              startTime: data.start_time,
              openingCash: parseFloat(data.opening_cash),
              cashSales: parseFloat(data.cashSales || 0),
              upiSales: parseFloat(data.upiSales || 0),
              cardSales: parseFloat(data.cardSales || 0),
              salesCount: data.salesCount || 0
            };
            setActiveSession(session);
            localStorage.setItem('expronix_active_session', JSON.stringify(session));
          }
        }).catch(err => {
          console.warn("Backend unavailable, using offline mode only", err);
        });
      }
    }
  }, [currentUser, fetchData]);

  const handleLogin = (user) => {
    setCurrentUser(user);
    setActiveTab('dashboard');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setActiveTab('dashboard');
  };

  const handleStartSession = async (openingCash) => {
    try {
      // Try backend first, fallback to offline mode
      let newSession;
      try {
        const res = await sessionApi.start({ opening_cash: openingCash });
        newSession = {
          ...res.data,
          startTime: res.data.start_time,
          openingCash: parseFloat(res.data.opening_cash),
          cashSales: 0,
          upiSales: 0,
          cardSales: 0,
          salesCount: 0
        };
      } catch (apiError) {
        console.warn("Backend unavailable, using offline mode", apiError);
        // Create session locally
        newSession = {
          id: `SESSION-${Date.now()}`,
          user_id: currentUser.id,
          startTime: new Date().toISOString(),
          openingCash: parseFloat(openingCash || 0),
          cashSales: 0,
          upiSales: 0,
          cardSales: 0,
          salesCount: 0,
          offline: true
        };
      }

      // Save to localStorage
      localStorage.setItem('expronix_active_session', JSON.stringify(newSession));
      setActiveSession(newSession);
      setActiveTab('pos');
    } catch (error) {
      console.error("Failed to start session", error);
      alert("Failed to start session. Please try again.");
    }
  };

  const handleEndSession = async ({ closingCash, expectedCash }) => {
    try {
      const endedSession = {
        ...activeSession,
        endTime: new Date().toISOString(),
        closingCash: parseFloat(closingCash || 0),
        expectedCash: parseFloat(expectedCash || 0),
        difference: parseFloat(closingCash || 0) - parseFloat(expectedCash || 0),
        userName: currentUser.name,
        userId: currentUser.id
      };

      // Try to save to backend if available
      try {
        await sessionApi.end({
          session_id: activeSession.id,
          closing_cash: closingCash,
          expected_cash: expectedCash
        });
      } catch (apiError) {
        console.warn("Backend unavailable, session saved locally only", apiError);
      }

      // Save to session history in localStorage
      const sessionHistory = JSON.parse(localStorage.getItem('expronix_session_history') || '[]');
      sessionHistory.unshift(endedSession); // Add to beginning
      localStorage.setItem('expronix_session_history', JSON.stringify(sessionHistory.slice(0, 50))); // Keep last 50 sessions

      // Clear active session
      localStorage.removeItem('expronix_active_session');
      setActiveSession(null);
      setActiveTab('sessions');
    } catch (error) {
      console.error("Failed to end session", error);
      alert("Failed to end session. Please try again.");
    }
  };

  const handleCheckout = async (cartItems, total, paymentMethod = 'CASH', customerId = null) => {
    if (!activeSession) {
      alert("No active session found. Please start a session first.");
      setActiveTab('sessions');
      return;
    }

    try {
      const saleData = {
        customer_id: customerId,
        user_id: currentUser.id,
        session_id: activeSession.id,
        total_amount: total.total,
        tax_amount: total.tax,
        payment_mode: paymentMethod,
        items: cartItems.map(item => ({
          product_id: item.id,
          batch_id: item.batch_id || 1,
          quantity: item.qty,
          unit_price: item.price,
          total: item.price * item.qty
        }))
      };

      let invoiceNumber;
      try {
        const response = await salesApi.create(saleData);
        invoiceNumber = response.data.invoice_number;
        fetchData();
      } catch (apiError) {
        invoiceNumber = `INV-${Date.now()}`;
      }

      // Update active session totals
      setActiveSession(prev => {
        const updatedSession = {
          ...prev,
          cashSales: paymentMethod === 'CASH' ? prev.cashSales + total.total : prev.cashSales,
          upiSales: paymentMethod === 'UPI' ? prev.upiSales + total.total : prev.upiSales,
          cardSales: paymentMethod === 'CARD' ? (prev.cardSales || 0) + total.total : (prev.cardSales || 0),
          salesCount: prev.salesCount + 1
        };
        // Persist to localStorage
        localStorage.setItem('expronix_active_session', JSON.stringify(updatedSession));
        return updatedSession;
      });

      // Update Customer Points & Stats
      if (customerId) {
        const pointsEarned = Math.floor(total.total / 100);
        setCustomers(prevCustomers => prevCustomers.map(c => {
          if (c.id === customerId) {
            return {
              ...c,
              totalSpent: (c.totalSpent || 0) + total.total,
              points: (c.points || 0) + pointsEarned,
              lastVisit: new Date().toISOString()
            };
          }
          return c;
        }));
      }

      const bill = {
        id: invoiceNumber,
        sessionId: activeSession.id,
        date: new Date().toISOString(),
        items: cartItems,
        total: total.total,
        paymentMethod: paymentMethod,
        customerId: customerId
      };

      const existingBills = JSON.parse(localStorage.getItem('expronix_bills') || '[]');
      localStorage.setItem('expronix_bills', JSON.stringify([...existingBills, bill]));
      setCurrentBill(bill);

    } catch (error) {
      console.error("Checkout process failed:", error);
      alert("Unexpected error during checkout.");
    }
  };

  const hasPermission = (permission) => {
    if (!currentUser) return false;
    return ROLE_PERMISSIONS[currentUser.role]?.includes(permission);
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, permission: PERMISSIONS.VIEW_DASHBOARD },
    { id: 'sessions', label: 'Session / Handover', icon: Wallet, permission: PERMISSIONS.PERFORM_BILLING },
    { id: 'pos', label: 'Billing / POS', icon: ShoppingCart, permission: PERMISSIONS.PERFORM_BILLING },
    { id: 'inventory', label: 'Inventory', icon: Package, permission: PERMISSIONS.MANAGE_INVENTORY },
    { id: 'customers', label: 'Customers', icon: Users, permission: PERMISSIONS.MANAGE_CUSTOMERS },
    { id: 'dealers', label: 'Dealers', icon: Truck, permission: PERMISSIONS.MANAGE_DEALERS },
    { id: 'settings', label: 'Settings', icon: SettingsIcon, permission: PERMISSIONS.MANAGE_SETTINGS },
  ].filter(item => hasPermission(item.permission));

  const renderContent = () => {
    if (activeTab === 'pos' && !activeSession) {
      return (
        <div className="flex flex-col items-center justify-center h-[60vh] text-center">
          <div className="w-16 h-16 bg-amber-50 text-amber-500 rounded-full flex items-center justify-center mb-4">
            <Wallet size={32} />
          </div>
          <h2 className="text-xl font-bold text-slate-800">Session Required</h2>
          <p className="text-slate-500 mt-2 max-w-sm">You must start a session and verify your opening cash before you can perform billing operations.</p>
          <button
            onClick={() => setActiveTab('sessions')}
            className="mt-6 bg-primary text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-primary/20 transition-all hover:bg-primary-dark"
          >
            Start Session
          </button>
        </div>
      );
    }

    switch (activeTab) {
      case 'dashboard': return <Dashboard products={products} hasPermission={hasPermission} onNavigate={(tab, filter) => {
        if (filter) setInventoryFilter(filter);
        setActiveTab(tab);
      }} />;
      case 'sessions': return <SessionManager user={currentUser} activeSession={activeSession} onStartSession={handleStartSession} onEndSession={handleEndSession} hasPermission={hasPermission} />;
      case 'pos': return <POS products={products} customers={customers} onCheckout={handleCheckout} hasPermission={hasPermission} />;
      case 'inventory': return <Inventory products={products} setProducts={setProducts} hasPermission={hasPermission} dealers={dealers} transactions={transactions} initialFilters={inventoryFilter} />;
      case 'customers': return <Customers customers={customers} setCustomers={setCustomers} hasPermission={hasPermission} />;
      case 'dealers': return <Dealers products={products} setProducts={setProducts} hasPermission={hasPermission} dealers={dealers} setDealers={setDealers} transactions={transactions} setTransactions={setTransactions} />;
      case 'settings': return <Settings hasPermission={hasPermission} />;
      default: return <Dashboard products={products} hasPermission={hasPermission} />;
    }
  };

  const isVerifyPage = window.location.pathname === '/verify' || window.location.pathname.includes('verify');
  if (isVerifyPage) return <VerifyBill />;

  if (!currentUser) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="flex h-screen bg-surface font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className={`${isSidebarOpen ? 'w-64' : 'w-20'} bg-white border-r border-border flex flex-col transition-all duration-300 z-20`}>
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white shrink-0">
            <LayoutDashboard size={20} />
          </div>
          {isSidebarOpen && <span className="font-bold text-xl text-slate-800">Expronix</span>}
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200
                ${activeTab === item.id ? 'bg-primary text-white shadow-md shadow-primary/25' : 'text-slate-500 hover:bg-slate-50 hover:text-primary'}`}
            >
              <item.icon size={20} />
              {isSidebarOpen && <span className="font-medium text-sm">{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100 mt-auto">
          {isSidebarOpen ? (
            <div className="text-center py-4 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.3em]">Expronix POS v2.4</p>
              <p className="text-[8px] text-slate-500 mt-1 uppercase">Standard License</p>
            </div>
          ) : (
            <div className="w-10 h-1 bg-slate-100 mx-auto rounded-full"></div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        <header className="h-16 bg-white/80 backdrop-blur-md border-b border-border flex items-center justify-between px-8 z-10 sticky top-0">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 lg:hidden">
              <Menu size={20} />
            </button>
            <h1 className="text-xl font-bold text-slate-800 capitalize">
              {navItems.find(i => i.id === activeTab)?.label || 'Expronix POS'}
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={toggleFullScreen}
              className="p-2 text-slate-500 hover:bg-slate-100 rounded-full transition-colors hidden sm:block"
              title={isFullScreen ? "Exit Full Screen" : "Enter Full Screen"}
            >
              {isFullScreen ? <Minimize size={20} /> : <Maximize size={20} />}
            </button>

            <div className="relative">
              <button
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className={`flex items-center gap-3 pl-4 border-l border-slate-200 transition-all hover:opacity-80 ${isUserMenuOpen ? 'opacity-80' : ''}`}
              >
                <div className="text-right hidden sm:block">
                  <div className="text-sm font-semibold text-slate-700">{currentUser.name}</div>
                  <div className="text-[10px] font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded uppercase tracking-tighter">{currentUser.role}</div>
                </div>
                <div className="relative">
                  <img src={currentUser.avatar} alt="Avatar" className="w-10 h-10 rounded-full border-2 border-white shadow-sm object-cover" />
                  <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full"></div>
                </div>
              </button>

              {isUserMenuOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setIsUserMenuOpen(false)}></div>
                  <div className="absolute right-0 mt-3 w-64 bg-white rounded-2xl shadow-2xl border border-slate-100 py-2 z-40 animate-in fade-in zoom-in-95 duration-150 origin-top-right">
                    <div className="px-4 py-3 border-b border-slate-50 flex items-center gap-3">
                      <img src={currentUser.avatar} className="w-10 h-10 rounded-full border border-slate-100" />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-800 truncate">{currentUser.name}</p>
                        <p className="text-[10px] text-slate-400 font-bold uppercase">{currentUser.role}</p>
                      </div>
                    </div>

                    <div className="p-2">
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-red-500 hover:bg-red-50 transition-all font-bold text-xs"
                      >
                        <LogOut size={16} /> LOGOUT SYSTEM
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-auto p-8">
          <div className="max-w-7xl mx-auto">
            {renderContent()}
          </div>
        </div>
      </main>

      <BillModal bill={currentBill} onClose={() => setCurrentBill(null)} />
    </div>
  );
}

export default App;
