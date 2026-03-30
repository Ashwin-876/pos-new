import React, { useState, useEffect } from 'react';
import { sessionApi } from '../api/api';
import { Play, LogOut, Wallet, Banknote, CreditCard, ChevronRight, CheckCircle2, AlertCircle, Clock, Receipt, History, LayoutPanelLeft, X } from 'lucide-react';

const SessionManager = ({ user, activeSession, onStartSession, onEndSession }) => {
    const [openingBalance, setOpeningBalance] = useState('');
    const [closingBalance, setClosingBalance] = useState('');
    const [showCloseConfirm, setShowCloseConfirm] = useState(false);
    const [viewMode, setViewMode] = useState('active'); // 'active' or 'history'

    const [bills, setBills] = useState([]);
    const [sessionHistory, setSessionHistory] = useState([]);

    useEffect(() => {
        const savedBills = JSON.parse(localStorage.getItem('expronix_bills') || '[]');
        setBills(savedBills);

        const fetchHistory = async () => {
            // Load from localStorage first (offline mode)
            const localHistory = JSON.parse(localStorage.getItem('expronix_session_history') || '[]');
            setSessionHistory(localHistory);

            // Try to fetch from backend if available
            try {
                const res = await sessionApi.getHistory(user.id);
                const mapped = res.data.map(s => ({
                    ...s,
                    startTime: s.start_time,
                    endTime: s.end_time,
                    expectedCash: s.expected_cash,
                    userName: s.userName || user.name
                }));
                // Merge with local history (backend takes precedence)
                setSessionHistory(mapped.length > 0 ? mapped : localHistory);
            } catch (err) {
                console.warn("Backend unavailable, using local session history only", err);
                // Already set local history above
            }
        };

        if (viewMode === 'history') {
            fetchHistory();
        }
    }, [activeSession, viewMode, user.id, user.name]);

    if (!activeSession && viewMode === 'active') {
        return (
            <div className="max-w-md mx-auto mt-12 mb-12">
                <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100">
                    <div className="bg-primary p-8 text-white text-center">
                        <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                            <Play size={32} />
                        </div>
                        <h2 className="text-2xl font-bold">Start New Session</h2>
                        <p className="opacity-80 mt-2">Welcome back, {user.name}</p>
                    </div>

                    <div className="p-8 space-y-6">
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                                <Wallet size={16} className="text-primary" />
                                Opening Cash Balance (₹)
                            </label>
                            <input
                                type="number"
                                placeholder="Enter amount in drawer"
                                value={openingBalance}
                                onChange={(e) => setOpeningBalance(e.target.value)}
                                className="w-full px-4 py-3 bg-slate-50 border-2 border-transparent focus:border-primary/20 focus:bg-white rounded-xl outline-none transition-all text-lg font-bold text-slate-800"
                            />
                        </div>

                        <button
                            onClick={() => onStartSession(parseFloat(openingBalance || 0))}
                            className="w-full bg-primary hover:bg-primary-dark text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-primary/25 transition-all active:scale-[0.98]"
                        >
                            Begin Shift <ChevronRight size={20} />
                        </button>

                        {user.role === 'ADMIN' && (
                            <button
                                onClick={() => setViewMode('history')}
                                className="w-full py-3 text-slate-500 font-medium text-sm flex items-center justify-center gap-2 hover:bg-slate-50 rounded-xl transition-all"
                            >
                                <History size={16} /> View Past Sessions
                            </button>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    if (viewMode === 'history') {
        return (
            <div className="space-y-6 max-w-5xl mx-auto pb-12">
                <div className="flex items-center justify-between bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                    <div className="flex items-center gap-4">
                        <button onClick={() => setViewMode('active')} className="p-2 hover:bg-slate-50 rounded-lg text-slate-400">
                            <LayoutPanelLeft size={20} />
                        </button>
                        <h2 className="text-xl font-bold text-slate-800">Past Sessions History</h2>
                    </div>
                </div>

                <div className="grid gap-4 overflow-y-auto max-h-[70vh]">
                    {sessionHistory.length === 0 ? (
                        <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-slate-100 text-slate-400">
                            No session history found.
                        </div>
                    ) : (
                        sessionHistory.map((session, i) => {
                            const totalSales = (session.cashSales || 0) + (session.upiSales || 0) + (session.cardSales || 0);
                            const variance = session.difference ?? 0;

                            return (
                                <div key={session.id || i} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:border-primary/20 transition-all">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 bg-slate-50 rounded-xl flex flex-col items-center justify-center text-slate-500">
                                                <Clock size={16} />
                                                <div className="text-[10px] font-bold mt-1">SHIFT</div>
                                            </div>
                                            <div>
                                                <div className="font-bold text-slate-800 text-sm">
                                                    {session.startTime ? new Date(session.startTime).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : 'N/A'} - {session.endTime ? new Date(session.endTime).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : 'N/A'}
                                                </div>
                                                <div className="text-xs text-slate-400 font-medium">
                                                    {session.startTime ? new Date(session.startTime).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'N/A'}
                                                </div>
                                                <div className="text-xs text-slate-400 flex items-center gap-2 mt-1">
                                                    <span className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-600 font-mono text-[10px]">#{session.id?.substring(0, 12) || 'N/A'}</span>
                                                    <span className="font-medium text-slate-600">Staff: {session.userName || user.name}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 md:grid-cols-5 gap-3 pt-4 border-t border-slate-100">
                                        <div className="text-center">
                                            <div className="text-[10px] text-slate-400 uppercase font-bold tracking-tighter mb-1">Opening</div>
                                            <div className="font-bold text-slate-700">₹{(session.openingCash || 0).toLocaleString()}</div>
                                        </div>
                                        <div className="text-center">
                                            <div className="text-[10px] text-emerald-500 uppercase font-bold tracking-tighter mb-1">Cash</div>
                                            <div className="font-bold text-emerald-600">₹{(session.cashSales || 0).toLocaleString()}</div>
                                        </div>
                                        <div className="text-center">
                                            <div className="text-[10px] text-blue-500 uppercase font-bold tracking-tighter mb-1">UPI</div>
                                            <div className="font-bold text-blue-600">₹{(session.upiSales || 0).toLocaleString()}</div>
                                        </div>
                                        <div className="text-center">
                                            <div className="text-[10px] text-indigo-500 uppercase font-bold tracking-tighter mb-1">Card</div>
                                            <div className="font-bold text-indigo-600">₹{(session.cardSales || 0).toLocaleString()}</div>
                                        </div>
                                        <div className="text-center">
                                            <div className="text-[10px] text-slate-400 uppercase font-bold tracking-tighter mb-1">Bills</div>
                                            <div className="font-bold text-slate-700">{session.salesCount || 0}</div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-3 gap-3 mt-3 pt-3 border-t border-slate-100">
                                        <div className="text-center">
                                            <div className="text-[10px] text-slate-400 uppercase font-bold tracking-tighter mb-1">Total Sales</div>
                                            <div className="font-bold text-slate-800">₹{totalSales.toLocaleString()}</div>
                                        </div>
                                        <div className="text-center">
                                            <div className="text-[10px] text-slate-400 uppercase font-bold tracking-tighter mb-1">Expected Cash</div>
                                            <div className="font-bold text-slate-700">₹{(session.expectedCash || 0).toLocaleString()}</div>
                                        </div>
                                        <div className="text-center">
                                            <div className="text-[10px] text-slate-400 uppercase font-bold tracking-tighter mb-1">Variance</div>
                                            <div className={`font-bold ${variance < 0 ? 'text-red-500' : variance > 0 ? 'text-emerald-500' : 'text-slate-600'}`}>
                                                {variance >= 0 ? '+' : ''}₹{variance.toLocaleString()}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        );
    }

    const { startTime, cashSales = 0, upiSales = 0, openingCash = 0 } = activeSession;
    const expectedCash = (openingCash || 0) + (cashSales || 0);
    const sessionBills = bills.filter(b => b.sessionId === activeSession.id);

    return (
        <div className="space-y-6 max-w-5xl mx-auto pb-12">
            <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
                <div>
                    <div className="text-xs font-bold text-primary uppercase tracking-wider mb-1 flex items-center gap-2">
                        <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                        Shift in Progress
                    </div>
                    <h2 className="text-2xl font-extrabold text-slate-800">Operational Dashboard</h2>
                    <p className="text-slate-500 text-sm">Shift started at {new Date(startTime).toLocaleTimeString()}</p>
                </div>
                <div className="flex items-center gap-3">
                    {user.role === 'ADMIN' && (
                        <button onClick={() => setViewMode('history')} className="px-6 py-3 text-slate-500 font-bold hover:bg-slate-50 rounded-xl transition-all flex items-center gap-2">
                            <History size={18} /> History
                        </button>
                    )}
                    <button
                        onClick={() => setShowCloseConfirm(true)}
                        className="flex items-center gap-2 bg-red-50 text-red-600 hover:bg-red-100 px-6 py-3 rounded-xl font-bold transition-all shadow-sm"
                    >
                        <LogOut size={18} /> End Shift
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm col-span-2 md:col-span-1">
                    <div className="text-[10px] text-slate-400 font-bold uppercase mb-1">Opening Cash</div>
                    <div className="text-xl font-black text-slate-800">₹{openingCash.toLocaleString()}</div>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                    <div className="text-[10px] text-slate-400 font-bold uppercase mb-1">Cash Sales</div>
                    <div className="text-xl font-black text-emerald-600">₹{cashSales.toLocaleString()}</div>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                    <div className="text-[10px] text-slate-400 font-bold uppercase mb-1">UPI</div>
                    <div className="text-xl font-black text-blue-600">₹{upiSales.toLocaleString()}</div>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                    <div className="text-[10px] text-slate-400 font-bold uppercase mb-1">Card</div>
                    <div className="text-xl font-black text-indigo-600">₹{(activeSession.cardSales || 0).toLocaleString()}</div>
                </div>
            </div>

            <div className="bg-primary p-6 rounded-3xl shadow-xl shadow-primary/20 text-white flex justify-between items-center">
                <div>
                    <div className="text-xs text-white/60 font-bold uppercase mb-1">Total Expected Cash</div>
                    <div className="text-3xl font-black">₹{expectedCash.toLocaleString()}</div>
                </div>
                <div className="text-right">
                    <div className="text-xs text-white/60 font-bold uppercase mb-1">Net Digital Sales</div>
                    <div className="text-2xl font-bold">₹{((activeSession.upiSales || 0) + (activeSession.cardSales || 0)).toLocaleString()}</div>
                </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden flex flex-col">
                <div className="px-8 py-6 border-b border-slate-50 flex items-center justify-between shrink-0">
                    <h3 className="font-bold text-slate-800 flex items-center gap-2">
                        <Receipt size={20} className="text-primary" />
                        Session Transactions
                    </h3>
                    <span className="text-xs font-bold px-3 py-1 bg-slate-100 text-slate-500 rounded-full">
                        {sessionBills.length} Orders
                    </span>
                </div>
                <div className="overflow-y-auto max-h-[400px]">
                    {sessionBills.length === 0 ? (
                        <div className="p-20 text-center text-slate-400 italic">
                            No transactions recorded in this session yet.
                        </div>
                    ) : (
                        <table className="w-full text-left">
                            <thead className="bg-slate-50 text-slate-500 text-xs font-bold uppercase sticky top-0 z-10">
                                <tr>
                                    <th className="px-8 py-4">Invoice #</th>
                                    <th className="px-8 py-4">Time</th>
                                    <th className="px-8 py-4">Items</th>
                                    <th className="px-8 py-4">Method</th>
                                    <th className="px-8 py-4 text-right">Amount</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {sessionBills.map((bill, i) => (
                                    <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="px-8 py-4 font-bold text-slate-700">{bill.id}</td>
                                        <td className="px-8 py-4 text-slate-500 text-sm">{new Date(bill.date).toLocaleTimeString()}</td>
                                        <td className="px-8 py-4">
                                            <div className="text-xs text-slate-600 truncate max-w-[200px]">
                                                {bill.items.map(item => `${item.qty}x ${item.name}`).join(', ')}
                                            </div>
                                        </td>
                                        <td className="px-8 py-4">
                                            <span className={`text-[10px] font-bold px-2 py-1 rounded-md ${bill.paymentMethod === 'CASH' ? 'bg-emerald-50 text-emerald-600' :
                                                bill.paymentMethod === 'UPI' ? 'bg-blue-50 text-blue-600' :
                                                    bill.paymentMethod === 'CARD' ? 'bg-indigo-50 text-indigo-600' :
                                                        'bg-amber-50 text-amber-600'
                                                }`}>
                                                {bill.paymentMethod}
                                            </span>
                                        </td>
                                        <td className="px-8 py-4 text-right font-black text-slate-800">
                                            ₹{bill.total.toLocaleString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {showCloseConfirm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-y-auto max-h-[90vh] p-8 animate-in zoom-in-95 duration-200">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-bold text-slate-800">Shift Handover</h3>
                            <button onClick={() => setShowCloseConfirm(false)} className="text-slate-400 hover:text-slate-600">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="space-y-4 mb-6">
                            <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 text-center">
                                <div className="text-sm text-slate-500 mb-1 font-medium">Expected Cash in Drawer</div>
                                <div className="text-3xl font-black text-slate-800">₹{expectedCash.toLocaleString()}</div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                                    <AlertCircle size={16} className="text-amber-500" />
                                    Actual Cash in Drawer (₹)
                                </label>
                                <input
                                    type="number"
                                    placeholder="Count and enter amount"
                                    value={closingBalance}
                                    onChange={(e) => setClosingBalance(e.target.value)}
                                    className="w-full px-4 py-4 bg-slate-50 border-2 border-transparent focus:border-primary rounded-2xl outline-none transition-all font-black text-xl text-center"
                                />
                                <p className="text-[10px] text-slate-400 mt-2 text-center uppercase tracking-tighter">Please count the physical cash in the drawer before submitting.</p>
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowCloseConfirm(false)}
                                className="flex-1 py-4 text-slate-500 font-bold hover:bg-slate-50 rounded-2xl transition-all"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => {
                                    onEndSession({
                                        closingCash: parseFloat(closingBalance || 0),
                                        expectedCash
                                    });
                                    setShowCloseConfirm(false);
                                }}
                                className="flex-[2] bg-red-600 hover:bg-red-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-red-200 transition-all active:scale-[0.98]"
                            >
                                Submit & Handover
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SessionManager;
