import React, { useState, useEffect } from 'react';
import { initialDealers, initialTransactions } from '../data/dealers';
import { Plus, Search, DollarSign, Package, Users, Filter, Calendar, Save, X, Phone, Mail, MapPin } from 'lucide-react';
import { format } from 'date-fns';

const Dealers = ({ products, setProducts, dealers, setDealers, transactions, setTransactions }) => {
    const [activeTab, setActiveTab] = useState('list'); // list, stock, cash

    // Local state/effects removed as they are now managed by parent App component
    const [viewDealer, setViewDealer] = useState(null);

    // Modal States
    const [isDealerModalOpen, setIsDealerModalOpen] = useState(false);
    const [isStockModalOpen, setIsStockModalOpen] = useState(false);
    const [isCashModalOpen, setIsCashModalOpen] = useState(false);

    // Form States
    const [dealerForm, setDealerForm] = useState({ name: '', contact: '', email: '', address: '' });
    const [stockForm, setStockForm] = useState({ dealerId: '', productId: '', quantity: '', costPrice: '', date: new Date().toISOString().split('T')[0] });
    const [cashForm, setCashForm] = useState({ dealerId: '', amount: '', date: new Date().toISOString().split('T')[0], note: '' });

    // --- Actions ---

    const handleAddDealer = (e) => {
        e.preventDefault();
        const newDealer = {
            id: Date.now(),
            ...dealerForm,
            balance: 0
        };
        setDealers([...dealers, newDealer]);
        setIsDealerModalOpen(false);
        setDealerForm({ name: '', contact: '', email: '', address: '' });
    };

    const handleStockEntry = (e) => {
        e.preventDefault();
        const { dealerId, productId, quantity, costPrice, date } = stockForm;
        const qty = parseInt(quantity);
        const price = parseFloat(costPrice);
        const total = qty * price;

        // 1. Update Product Stock
        const updatedProducts = products.map(p => {
            if (p.id === parseInt(productId)) {
                return { ...p, stock: p.stock + qty };
            }
            return p;
        });
        setProducts(updatedProducts);

        const productName = products.find(p => p.id === parseInt(productId))?.name;
        alert(`Stock updated! Added ${qty} units to ${productName}. New total: ${products.find(p => p.id === parseInt(productId)).stock + qty}`);

        // 2. Add Transaction
        const newTransaction = {
            id: Date.now(),
            dealerId: parseInt(dealerId),
            productId: parseInt(productId), // Store productId for reference
            type: 'STOCK_UPDATE',
            amount: total,
            date: date,
            description: `Stock Entry: ${qty} units of Product #${productId}`
        };
        setTransactions([newTransaction, ...transactions]);

        // 3. Update Dealer Balance
        setDealers(dealers.map(d => {
            if (d.id === parseInt(dealerId)) {
                return { ...d, balance: d.balance + total };
            }
            return d;
        }));

        setIsStockModalOpen(false);
        setStockForm({ dealerId: '', productId: '', quantity: '', costPrice: '', date: new Date().toISOString().split('T')[0] });
    };

    const handleCashPayment = (e) => {
        e.preventDefault();
        const { dealerId, amount, date, note } = cashForm;
        const val = parseFloat(amount);

        // 1. Add Transaction
        const newTransaction = {
            id: Date.now(),
            dealerId: parseInt(dealerId),
            type: 'CASH_PAYMENT',
            amount: val,
            date: date,
            description: `Payment: ${note}`
        };
        setTransactions([newTransaction, ...transactions]);

        // 2. Update Dealer Balance
        setDealers(dealers.map(d => {
            if (d.id === parseInt(dealerId)) {
                return { ...d, balance: d.balance - val };
            }
            return d;
        }));

        setIsCashModalOpen(false);
        setCashForm({ dealerId: '', amount: '', date: new Date().toISOString().split('T')[0], note: '' });
    };

    // --- Sub-Components ---

    const TabButton = ({ id, label, icon: Icon }) => (
        <button
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-all
            ${activeTab === id ? 'bg-primary text-white shadow-md shadow-primary/25' : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'}`}
        >
            <Icon size={18} />
            {label}
        </button>
    );

    return (
        <div className="h-full flex flex-col gap-6">
            {/* Header / Tabs */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex gap-2">
                    <TabButton id="list" label="Dealers List" icon={Users} />
                    <TabButton id="stock" label="Stock Entry" icon={Package} />
                    <TabButton id="cash" label="Cash Transactions" icon={DollarSign} />
                </div>
                <div className="flex gap-2">
                    {activeTab === 'list' && (
                        <button onClick={() => setIsDealerModalOpen(true)} className="btn-primary flex items-center gap-2">
                            <Plus size={18} /> Add Dealer
                        </button>
                    )}
                    {activeTab === 'stock' && (
                        <button onClick={() => setIsStockModalOpen(true)} className="btn-primary flex items-center gap-2">
                            <Plus size={18} /> New Stock Entry
                        </button>
                    )}
                    {activeTab === 'cash' && (
                        <button onClick={() => setIsCashModalOpen(true)} className="btn-primary flex items-center gap-2">
                            <Plus size={18} /> Record Payment
                        </button>
                    )}
                </div>
            </div>

            {/* Content Area */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm flex-1 overflow-hidden flex flex-col">

                {/* Dealers List */}
                {activeTab === 'list' && (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-100 text-xs uppercase tracking-wider text-slate-500 font-semibold">
                                    <th className="px-6 py-4">Dealer Name</th>
                                    <th className="px-6 py-4">Contact Info</th>
                                    <th className="px-6 py-4">Address</th>
                                    <th className="px-6 py-4 text-right">Balance (Payable)</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {dealers.map(dealer => (
                                    <tr key={dealer.id} className="hover:bg-slate-50/80 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="font-medium text-slate-800 text-base">{dealer.name}</div>
                                            <div className="text-xs text-slate-400">ID: #{dealer.id}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col gap-1 text-sm text-slate-600">
                                                <div className="flex items-center gap-2"><Phone size={14} className="text-slate-400" /> {dealer.contact}</div>
                                                <div className="flex items-center gap-2"><Mail size={14} className="text-slate-400" /> {dealer.email}</div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-600">
                                            <div className="flex items-start gap-2 max-w-xs">
                                                <MapPin size={14} className="text-slate-400 mt-0.5 shrink-0" />
                                                {dealer.address}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <span className={`font-bold ${dealer.balance > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                                                ₹{dealer.balance.toFixed(2)}
                                            </span>
                                            <div className="text-xs text-slate-400">{dealer.balance > 0 ? 'To Pay' : 'Advanced'}</div>
                                        </td>
                                    </tr>
                                ))}
                                {dealers.length === 0 && (
                                    <tr>
                                        <td colSpan="4" className="px-6 py-12 text-center text-slate-400">No dealers found. Add one to get started.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Stock Transactions & Cash Transactions (Combined view logic for similarity, but filtered) */}
                {(activeTab === 'stock' || activeTab === 'cash') && (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-100 text-xs uppercase tracking-wider text-slate-500 font-semibold">
                                    <th className="px-6 py-4">Date</th>
                                    <th className="px-6 py-4">Dealer</th>
                                    <th className="px-6 py-4">Type</th>
                                    <th className="px-6 py-4">Description</th>
                                    <th className="px-6 py-4 text-right">Amount</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {transactions
                                    .filter(t => activeTab === 'stock' ? t.type === 'STOCK_UPDATE' : t.type === 'CASH_PAYMENT')
                                    .sort((a, b) => new Date(b.date) - new Date(a.date))
                                    .map(txn => {
                                        const dealer = dealers.find(d => d.id === txn.dealerId);
                                        return (
                                            <tr key={txn.id} className="hover:bg-slate-50/80 transition-colors">
                                                <td className="px-6 py-4 text-sm text-slate-600">{format(new Date(txn.date), 'MMM dd, yyyy')}</td>
                                                <td className="px-6 py-4 font-medium text-slate-800">{dealer?.name || 'Unknown'}</td>
                                                <td className="px-6 py-4">
                                                    <span className={`inline-flex px-2 py-1 rounded-md text-xs font-medium border
                                                    ${txn.type === 'STOCK_UPDATE' ? 'bg-blue-50 text-blue-700 border-blue-100' : 'bg-green-50 text-green-700 border-green-100'}`}>
                                                        {txn.type === 'STOCK_UPDATE' ? 'Stock In' : 'Payment'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-sm text-slate-600">{txn.description}</td>
                                                <td className="px-6 py-4 text-right font-medium text-slate-700">₹{txn.amount.toFixed(2)}</td>
                                            </tr>
                                        )
                                    })
                                }
                                {transactions.filter(t => activeTab === 'stock' ? t.type === 'STOCK_UPDATE' : t.type === 'CASH_PAYMENT').length === 0 && (
                                    <tr>
                                        <td colSpan="5" className="px-6 py-12 text-center text-slate-400">No records found.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Modals */}

            {/* Add Dealer Modal */}
            {isDealerModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
                    <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                            <h3 className="font-bold text-slate-800 text-lg">Add New Dealer</h3>
                            <button onClick={() => setIsDealerModalOpen(false)}><X size={20} className="text-slate-400 hover:text-slate-600" /></button>
                        </div>
                        <form onSubmit={handleAddDealer} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Dealer Name</label>
                                <input required type="text" className="input-field" value={dealerForm.name} onChange={e => setDealerForm({ ...dealerForm, name: e.target.value })} placeholder="Company Name" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Phone</label>
                                    <input required type="text" className="input-field" value={dealerForm.contact} onChange={e => setDealerForm({ ...dealerForm, contact: e.target.value })} placeholder="10-digit mobile" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                                    <input type="email" className="input-field" value={dealerForm.email} onChange={e => setDealerForm({ ...dealerForm, email: e.target.value })} placeholder="Optional" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Address</label>
                                <textarea className="input-field" rows="3" value={dealerForm.address} onChange={e => setDealerForm({ ...dealerForm, address: e.target.value })} placeholder="Dealer Address"></textarea>
                            </div>
                            <button type="submit" className="w-full btn-primary py-2.5 mt-2">Save Dealer</button>
                        </form>
                    </div>
                </div>
            )}

            {/* Stock Entry Modal */}
            {isStockModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
                    <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                            <h3 className="font-bold text-slate-800 text-lg">New Stock Entry</h3>
                            <button onClick={() => setIsStockModalOpen(false)}><X size={20} className="text-slate-400 hover:text-slate-600" /></button>
                        </div>
                        <form onSubmit={handleStockEntry} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Select Dealer</label>
                                <select required className="input-field" value={stockForm.dealerId} onChange={e => setStockForm({ ...stockForm, dealerId: e.target.value })}>
                                    <option value="">-- Select Dealer --</option>
                                    {dealers.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Select Product</label>
                                <select required className="input-field" value={stockForm.productId} onChange={e => setStockForm({ ...stockForm, productId: e.target.value })}>
                                    <option value="">-- Select Product --</option>
                                    {products.map(p => <option key={p.id} value={p.id}>{p.name} (Cur: {p.stock})</option>)}
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Quantity</label>
                                    <input required type="number" className="input-field" value={stockForm.quantity} onChange={e => setStockForm({ ...stockForm, quantity: e.target.value })} placeholder="Qty" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Total Cost (₹)</label>
                                    {/* Usually we ask unit price or total cost. Let's ask unit cost for simplicity or verify from product? 
                                        Let's allow overriding cost price here or entering Total Purchase Price. 
                                        User said "update stock".
                                        Let's assume "Cost Price" per unit. 
                                    */}
                                    <input required type="number" className="input-field" value={stockForm.costPrice} onChange={e => setStockForm({ ...stockForm, costPrice: e.target.value })} placeholder="Unit Cost" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
                                <input required type="date" className="input-field" value={stockForm.date} onChange={e => setStockForm({ ...stockForm, date: e.target.value })} />
                            </div>
                            <button type="submit" className="w-full btn-primary py-2.5 mt-2">Update Stock</button>
                        </form>
                    </div>
                </div>
            )}

            {/* Cash Payment Modal */}
            {isCashModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
                    <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                            <h3 className="font-bold text-slate-800 text-lg">Record Cash Payment</h3>
                            <button onClick={() => setIsCashModalOpen(false)}><X size={20} className="text-slate-400 hover:text-slate-600" /></button>
                        </div>
                        <form onSubmit={handleCashPayment} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Select Dealer</label>
                                <select required className="input-field" value={cashForm.dealerId} onChange={e => setCashForm({ ...cashForm, dealerId: e.target.value })}>
                                    <option value="">-- Select Dealer --</option>
                                    {dealers.map(d => <option key={d.id} value={d.id}>{d.name} (Bal: ₹{d.balance})</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Amount (₹)</label>
                                <input required type="number" className="input-field" value={cashForm.amount} onChange={e => setCashForm({ ...cashForm, amount: e.target.value })} placeholder="0.00" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Description/Note</label>
                                <input type="text" className="input-field" value={cashForm.note} onChange={e => setCashForm({ ...cashForm, note: e.target.value })} placeholder="e.g. Bill Payment" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
                                <input required type="date" className="input-field" value={cashForm.date} onChange={e => setCashForm({ ...cashForm, date: e.target.value })} />
                            </div>
                            <button type="submit" className="w-full btn-primary py-2.5 mt-2">Record Payment</button>
                        </form>
                    </div>
                </div>
            )}

            <style>{`
                .btn-primary {
                    @apply bg-primary text-white font-medium rounded-lg px-4 py-2 hover:bg-primary-dark transition-all shadow-sm shadow-primary/25;
                }
                .input-field {
                    @apply w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all;
                }
            `}</style>
        </div>
    );
};

export default Dealers;
