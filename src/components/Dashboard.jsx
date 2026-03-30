import React, { useState } from 'react';
import { Package, AlertTriangle, DollarSign, Calendar, TrendingUp, ArrowDownRight, ArrowUpRight, X } from 'lucide-react';
import { isBefore, parseISO, addDays, startOfToday, format } from 'date-fns';

const StatCard = ({ label, value, icon: Icon, colorClass, trend, onClick }) => (
    <div
        onClick={onClick}
        className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md hover:border-primary/20 hover:-translate-y-1 transition-all duration-300 cursor-pointer"
    >
        <div className="flex justify-between items-start mb-4">
            <div className={`p-3 rounded-xl ${colorClass}`}>
                <Icon size={24} className="text-current" />
            </div>
            {trend && (
                <div className={`flex items-center text-xs font-semibold px-2 py-1 rounded-full ${trend > 0 ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                    {trend > 0 ? <ArrowUpRight size={14} className="mr-1" /> : <ArrowDownRight size={14} className="mr-1" />}
                    {Math.abs(trend)}%
                </div>
            )}
        </div>
        <div>
            <h3 className="text-slate-500 text-sm font-medium">{label}</h3>
            <p className="text-2xl font-bold text-slate-800 mt-1">{value}</p>
        </div>
    </div>
);

const DetailModal = ({ title, items, onClose }) => (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
        <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[80vh]">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <h3 className="font-bold text-slate-800 text-lg">{title}</h3>
                <button onClick={onClose} className="p-1 rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors">
                    <X size={20} />
                </button>
            </div>

            <div className="overflow-y-auto p-0">
                {items.length === 0 ? (
                    <div className="p-8 text-center text-slate-500">No items found for this category.</div>
                ) : (
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 border-b border-slate-100 sticky top-0">
                            <tr>
                                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Product</th>
                                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Category</th>
                                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Stock</th>
                                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Expiry</th>
                                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Value</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {items.map(product => (
                                <tr key={product.id} className="hover:bg-slate-50">
                                    <td className="px-6 py-3 text-sm font-medium text-slate-800">{product.name}</td>
                                    <td className="px-6 py-3 text-sm text-slate-600">{product.category}</td>
                                    <td className="px-6 py-3 text-sm text-slate-600">{product.stock}</td>
                                    <td className="px-6 py-3 text-sm text-slate-600">{format(parseISO(product.expiryDate), 'MMM dd, yyyy')}</td>
                                    <td className="px-6 py-3 text-sm font-medium text-slate-800">₹{(product.price * product.stock).toFixed(2)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            <div className="p-4 border-t border-slate-100 bg-slate-50 text-right">
                <button className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50" onClick={onClose}>
                    Close
                </button>
            </div>
        </div>
    </div>
);

const Dashboard = ({ products, onNavigate }) => {
    const [selectedStat, setSelectedStat] = useState(null); // { title, items }

    const today = startOfToday();
    const nextWeek = addDays(today, 7);

    const totalValue = products.reduce((acc, p) => acc + (p.price * p.stock), 0);
    const lowStock = products.filter(p => p.stock < 10).length;
    const expired = products.filter(p => isBefore(parseISO(p.expiryDate), today)).length;
    const expiringSoon = products.filter(p => {
        const d = parseISO(p.expiryDate);
        return !isBefore(d, today) && isBefore(d, nextWeek);
    }).length;

    const handleStatClick = (type) => {
        let items = [];
        let title = "";

        switch (type) {
            case 'value':
                title = "Total Inventory Items";
                items = products;
                break;
            case 'low_stock':
                title = "Low Stock Items (<10)";
                items = products.filter(p => p.stock < 10);
                break;
            case 'expired':
                title = "Expired Items";
                items = products.filter(p => isBefore(parseISO(p.expiryDate), today));
                break;
            case 'expiring_soon':
                title = "Items Expiring Soon (7 Days)";
                items = products.filter(p => {
                    const d = parseISO(p.expiryDate);
                    return !isBefore(d, today) && isBefore(d, nextWeek);
                });
                break;
            default:
                break;
        }
        setSelectedStat({ title, items });
    };

    return (
        <div className="space-y-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    label="Total Unique Products"
                    value={products.length}
                    icon={TrendingUp}
                    colorClass="bg-emerald-100 text-emerald-600"
                    onClick={() => handleStatClick('value')}
                />
                <StatCard
                    label="Low Stock Items"
                    value={lowStock}
                    icon={Package}
                    colorClass="bg-amber-100 text-amber-600"
                    trend={-2.4}
                    onClick={() => handleStatClick('low_stock')}
                />
                <StatCard
                    label="Expired Items"
                    value={expired}
                    icon={AlertTriangle}
                    colorClass="bg-red-100 text-red-600"
                    onClick={() => handleStatClick('expired')}
                />
                <StatCard
                    label="Expiring (7 Days)"
                    value={expiringSoon}
                    icon={Calendar}
                    colorClass="bg-emerald-50 text-emerald-600"
                    onClick={() => handleStatClick('expiring_soon')}
                />
            </div>

            {/* Recent Alerts */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                    <h2 className="text-lg font-bold text-slate-800">Critical Alerts</h2>
                    <button
                        onClick={() => {
                            const criticalItems = products.filter(p => {
                                const d = parseISO(p.expiryDate);
                                return isBefore(d, nextWeek) || p.stock < 10;
                            });
                            setSelectedStat({ title: "Critical Alerts (Low Stock or Expiring Soon)", items: criticalItems });
                        }}
                        className="text-sm text-primary font-medium hover:text-primary-dark"
                    >
                        View All
                    </button>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 border-b border-slate-100">
                            <tr>
                                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Product</th>
                                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Category</th>
                                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Stock Level</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {products
                                .filter(p => {
                                    const d = parseISO(p.expiryDate);
                                    return isBefore(d, nextWeek) || p.stock < 10;
                                })
                                .slice(0, 5)
                                .map(product => {
                                    const d = parseISO(product.expiryDate);
                                    const isExpired = isBefore(d, today);

                                    return (
                                        <tr key={product.id} className="hover:bg-slate-50 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="font-medium text-slate-800">{product.name}</div>
                                                <div className="text-xs text-slate-400">ID: #{product.id}</div>
                                            </td>
                                            <td className="px-6 py-4 text-slate-600">{product.category}</td>
                                            <td className="px-6 py-4">
                                                {isExpired ? (
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                                        Expired
                                                    </span>
                                                ) : product.stock < 10 ? (
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
                                                        Low Stock
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                                                        Expiring Soon
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-16 h-2 bg-slate-100 rounded-full overflow-hidden">
                                                        <div
                                                            className={`h-full rounded-full ${product.stock < 10 ? 'bg-amber-500' : 'bg-green-500'}`}
                                                            style={{ width: `${Math.min(100, (product.stock / 50) * 100)}%` }}
                                                        ></div>
                                                    </div>
                                                    <span className="text-sm font-medium text-slate-600">{product.stock}</span>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                        </tbody>
                    </table>
                    {products.length === 0 && <div className="p-8 text-center text-slate-400">No active alerts at this time.</div>}
                </div>
            </div>

            {selectedStat && (
                <DetailModal
                    title={selectedStat.title}
                    items={selectedStat.items}
                    onClose={() => setSelectedStat(null)}
                />
            )}
        </div>
    );
};

export default Dashboard;
