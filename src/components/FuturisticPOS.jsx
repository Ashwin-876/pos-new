import React, { useState, useEffect, useRef } from 'react';
import { 
  Scan, ShoppingCart, AlertTriangle, CheckCircle, Package, 
  CreditCard, Trash2, Clock, Search, ChevronRight, Zap
} from 'lucide-react';
import './FuturisticPOS.css';

const MOCK_PRODUCTS = [
  { id: 1, name: "Organic Milk 1L", price: 4.50, expiry: "2026-01-25", status: "safe", batch: "BT-202X", image: "🥛" },
  { id: 2, name: "Fresh Bread", price: 2.20, expiry: "2026-01-23", status: "warning", batch: "BT-101Y", image: "🍞" },
  { id: 3, name: "Greek Yogurt", price: 3.80, expiry: "2026-01-20", status: "expired", batch: "BT-999Z", image: "🥣" },
  { id: 4, name: "Green Apple", price: 0.80, expiry: "2026-02-10", status: "safe", batch: "BT-FRU1", image: "🍏" },
  { id: 5, name: "Cheddar Cheese", price: 5.50, expiry: "2026-01-24", status: "warning", batch: "BT-CHZ2", image: "🧀" },
];

const FuturisticPOS = () => {
  const [cart, setCart] = useState([]);
  const [isScanning, setIsScanning] = useState(false);
  const [lastScannedId, setLastScannedId] = useState(null);
  const scrollContainerRef = useRef(null);

  // Auto-scroll to bottom of cart
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, [cart]);

  const handleScan = () => {
    setIsScanning(true);
    // Simulate scan delay
    setTimeout(() => {
      const randomProduct = MOCK_PRODUCTS[Math.floor(Math.random() * MOCK_PRODUCTS.length)];
      const newItem = { ...randomProduct, uniqueId: Date.now() };
      
      setCart(prev => [...prev, newItem]);
      setLastScannedId(newItem.uniqueId);
      setIsScanning(false);
    }, 600);
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'safe': return 'text-green-500';
      case 'warning': return 'text-yellow-500';
      case 'expired': return 'text-red-500';
      default: return 'text-slate-500';
    }
  };

  const startReScan = () => {
     setCart([]);
  }

  const calculateTotal = () => {
    return cart.reduce((acc, item) => acc + item.price, 0).toFixed(2);
  };

  return (
    <div className="futuristic-pos flex flex-col h-full bg-slate-50">
      {/* Top Header */}
      <header className="glass-panel mx-6 mt-4 p-4 flex justify-between items-center z-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-green-400 to-emerald-600 flex items-center justify-center text-white shadow-lg shadow-green-200">
            <Zap size={24} fill="currentColor" />
          </div>
          <div>
             <h1 className="text-xl font-bold text-slate-800 tracking-tight">Expronix <span className="font-light text-slate-500">Retail OS</span></h1>
             <p className="text-[10px] uppercase font-bold text-green-600 tracking-widest">Live Safety Monitoring</p>
          </div>
        </div>
        
        <div className="flex items-center gap-6">
           <div className="flex gap-2 text-sm text-slate-500 bg-white/50 px-3 py-1.5 rounded-full border border-white/60">
              <Clock size={18} className="text-green-600" />
              <span>Shift: 08:00 - 16:00</span>
           </div>
           <div className="w-10 h-10 rounded-full bg-slate-200 border-2 border-white shadow-sm overflow-hidden">
             <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="User" />
           </div>
        </div>
      </header>

      {/* Main Stage */}
      <main className="stage-3d flex-1 overflow-hidden relative">
        
        {/* Left Panel - Scanner & Quick Keys */}
        <section className="w-1/4 h-full flex flex-col gap-4 py-4 pl-4 float-anim" style={{ animationDelay: '0.5s' }}>
          <div className="glass-panel flex-1 p-6 flex flex-col items-center justify-center text-center relative overflow-hidden group">
             <div className="absolute inset-0 bg-gradient-to-b from-transparent to-green-50/50 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
             
             <div 
               onClick={handleScan}
               className={`w-40 h-40 rounded-full border-[6px] ${isScanning ? 'border-green-400 animate-pulse' : 'border-slate-100'} 
               flex items-center justify-center cursor-pointer transition-all duration-300 hover:scale-105 hover:bg-white shadow-xl`}
             >
                <Scan size={64} className={isScanning ? 'text-green-500' : 'text-slate-400'} />
             </div>
             
             <h2 className="mt-6 text-2xl font-bold text-slate-700">Tap to Scan</h2>
             <p className="text-slate-400 mt-2 text-sm max-w-[200px]">Simulate RFID/Barcode scan for product entry</p>
             
             <div className="mt-8 w-full">
                <div className="relative">
                  <input 
                    type="text" 
                    placeholder="Enter ID manually..." 
                    className="w-full bg-white/50 border border-slate-200 rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-green-400 transition-all font-medium text-slate-600 placeholder:text-slate-400" 
                  />
                  <Search className="absolute left-3 top-3.5 text-slate-400" size={18} />
                </div>
             </div>
          </div>
          
          <div className="glass-panel p-4 h-1/3">
             <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Quick Categories</h3>
             <div className="grid grid-cols-2 gap-2">
                {['Produce', 'Dairy', 'Bakery', 'Frozen'].map(cat => (
                  <button key={cat} className="bg-white/60 hover:bg-green-50 border border-slate-100 rounded-lg py-3 text-sm font-semibold text-slate-600 transition-colors">
                    {cat}
                  </button>
                ))}
             </div>
          </div>
        </section>

        {/* Center Panel - The 3D Feed */}
        <section className="flex-1 h-full py-4 perspective-container px-4">
           <div className="h-full flex flex-col">
              <div className="flex justify-between items-end mb-4 px-2">
                 <h2 className="text-2xl font-bold text-slate-800">Current Cart <span className="text-green-500 text-lg ml-2">({cart.length} items)</span></h2>
                 {cart.length > 0 && <button onClick={startReScan} className="text-slate-400 hover:text-red-500 text-sm flex gap-1 items-center"><Trash2 size={14}/> Clear</button>}
              </div>

              {/* Scrollable Container for 3D Cards */}
              <div ref={scrollContainerRef} className="flex-1 custom-scroll overflow-y-auto pr-4 pb-20 mask-bottom">
                 {cart.length === 0 ? (
                   <div className="h-full flex flex-col items-center justify-center text-slate-300 opacity-60">
                      <Package size={64} className="mb-4" />
                      <p className="text-lg font-light">Ready to process items</p>
                   </div>
                 ) : (
                   cart.map((item, index) => (
                      <div 
                        key={item.uniqueId} 
                        className={`product-card-3d-container card-enter-active`}
                        style={{ animationDelay: `${index * 0.05}s` }}
                      >
                         <div className={`product-card-3d p-4 flex items-center justify-between
                            ${item.status === 'safe' ? 'glow-safe' : item.status === 'warning' ? 'glow-warning' : 'glow-expired'}
                         `}>
                            {/* Left: Check Icon & Image */}
                            <div className="flex items-center gap-4">
                               <div className={`w-12 h-12 rounded-full flex items-center justify-center bg-slate-50 text-2xl ${item.uniqueId === lastScannedId ? 'animate-bounce' : ''}`}>
                                  {item.image}
                               </div>
                               <div>
                                  <h3 className="font-bold text-slate-800 text-lg">{item.name}</h3>
                                  <div className="flex items-center gap-2 text-xs font-medium">
                                     <span className="text-slate-400">Batch: {item.batch}</span>
                                     <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                                     <span className={`${getStatusColor(item.status)} uppercase`}>
                                        {item.status === 'warning' ? 'Near Expiry' : item.status}
                                     </span>
                                  </div>
                               </div>
                            </div>
                            
                            {/* Middle: Expiry Date */}
                            <div className="text-center">
                               <p className="text-[10px] text-slate-400 uppercase tracking-wide">Expires</p>
                               <p className={`font-mono font-bold ${item.status === 'expired' ? 'text-red-500' : 'text-slate-600'}`}>
                                 {item.expiry}
                               </p>
                            </div>

                            {/* Right: Price */}
                            <div className="flex items-center gap-4">
                               <div className="text-right">
                                  <p className="text-xl font-bold text-slate-800">${item.price.toFixed(2)}</p>
                                  <p className="text-xs text-slate-400">Qty: 1</p>
                               </div>
                               <div className="p-2 hover:bg-slate-100 rounded-lg cursor-pointer text-slate-300 hover:text-slate-500">
                                  <ChevronRight size={20} />
                               </div>
                            </div>
                         </div>
                      </div>
                   ))
                 )}
              </div>
           </div>
        </section>

        {/* Right Panel - Totals & Actions */}
        <section className="w-[28%] h-full py-4 pr-6">
           <div className="glass-panel-dark h-full flex flex-col relative overflow-hidden text-white shadow-2xl shadow-green-900/40">
              
              {/* Background Decoration */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-green-500 opacity-20 blur-[80px] rounded-full pointer-events-none -translate-y-1/2 translate-x-1/2"></div>
              
              <div className="p-6 flex-1">
                 <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                    <ShoppingCart size={20} className="text-green-300" /> Bill Summary
                 </h2>
                 
                 <div className="space-y-4">
                    <div className="flex justify-between items-center text-green-100/60 text-sm">
                       <span>Subtotal</span>
                       <span className="font-mono">${calculateTotal()}</span>
                    </div>
                    <div className="flex justify-between items-center text-green-100/60 text-sm">
                       <span>Tax (8%)</span>
                       <span className="font-mono">${(calculateTotal() * 0.08).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center text-green-100/60 text-sm">
                       <span>Discount</span>
                       <span className="font-mono text-green-300">- $0.00</span>
                    </div>
                    
                    <div className="my-6 border-t border-white/10"></div>
                    
                    <div className="flex justify-between items-end">
                       <span className="text-lg font-bold text-white">Total</span>
                       <span className="text-4xl font-bold text-white font-mono tracking-tight">
                         ${(calculateTotal() * 1.08).toFixed(2)}
                       </span>
                    </div>
                    
                    {/* Alerts Summary */}
                    <div className="mt-8 bg-white/10 rounded-xl p-4 border border-white/10">
                       <div className="flex items-center gap-3 mb-2">
                          <AlertTriangle size={16} className="text-yellow-400" />
                          <span className="text-xs font-bold uppercase tracking-wider text-yellow-100">Safety Alerts</span>
                       </div>
                       <p className="text-xs text-white/70 leading-relaxed">
                          {cart.some(i => i.status === 'expired') 
                             ? "Warning: Cart contains expired items. Manager approval required for checkout." 
                             : cart.some(i => i.status === 'warning') 
                                ? "Note: 1 or more items near expiry date. Discount recommended."
                                : "All items within safe sell-by dates."}
                       </p>
                    </div>
                 </div>
              </div>

              {/* Checkout Button */}
              <div className="p-6 bg-black/20 backdrop-blur-md">
                 <button className="w-full bg-white text-green-800 py-4 rounded-xl font-bold text-lg shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all flex items-center justify-center gap-2 group">
                    <CreditCard size={20} className="group-hover:rotate-12 transition-transform" />
                    Complete Payment
                 </button>
              </div>
           </div>
        </section>
      </main>
    </div>
  );
};

export default FuturisticPOS;
