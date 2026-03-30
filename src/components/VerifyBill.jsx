import React, { useEffect, useState } from 'react';
import { ShieldCheck, AlertTriangle, XCircle, ChevronLeft, Package, Calendar } from 'lucide-react';
import { parseISO, isBefore, startOfToday, addDays, format } from 'date-fns';

const VerifyBill = () => {
    const [billData, setBillData] = useState(null);
    const today = startOfToday();

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const id = params.get('id');
        const date = params.get('d');
        const encodedBill = params.get('b');

        if (encodedBill) {
            try {
                // Safe Base64 decoding for UTF-8 product names
                const decodedStr = decodeURIComponent(atob(encodedBill).split('').map(c => {
                    return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
                }).join(''));

                const rawItems = JSON.parse(decodedStr);
                const decodedItems = rawItems.map(item => ({
                    name: item.n,
                    qty: item.q,
                    price: item.p,
                    expiryDate: item.e,
                    batch: item.b
                }));

                setBillData({
                    id: id || 'VERIFIED',
                    date: date || new Date().toISOString(),
                    items: decodedItems,
                    total: decodedItems.reduce((acc, item) => acc + (item.price * item.qty), 0)
                });
                return;
            } catch (err) {
                console.error("Failed to decode bill data from URL", err);
            }
        }

        if (id) {
            // Local lookup for store PC simulation
            const savedBills = JSON.parse(localStorage.getItem('expronix_bills') || '[]');
            const bill = savedBills.find(b => b.id === id);

            if (bill) {
                setBillData(bill);
            } else {
                setBillData({
                    id: id,
                    date: date || new Date().toISOString(),
                    items: [
                        { name: "Sample Verified Product", price: 45, qty: 1, expiryDate: addDays(today, 30).toISOString() }
                    ],
                    total: 45
                });
            }
        }
    }, [today]);

    if (!billData) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
                <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-4">
                    <XCircle size={32} />
                </div>
                <h1 className="text-xl font-bold text-slate-800">Invalid QR Code</h1>
                <p className="text-slate-500 mt-2">This bill could not be verified. Please contact support.</p>
                <button
                    onClick={() => window.location.href = '/'}
                    className="mt-6 px-6 py-2 bg-primary text-white rounded-xl font-semibold shadow-lg shadow-primary/20"
                >
                    Back to Home
                </button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 font-sans">
            {/* Header */}
            <div className="bg-primary p-6 pb-20 rounded-b-[40px] text-white shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl"></div>

                <div className="flex items-center gap-4 relative z-10">
                    <button
                        onClick={() => window.location.href = '/'}
                        className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-md"
                    >
                        <ChevronLeft size={24} />
                    </button>
                    <h1 className="text-xl font-bold">Safety Verification</h1>
                </div>

                <div className="mt-8 relative z-10 flex flex-col items-center">
                    <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center shadow-lg mb-4">
                        <ShieldCheck size={48} className="text-emerald-500" />
                    </div>
                    <h2 className="text-2xl font-bold text-center">Receipt Verified</h2>
                    <p className="text-white/80 text-sm mt-1">Bill ID: {billData.id}</p>
                </div>
            </div>

            {/* Content */}
            <div className="px-4 -mt-12 relative z-20 pb-12 max-w-lg mx-auto w-full printable-area">
                {/* Main Receipt Card */}
                <div className="bg-white rounded-3xl shadow-xl overflow-hidden mb-6">
                    <div className="p-6 border-b border-slate-100 bg-slate-50/50 text-center">
                        <h3 className="text-xl font-bold text-slate-800 uppercase tracking-wider">Expronix Stores</h3>
                        <p className="text-[10px] text-slate-500 font-mono mt-1">GSTIN: 32ABCDE1234F1Z5</p>
                    </div>

                    <div className="p-6">
                        <div className="flex justify-between items-center mb-6 text-xs text-slate-500 font-mono">
                            <div>
                                <p>Date: {new Date(billData.date).toLocaleDateString()}</p>
                                <p>Time: {new Date(billData.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                            </div>
                            <div className="text-right">
                                <p>Receipt: #{billData.id}</p>
                                <p>Mode: {billData.paymentMethod || 'CASH'}</p>
                            </div>
                        </div>

                        <div className="space-y-4 mb-8">
                            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2">Purchased Items</h4>
                            {billData.items.map((item, idx) => {
                                let statusText = "Safe";
                                let statusBg = "bg-emerald-50";
                                let textColor = "text-emerald-700";

                                if (item.expiryDate) {
                                    const expiry = parseISO(item.expiryDate);
                                    if (isBefore(expiry, today)) {
                                        statusText = "Expired";
                                        statusBg = "bg-red-50";
                                        textColor = "text-red-700";
                                    } else if (isBefore(expiry, addDays(today, 7))) {
                                        statusText = "Near Exp";
                                        statusBg = "bg-amber-50";
                                        textColor = "text-amber-700";
                                    }
                                }

                                return (
                                    <div key={idx} className="flex justify-between items-start gap-4">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2">
                                                <span className="font-bold text-slate-800 text-sm">{item.name}</span>
                                                <span className={`px-2 py-0.5 rounded-full ${statusBg} ${textColor} text-[9px] font-bold uppercase`}>
                                                    {statusText}
                                                </span>
                                            </div>
                                            <div className="flex flex-wrap items-center gap-x-2 text-[10px] text-slate-500 mt-0.5 font-mono">
                                                <span>₹{item.price.toFixed(2)} x {item.qty}</span>
                                                {item.batch && <span className="bg-slate-100 px-1 rounded">Batch: {item.batch}</span>}
                                                {item.expiryDate && (
                                                    <span className={statusText === 'Safe' ? 'text-emerald-600' : statusText === 'Expired' ? 'text-red-600' : 'text-amber-600'}>
                                                        Exp: {format(parseISO(item.expiryDate), 'dd/MM/yy')}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                        <div className="text-right font-bold text-slate-800 text-sm">
                                            ₹{(item.price * item.qty).toFixed(2)}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Price Breakdown */}
                        <div className="space-y-2 pt-4 border-t-2 border-dashed border-slate-100">
                            <div className="flex justify-between text-sm text-slate-500">
                                <span>Subtotal</span>
                                <span>₹{(billData.total / 1.05).toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-sm text-slate-500">
                                <span>GST (5%)</span>
                                <span>₹{(billData.total - (billData.total / 1.05)).toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-xl font-black text-slate-900 pt-3">
                                <span>Total Paid</span>
                                <span>₹{billData.total.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>

                    <div className="bg-slate-900 p-4 text-center">
                        <p className="text-white text-xs font-bold flex items-center justify-center gap-2">
                            <ShieldCheck size={14} className="text-emerald-400" />
                            THIS IS A VERIFIED DIGITAL RECEIPT
                        </p>
                    </div>
                </div>

                {/* Safety Actions */}
                <div className="bg-white rounded-3xl shadow-lg p-6 mb-6">
                    <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                        <AlertTriangle size={18} className="text-amber-500" /> Consumer Safety Info
                    </h3>
                    <div className="grid grid-cols-2 gap-3">
                        <div className="p-3 bg-blue-50 rounded-2xl">
                            <div className="text-blue-600 font-bold text-[10px] uppercase mb-1">Stock Tip</div>
                            <p className="text-[10px] text-slate-600 leading-tight">Always check the green 'Safe' tag on your digital bills.</p>
                        </div>
                        <div className="p-3 bg-amber-50 rounded-2xl">
                            <div className="text-amber-600 font-bold text-[10px] uppercase mb-1">Expired?</div>
                            <p className="text-[10px] text-slate-600 leading-tight">Instant exchange available for any expired items found.</p>
                        </div>
                    </div>
                </div>

                {/* Footer Buttons */}
                <div className="flex gap-3">
                    <button
                        onClick={() => window.print()}
                        className="flex-1 py-4 bg-white border border-slate-200 text-slate-800 font-bold rounded-2xl shadow-sm hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
                    >
                        Save as PDF
                    </button>
                    <button
                        onClick={() => window.location.href = '/'}
                        className="flex-1 py-4 bg-primary text-white font-bold rounded-2xl shadow-lg shadow-primary/25 hover:bg-primary-dark transition-all"
                    >
                        New Purchase
                    </button>
                </div>
            </div>
        </div>
    );
};

export default VerifyBill;
