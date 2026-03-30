import React, { useState, useMemo, useEffect } from 'react';
import { ShoppingCart, Plus, Minus, Trash2, AlertCircle, Search, ScanLine, PlusCircle, X, Receipt, User } from 'lucide-react';
import { isBefore, parseISO, startOfToday, formatDistanceToNow } from 'date-fns';

const POS = ({ products, customers = [], onCheckout }) => {
    // Multi-counter state
    const [counters, setCounters] = useState(() => {
        const saved = localStorage.getItem('expronix_pos_counters');
        if (saved) {
            try {
                return JSON.parse(saved);
            } catch (e) {
                console.error("Failed to parse saved counters", e);
            }
        }
        return [{ id: Date.now(), name: 'Counter 1', cart: [], paymentMethod: 'CASH', customerId: null }];
    });
    const [activeCounterIndex, setActiveCounterIndex] = useState(0);
    const [search, setSearch] = useState('');
    const [customerSearch, setCustomerSearch] = useState('');

    const today = startOfToday();

    // Persist counters
    useEffect(() => {
        localStorage.setItem('expronix_pos_counters', JSON.stringify(counters));
    }, [counters]);

    const activeCounter = counters[activeCounterIndex] || counters[0];
    const cart = activeCounter.cart;
    const paymentMethod = activeCounter.paymentMethod;
    const activeCustomer = useMemo(() => {
        return customers.find(c => c.id === activeCounter.customerId);
    }, [customers, activeCounter.customerId]);

    const activeProducts = useMemo(() => {
        return products.filter(p =>
            p.name.toLowerCase().includes(search.toLowerCase())
        );
    }, [products, search]);

    const updateCounter = (index, updates) => {
        setCounters(prev => prev.map((c, i) => i === index ? { ...c, ...updates } : c));
    };

    const addNewCounter = () => {
        const newCounter = {
            id: Date.now(),
            name: `Counter ${counters.length + 1}`,
            cart: [],
            paymentMethod: 'CASH',
            customerId: null
        };
        setCounters([...counters, newCounter]);
        setActiveCounterIndex(counters.length);
    };

    const removeCounter = (e, index) => {
        e.stopPropagation();
        if (counters.length === 1) {
            // Just clear the current one instead of removing if it's the last one
            updateCounter(0, { cart: [], paymentMethod: 'CASH', customerId: null });
            return;
        }
        const newCounters = counters.filter((_, i) => i !== index);
        setCounters(newCounters);
        if (activeCounterIndex >= newCounters.length) {
            setActiveCounterIndex(newCounters.length - 1);
        } else if (activeCounterIndex === index) {
            setActiveCounterIndex(Math.max(0, index - 1));
        }
    };

    const addToCart = (product) => {
        const expiry = parseISO(product.expiryDate);
        if (isBefore(expiry, today)) {
            alert("Cannot sell expired product!");
            return;
        }

        const existing = cart.find(item => item.id === product.id);
        let newCart;
        if (existing) {
            if (existing.qty >= product.stock) return;
            newCart = cart.map(item =>
                item.id === product.id ? { ...item, qty: item.qty + 1 } : item
            );
        } else {
            newCart = [...cart, { ...product, qty: 1 }];
        }
        updateCounter(activeCounterIndex, { cart: newCart });
    };

    const removeFromCart = (id) => {
        const newCart = cart.filter(item => item.id !== id);
        updateCounter(activeCounterIndex, { cart: newCart });
    };

    const updateQty = (id, delta) => {
        const newCart = cart.map(item => {
            if (item.id === id) {
                const newQty = item.qty + delta;
                if (newQty <= 0) return item;
                if (newQty > item.stock) return item;
                return { ...item, qty: newQty };
            }
            return item;
        });
        updateCounter(activeCounterIndex, { cart: newCart });
    };

    const total = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

    const handleCheckout = () => {
        if (cart.length === 0) return;
        const subtotal = total;
        const tax = total * 0.05;
        const grandTotal = total + tax;
        onCheckout(cart, { subtotal, tax, total: grandTotal }, paymentMethod, activeCounter.customerId);

        // Clear current cart after checkout
        updateCounter(activeCounterIndex, { cart: [], paymentMethod: 'CASH', customerId: null });
    };

    return (
        <div className="flex flex-col gap-4 h-[calc(100vh-8rem)]">
            {/* Counter Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
                {counters.map((counter, idx) => (
                    <div
                        key={counter.id}
                        onClick={() => setActiveCounterIndex(idx)}
                        className={`
                            group flex items-center gap-2 px-4 py-2 rounded-xl cursor-pointer transition-all border whitespace-nowrap
                            ${activeCounterIndex === idx
                                ? 'bg-primary border-primary text-white shadow-md'
                                : 'bg-white border-slate-200 text-slate-600 hover:border-primary/50'}
                        `}
                    >
                        <Receipt size={16} />
                        <span className="text-sm font-semibold">{counter.name}</span>
                        {counter.cart.length > 0 && (
                            <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${activeCounterIndex === idx ? 'bg-white text-primary' : 'bg-primary/10 text-primary'}`}>
                                {counter.cart.length}
                            </span>
                        )}
                        <button
                            onClick={(e) => removeCounter(e, idx)}
                            className={`p-0.5 rounded-full hover:bg-black/10 transition-colors ${counters.length === 1 && counter.cart.length === 0 ? 'hidden' : ''}`}
                        >
                            <X size={14} />
                        </button>
                    </div>
                ))}
                <button
                    onClick={addNewCounter}
                    className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition-all border border-transparent"
                >
                    <PlusCircle size={16} />
                    <span className="text-sm font-semibold whitespace-nowrap">New Bill</span>
                </button>
            </div>

            <div className="flex gap-6 flex-1 min-h-0">
                {/* Product Selection Area */}
                <div className="flex-1 flex flex-col min-w-0">
                    <div className="flex gap-4 mb-6">
                        <div className="relative flex-1">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                            <input
                                type="text"
                                placeholder="Search products by name, barcode..."
                                className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl shadow-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                            />
                        </div>
                        <button className="px-4 py-2 bg-white border border-slate-200 rounded-xl shadow-sm text-slate-600 hover:text-primary hover:border-primary transition-all flex items-center gap-2">
                            <ScanLine size={20} />
                            <span className="hidden sm:inline">Scan Barcode</span>
                        </button>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 overflow-y-auto pr-2 pb-2">
                        {activeProducts.map(product => {
                            const expiry = parseISO(product.expiryDate);
                            const isExpired = isBefore(expiry, today);
                            const expiringSoon = !isExpired && isBefore(expiry, new Date(Date.now() + 3 * 24 * 60 * 60 * 1000));

                            return (
                                <button
                                    key={product.id}
                                    onClick={() => !isExpired && addToCart(product)}
                                    disabled={isExpired}
                                    className={`
                                        text-left p-4 rounded-xl border transition-all duration-200 flex flex-col h-full bg-white relative outline-none focus:ring-2 focus:ring-primary/50
                                        ${isExpired
                                            ? 'opacity-60 grayscale border-slate-100 cursor-not-allowed'
                                            : 'border-slate-200 hover:border-primary hover:shadow-lg hover:-translate-y-1 cursor-pointer'
                                        }
                                    `}
                                >
                                    <div className="mb-auto">
                                        <div className="font-semibold text-slate-800 line-clamp-2 leading-tight mb-1">{product.name}</div>
                                        <div className="text-xs text-slate-500 mb-2">Stock: {product.stock}</div>
                                    </div>

                                    <div className="mt-2 space-y-2">
                                        {isExpired ? (
                                            <div className="flex items-center gap-1 text-[10px] font-bold text-red-500 bg-red-50 px-2 py-1 rounded-full w-fit">
                                                <AlertCircle size={10} /> EXPIRED
                                            </div>
                                        ) : expiringSoon ? (
                                            <div className="text-[10px] font-bold text-amber-500 bg-amber-50 px-2 py-1 rounded-full w-fit">
                                                Expiring {formatDistanceToNow(expiry, { addSuffix: true })}
                                            </div>
                                        ) : (
                                            <div className="h-5"></div> /* Spacer */
                                        )}

                                        <div className="font-bold text-primary text-lg">₹{product.price.toFixed(2)}</div>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Cart Panel */}
                <div className="w-96 bg-white rounded-2xl shadow-xl border border-slate-100 flex flex-col overflow-hidden shrink-0">
                    <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                        <h2 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                            <ShoppingCart size={20} className="text-primary" />
                            {activeCounter.name}
                        </h2>
                        <span className="text-xs font-semibold bg-primary/10 text-primary px-2 py-1 rounded-md">
                            {cart.length} Items
                        </span>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                        {cart.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-4">
                                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center">
                                    <ShoppingCart size={24} className="opacity-50" />
                                </div>
                                <p>Your cart is empty</p>
                            </div>
                        ) : (
                            cart.map(item => (
                                <div key={item.id} className="flex gap-4 bg-white p-4 rounded-2xl border border-slate-100 hover:border-primary/20 transition-all group shadow-sm hover:shadow-md">
                                    <div className="flex-1 min-w-0">
                                        <div className="font-bold text-slate-800 text-base truncate">{item.name}</div>
                                        <div className="text-sm text-slate-500 font-medium">
                                            ₹{item.price.toFixed(2)} x {item.qty}
                                        </div>
                                    </div>

                                    <div className="flex flex-col items-end justify-between gap-3">
                                        <button
                                            onClick={() => removeFromCart(item.id)}
                                            className="text-slate-300 hover:text-red-500 transition-colors p-1"
                                        >
                                            <Trash2 size={16} />
                                        </button>

                                        <div className="flex items-center gap-3 bg-slate-50 rounded-xl p-1.5">
                                            <button
                                                className="w-7 h-7 flex items-center justify-center bg-white rounded-lg shadow-sm text-slate-600 hover:text-primary hover:bg-primary/5 active:scale-95 transition-all"
                                                onClick={() => updateQty(item.id, -1)}
                                            >
                                                <Minus size={14} />
                                            </button>
                                            <span className="text-sm font-bold w-6 text-center">{item.qty}</span>
                                            <button
                                                className="w-7 h-7 flex items-center justify-center bg-white rounded-lg shadow-sm text-slate-600 hover:text-primary hover:bg-primary/5 active:scale-95 transition-all"
                                                onClick={() => updateQty(item.id, 1)}
                                            >
                                                <Plus size={14} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    <div className="p-4 bg-slate-50 border-t border-slate-100 space-y-4">
                        {/* Customer Selection */}
                        <div className="bg-white p-3 rounded-xl shadow-sm border border-slate-200">
                            {activeCustomer ? (
                                <div className="flex justify-between items-center">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                                            <User size={16} />
                                        </div>
                                        <div>
                                            <div className="text-sm font-bold text-slate-800">{activeCustomer.name}</div>
                                            <div className="text-xs text-slate-500">Points: {activeCustomer.points || 0}</div>
                                        </div>
                                    </div>
                                    <button onClick={() => updateCounter(activeCounterIndex, { customerId: null })} className="p-1 text-slate-400 hover:text-red-500 rounded-full hover:bg-slate-50">
                                        <X size={16} />
                                    </button>
                                </div>
                            ) : (
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                    <input
                                        type="text"
                                        placeholder="Search Customer..."
                                        className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                                        value={customerSearch}
                                        onChange={e => setCustomerSearch(e.target.value)}
                                    />
                                    {customerSearch && (
                                        <div className="absolute bottom-full left-0 right-0 mb-2 bg-white rounded-xl shadow-xl border border-slate-100 max-h-48 overflow-y-auto z-10">
                                            {customers
                                                .filter(c => c.name.toLowerCase().includes(customerSearch.toLowerCase()) || c.phone.includes(customerSearch))
                                                .map(c => (
                                                    <button
                                                        key={c.id}
                                                        className="w-full text-left px-4 py-2 hover:bg-slate-50 flex items-center justify-between group border-b border-slate-50 last:border-none"
                                                        onClick={() => {
                                                            updateCounter(activeCounterIndex, { customerId: c.id });
                                                            setCustomerSearch('');
                                                        }}
                                                    >
                                                        <span className="font-medium text-slate-700 text-sm">{c.name}</span>
                                                        <span className="text-xs text-slate-400 group-hover:text-primary">{c.phone}</span>
                                                    </button>
                                                ))}
                                            {customers.filter(c => c.name.toLowerCase().includes(customerSearch.toLowerCase()) || c.phone.includes(customerSearch)).length === 0 && (
                                                <div className="p-3 text-center text-xs text-slate-400">No customers found</div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                        {/* Payment Method Selector */}
                        <div className="grid grid-cols-3 gap-2 bg-slate-100 p-2 rounded-xl">
                            {[
                                { id: 'CASH', label: 'Cash' },
                                { id: 'UPI', label: 'UPI' },
                                { id: 'CARD', label: 'Card' }
                            ].map(method => (
                                <button
                                    key={method.id}
                                    onClick={() => updateCounter(activeCounterIndex, { paymentMethod: method.id })}
                                    className={`py-2 px-1 text-[10px] font-bold rounded-lg transition-all border-2 ${paymentMethod === method.id
                                        ? 'bg-white border-primary text-primary shadow-sm'
                                        : 'bg-transparent border-transparent text-slate-500 hover:bg-white/50 hover:text-slate-700'}`}
                                >
                                    {method.label}
                                </button>
                            ))}
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between text-sm text-slate-500">
                                <span>Subtotal</span>
                                <span>₹{total.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-sm text-slate-500">
                                <span>Tax (5%)</span>
                                <span>₹{(total * 0.05).toFixed(2)}</span>
                            </div>
                            <div className="pt-3 border-t border-slate-200 flex justify-between text-xl font-bold text-slate-800">
                                <span>Total</span>
                                <span>₹{(total * 1.05).toFixed(2)}</span>
                            </div>
                        </div>

                        <button
                            className={`w-full py-4 text-white font-semibold rounded-xl text-lg flex items-center justify-center gap-2 shadow-lg transition-all
                                ${cart.length === 0
                                    ? 'bg-slate-300 cursor-not-allowed shadow-none'
                                    : 'bg-primary hover:bg-primary-dark shadow-primary/25 hover:shadow-primary/40 active:scale-[0.98]'
                                }`}
                            disabled={cart.length === 0}
                            onClick={handleCheckout}
                        >
                            Checkout & Print
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default POS;
