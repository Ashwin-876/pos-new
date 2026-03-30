import React, { useState, useEffect } from 'react';
import { Store, Bell, Shield, Database, Save, Trash2, RefreshCw, Printer, Wifi, Bluetooth, Usb, FileText, Download, Upload, Lock, Users, X } from 'lucide-react';
import { PERMISSIONS } from '../data/users';

const Settings = ({ hasPermission }) => {
    const [activeSection, setActiveSection] = useState('store');
    const [isSaving, setIsSaving] = useState(false);

    const [settings, setSettings] = useState(() => {
        const saved = localStorage.getItem('expronix_settings');
        const defaultSettings = {
            storeName: 'Expronix Retail',
            storeEmail: 'admin@expronix.com',
            storePhone: '+91 9876543210',
            storeAddress: '123 Market Street, Ernakulam, Kerala',
            currency: '₹',
            lowStockThreshold: 10,
            expiryWarningDays: 7,
            taxRate: 18,
            enableNotifications: true,
            autoBackup: true,
            printerType: 'thermal_80mm',
            printerConnection: 'usb',
            printerIp: '192.168.1.100',
            autoPrint: false,
            printCopies: 1,
            invoiceHeader: 'Thank you for shopping!',
            invoiceFooter: 'Goods once sold will not be taken back.',
            showTaxOnBill: true,
            includeQrCode: true
        };
        return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
    });

    const handleSave = () => {
        setIsSaving(true);
        localStorage.setItem('expronix_settings', JSON.stringify(settings));
        setTimeout(() => {
            setIsSaving(false);
            alert('Settings saved successfully!');
        }, 800);
    };

    const handleExportData = () => {
        const data = {
            products: JSON.parse(localStorage.getItem('expronix_products_v2') || '[]'),
            customers: JSON.parse(localStorage.getItem('expronix_customers_v3') || '[]'),
            settings: settings,
            bills: JSON.parse(localStorage.getItem('expronix_bills') || '[]')
        };
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `expronix_backup_${new Date().toISOString().split('T')[0]}.json`;
        link.click();
    };

    const handleImportData = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const data = JSON.parse(event.target.result);
                if (confirm('Importing data will overwrite your current inventory, customers, and settings. Continue?')) {
                    if (data.products) localStorage.setItem('expronix_products_v2', JSON.stringify(data.products));
                    if (data.customers) localStorage.setItem('expronix_customers_v3', JSON.stringify(data.customers));
                    if (data.settings) {
                        localStorage.setItem('expronix_settings', JSON.stringify(data.settings));
                        setSettings(data.settings);
                    }
                    if (data.bills) localStorage.setItem('expronix_bills', JSON.stringify(data.bills));
                    alert('Data imported successfully! The page will now reload.');
                    window.location.reload();
                }
            } catch (err) {
                alert('Invalid backup file.');
            }
        };
        reader.readAsText(file);
    };

    const handleReset = () => {
        if (confirm('Are you sure you want to clear all local data? This will reset products, customers, and settings.')) {
            localStorage.removeItem('expronix_products_v2');
            localStorage.removeItem('expronix_customers_v3');
            localStorage.removeItem('expronix_settings');
            localStorage.removeItem('expronix_bills');
            window.location.reload();
        }
    };

    const [sessionHistory, setSessionHistory] = useState(() => {
        return JSON.parse(localStorage.getItem('expronix_session_history') || '[]');
    });

    // Users State
    // Users State
    const [users, setUsers] = useState(() => {
        try {
            const savedUsers = localStorage.getItem('expronix_users');
            return savedUsers ? JSON.parse(savedUsers) : [
                { id: 1, name: 'Admin User', username: 'admin', role: 'ADMIN', lastLogin: 'Today, 10:45 AM', avatar: 'https://ui-avatars.com/api/?name=Admin+User&background=10B981&color=fff' },
                { id: 2, name: 'Cashier One', username: 'cashier1', role: 'CASHIER', lastLogin: 'Yesterday, 06:12 PM', avatar: 'https://ui-avatars.com/api/?name=Cashier+One&background=6366f1&color=fff' },
                { id: 3, name: 'John Storekeeper', username: 'john', role: 'MANAGER', lastLogin: 'Dec 28, 2024', avatar: 'https://ui-avatars.com/api/?name=John+Storekeeper&background=f59e0b&color=fff' },
            ];
        } catch (e) {
            return [
                { id: 1, name: 'Admin User', username: 'admin', role: 'ADMIN', lastLogin: 'Today, 10:45 AM', avatar: 'https://ui-avatars.com/api/?name=Admin+User&background=10B981&color=fff' }
            ];
        }
    });

    const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
    const [newUser, setNewUser] = useState({ name: '', username: '', password: '', role: 'CASHIER' });

    useEffect(() => {
        localStorage.setItem('expronix_users', JSON.stringify(users));
    }, [users]);

    const sectionsData = [
        { id: 'store', label: 'Store Profile', icon: Store, permission: PERMISSIONS.VIEW_DASHBOARD },
        { id: 'users', label: 'Users & Roles', icon: Users, permission: PERMISSIONS.MANAGE_USERS },
        { id: 'preferences', label: 'Preferences', icon: Bell, permission: PERMISSIONS.MANAGE_SETTINGS },
        { id: 'printer', label: 'Printer Setup', icon: Printer, permission: PERMISSIONS.MANAGE_SETTINGS },
        { id: 'invoice', label: 'Bill/Invoice', icon: FileText, permission: PERMISSIONS.MANAGE_SETTINGS },
        { id: 'data', label: 'Data & Backup', icon: Database, permission: PERMISSIONS.EXPORT_DATA },
        { id: 'security', label: 'Security & Sessions', icon: Lock, permission: PERMISSIONS.VIEW_FINANCE },
        { id: 'system', label: 'System', icon: Shield, permission: PERMISSIONS.MANAGE_USERS },
    ];

    const sections = sectionsData.filter(s => hasPermission(s.permission));

    // Safety check if activeSection is not permitted anymore
    useEffect(() => {
        if (!hasPermission(sectionsData.find(s => s.id === activeSection)?.permission)) {
            const firstPermitted = sectionsData.find(s => hasPermission(s.permission));
            if (firstPermitted) setActiveSection(firstPermitted.id);
        }
    }, [hasPermission]);

    return (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col md:flex-row min-h-[650px]">
            {/* Sidebar */}
            <div className="w-full md:w-64 border-r border-slate-100 bg-slate-50/50 p-4 space-y-2 overflow-y-auto">
                {sections.map(section => (
                    <button
                        key={section.id}
                        onClick={() => setActiveSection(section.id)}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all
              ${activeSection === section.id
                                ? 'bg-primary text-white shadow-md shadow-primary/20'
                                : 'text-slate-500 hover:bg-white hover:text-primary'
                            }`}
                    >
                        <section.icon size={18} />
                        {section.label}
                    </button>
                ))}
            </div>

            {/* Content */}
            <div className="flex-1 p-8 overflow-y-auto max-h-[700px]">
                <div className="max-w-3xl">
                    {activeSection === 'store' && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                            <div>
                                <h2 className="text-xl font-bold text-slate-800">Store Profile</h2>
                                <p className="text-slate-500 text-sm">Configure your public store information for receipts.</p>
                            </div>

                            <div className="grid grid-cols-1 gap-4">
                                <div className="space-y-1">
                                    <label className="text-sm font-semibold text-slate-700">Store Name</label>
                                    <input
                                        type="text"
                                        value={settings.storeName}
                                        onChange={(e) => setSettings({ ...settings, storeName: e.target.value })}
                                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-sm font-semibold text-slate-700">Store Email</label>
                                    <input
                                        type="email"
                                        value={settings.storeEmail}
                                        onChange={(e) => setSettings({ ...settings, storeEmail: e.target.value })}
                                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-sm font-semibold text-slate-700">Phone Number</label>
                                    <input
                                        type="text"
                                        value={settings.storePhone}
                                        onChange={(e) => setSettings({ ...settings, storePhone: e.target.value })}
                                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-sm font-semibold text-slate-700">Address</label>
                                    <textarea
                                        rows="3"
                                        value={settings.storeAddress}
                                        onChange={(e) => setSettings({ ...settings, storeAddress: e.target.value })}
                                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary/20 outline-none transition-all resize-none"
                                    ></textarea>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeSection === 'users' && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                            <div>
                                <h2 className="text-xl font-bold text-slate-800">Users & Roles</h2>
                                <p className="text-slate-500 text-sm">Manage staff access and permissions.</p>
                            </div>

                            <div className="grid gap-4">
                                {users.map((user) => (
                                    <div key={user.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                        <div className="flex items-center gap-4">
                                            <img src={user.avatar} className="w-12 h-12 rounded-full border-2 border-white shadow-sm" alt="" />
                                            <div>
                                                <div className="font-bold text-slate-800">{user.name}</div>
                                                <div className="text-xs text-slate-400">@{user.username} • Last seen: {user.lastLogin || 'Never'}</div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="px-3 py-1 bg-white border border-slate-200 rounded-lg text-[10px] font-black text-slate-500 uppercase tracking-tighter">
                                                {user.role}
                                            </div>
                                            {user.role !== 'ADMIN' && (
                                                <button
                                                    onClick={() => setUsers(users.filter(u => u.id !== user.id))}
                                                    className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                                <button
                                    onClick={() => setIsAddUserModalOpen(true)}
                                    className="w-full py-4 border-2 border-dashed border-slate-200 rounded-2xl text-slate-400 font-bold hover:border-primary hover:text-primary transition-all"
                                >
                                    + Add New Staff Member
                                </button>
                            </div>

                            {/* Add User Modal */}
                            {isAddUserModalOpen && (
                                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                                    <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-6 animate-in zoom-in-95 duration-200">
                                        <div className="flex justify-between items-center mb-6">
                                            <h3 className="font-bold text-slate-800 text-lg">Add New Staff Member</h3>
                                            <button onClick={() => setIsAddUserModalOpen(false)} className="p-1 rounded-full text-slate-400 hover:bg-slate-100 transition-colors">
                                                <X size={20} />
                                            </button>
                                        </div>
                                        <div className="space-y-4">
                                            <div>
                                                <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                                                <input
                                                    type="text"
                                                    value={newUser.name}
                                                    onChange={e => setNewUser({ ...newUser, name: e.target.value })}
                                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-primary"
                                                    placeholder="e.g. Sarah Smith"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-slate-700 mb-1">Username (Login ID)</label>
                                                <input
                                                    type="text"
                                                    value={newUser.username}
                                                    onChange={e => setNewUser({ ...newUser, username: e.target.value })}
                                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-primary"
                                                    placeholder="e.g. sarah"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                                                <input
                                                    type="password"
                                                    value={newUser.password}
                                                    onChange={e => setNewUser({ ...newUser, password: e.target.value })}
                                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-primary"
                                                    placeholder="••••••••"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
                                                <select
                                                    value={newUser.role}
                                                    onChange={e => setNewUser({ ...newUser, role: e.target.value })}
                                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-primary"
                                                >
                                                    <option value="CASHIER">Cashier (Billing Only)</option>
                                                    <option value="MANAGER">Manager (Full Access ex. Settings)</option>
                                                    <option value="ADMIN">Admin (Full Control)</option>
                                                </select>
                                            </div>
                                            <button
                                                onClick={() => {
                                                    if (!newUser.name || !newUser.username || !newUser.password) return alert('Please fill all fields');
                                                    const userToAdd = {
                                                        id: Date.now(),
                                                        ...newUser,
                                                        lastLogin: 'Never',
                                                        avatar: `https://ui-avatars.com/api/?name=${newUser.name.replace(' ', '+')}&background=random&color=fff`
                                                    };
                                                    setUsers([...users, userToAdd]);
                                                    setNewUser({ name: '', username: '', password: '', role: 'CASHIER' });
                                                    setIsAddUserModalOpen(false);
                                                }}
                                                className="w-full py-3 bg-primary text-white font-bold rounded-xl hover:bg-primary-dark transition-all mt-2"
                                            >
                                                Create User
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {activeSection === 'preferences' && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                            <div>
                                <h2 className="text-xl font-bold text-slate-800">Preferences</h2>
                                <p className="text-slate-500 text-sm">Fine-tune how the system behaves and alerts you.</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-1">
                                    <label className="text-sm font-semibold text-slate-700">Low Stock Threshold</label>
                                    <input
                                        type="number"
                                        value={settings.lowStockThreshold}
                                        onChange={(e) => setSettings({ ...settings, lowStockThreshold: parseInt(e.target.value) })}
                                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-sm font-semibold text-slate-700">Expiry Warning (Days)</label>
                                    <input
                                        type="number"
                                        value={settings.expiryWarningDays}
                                        onChange={(e) => setSettings({ ...settings, expiryWarningDays: parseInt(e.target.value) })}
                                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-sm font-semibold text-slate-700">Currency Symbol</label>
                                    <input
                                        type="text"
                                        value={settings.currency}
                                        onChange={(e) => setSettings({ ...settings, currency: e.target.value })}
                                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-sm font-semibold text-slate-700">Tax Rate (%)</label>
                                    <input
                                        type="number"
                                        value={settings.taxRate}
                                        onChange={(e) => setSettings({ ...settings, taxRate: parseInt(e.target.value) })}
                                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                                    />
                                </div>
                            </div>

                            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                                <div>
                                    <h4 className="font-semibold text-slate-800">Browser Notifications</h4>
                                    <p className="text-xs text-slate-500">Enable alerts for expiry and low stock</p>
                                </div>
                                <button
                                    onClick={() => setSettings({ ...settings, enableNotifications: !settings.enableNotifications })}
                                    className={`w-12 h-6 rounded-full transition-all relative ${settings.enableNotifications ? 'bg-primary' : 'bg-slate-300'}`}
                                >
                                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${settings.enableNotifications ? 'left-7' : 'left-1'}`} />
                                </button>
                            </div>
                        </div>
                    )}

                    {activeSection === 'security' && (
                        <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-300">
                            <div>
                                <h2 className="text-xl font-bold text-slate-800">Security & Sessions</h2>
                                <p className="text-slate-500 text-sm">Manage shift history and credential security.</p>
                            </div>

                            <div className="space-y-4">
                                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                                    <Database size={16} className="text-primary" />
                                    Recent Shift History (Handovers)
                                </h3>

                                {sessionHistory.length === 0 ? (
                                    <div className="p-12 border-2 border-dashed border-slate-100 rounded-2xl text-center text-slate-400">
                                        No session history found yet.
                                    </div>
                                ) : (
                                    <div className="overflow-hidden border border-slate-100 rounded-2xl">
                                        <table className="w-full text-left text-sm">
                                            <thead className="bg-slate-50 text-slate-500 font-bold">
                                                <tr>
                                                    <th className="px-4 py-3">Date / Duration</th>
                                                    <th className="px-4 py-3">Expected</th>
                                                    <th className="px-4 py-3">Actual</th>
                                                    <th className="px-4 py-3">Diff</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-50">
                                                {sessionHistory.map((s, i) => (
                                                    <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                                                        <td className="px-4 py-3">
                                                            <div className="font-bold text-slate-700">{new Date(s.startTime).toLocaleDateString()}</div>
                                                            <div className="text-[10px] text-slate-400 font-medium">
                                                                {new Date(s.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {s.endTime ? new Date(s.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Active'}
                                                            </div>
                                                        </td>
                                                        <td className="px-4 py-3 font-medium text-slate-600">₹{s.expectedCash?.toLocaleString()}</td>
                                                        <td className="px-4 py-3 font-medium text-slate-600">₹{s.closingCash?.toLocaleString()}</td>
                                                        <td className={`px-4 py-3 font-bold ${s.difference < 0 ? 'text-red-500' : s.difference > 0 ? 'text-emerald-500' : 'text-slate-400'}`}>
                                                            {s.difference === 0 ? '-' : `₹${s.difference?.toLocaleString()}`}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>

                            <div className="pt-6 border-t border-slate-100">
                                <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
                                    <Lock size={16} className="text-primary" />
                                    Security Credentials
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <label className="text-xs font-semibold text-slate-400">Current Password</label>
                                        <input type="password" placeholder="••••••••" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none" />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-semibold text-slate-400">New Password</label>
                                        <input type="password" placeholder="••••••••" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none" />
                                    </div>
                                </div>
                                <button className="mt-4 px-6 py-2 bg-slate-800 text-white text-xs font-bold rounded-lg hover:bg-slate-900 transition-all">
                                    Update Password
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Printer, Invoice, Data, System sections remain as they were but inside the new wrapper ... */}
                    {activeSection === 'printer' && (
                        <div className="space-y-6 animate-in fade-in duration-300">
                            {/* ... Content of printer section ... */}
                            <div>
                                <h2 className="text-xl font-bold text-slate-800">Printer Connection</h2>
                                <p className="text-slate-500 text-sm">Configure your receipt printer hardware and connection.</p>
                            </div>

                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-slate-700">Printer Type</label>
                                    <div className="grid grid-cols-3 gap-3">
                                        {[
                                            { id: 'thermal_58mm', label: 'Thermal 58mm' },
                                            { id: 'thermal_80mm', label: 'Thermal 80mm' },
                                            { id: 'inkjet_a4', label: 'Inkjet/Laser A4' }
                                        ].map(type => (
                                            <button key={type.id} onClick={() => setSettings({ ...settings, printerType: type.id })} className={`p-3 border-2 rounded-xl text-xs font-bold transition-all ${settings.printerType === type.id ? 'border-primary bg-primary/5 text-primary' : 'border-slate-100 text-slate-500 hover:border-slate-200'}`}>{type.label}</button>
                                        ))}
                                    </div>
                                </div>
                                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                                    <div>
                                        <h4 className="font-semibold text-slate-800 text-sm text-red-600">Auto-Print Receipts</h4>
                                        <p className="text-[10px] text-slate-500">Automatically trigger print after payment</p>
                                    </div>
                                    <button onClick={() => setSettings({ ...settings, autoPrint: !settings.autoPrint })} className={`w-10 h-5 rounded-full relative transition-all ${settings.autoPrint ? 'bg-primary' : 'bg-slate-300'}`}>
                                        <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all ${settings.autoPrint ? 'left-5.5' : 'left-0.5'}`} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeSection === 'invoice' && (
                        <div className="space-y-6 animate-in fade-in duration-300">
                            <div>
                                <h2 className="text-xl font-bold text-slate-800">Invoice Customization</h2>
                                <p className="text-slate-500 text-sm">Manage the look and content of your printed bills.</p>
                            </div>

                            <div className="space-y-4">
                                <div className="space-y-1">
                                    <label className="text-sm font-semibold text-slate-700">Header Message</label>
                                    <input type="text" value={settings.invoiceHeader} onChange={(e) => setSettings({ ...settings, invoiceHeader: e.target.value })} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none" />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-sm font-semibold text-slate-700">Footer Text</label>
                                    <textarea rows="2" value={settings.invoiceFooter} onChange={(e) => setSettings({ ...settings, invoiceFooter: e.target.value })} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none resize-none"></textarea>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeSection === 'data' && (
                        <div className="space-y-6 animate-in fade-in duration-300">
                            <div>
                                <h2 className="text-xl font-bold text-slate-800">Backup & Data Management</h2>
                                <p className="text-slate-500 text-sm">Export or import your complete system state.</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <button onClick={handleExportData} className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-slate-200 rounded-2xl hover:border-primary hover:bg-primary/5 transition-all gap-3 group">
                                    <div className="p-3 bg-slate-50 text-slate-400 group-hover:bg-primary group-hover:text-white rounded-full transition-all"><Download size={24} /></div>
                                    <div className="font-bold text-slate-700 group-hover:text-primary">Download Backup</div>
                                </button>
                                <label className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-slate-200 rounded-2xl hover:border-primary hover:bg-primary/5 cursor-pointer transition-all gap-3 group">
                                    <div className="p-3 bg-slate-50 text-slate-400 group-hover:bg-primary group-hover:text-white rounded-full transition-all"><Upload size={24} /></div>
                                    <div className="font-bold text-slate-700 group-hover:text-primary">Restore Backup</div>
                                    <input type="file" accept=".json" onChange={handleImportData} className="hidden" />
                                </label>
                            </div>
                        </div>
                    )}

                    {activeSection === 'system' && (
                        <div className="space-y-6 animate-in fade-in duration-300">
                            <div>
                                <h2 className="text-xl font-bold text-slate-800">System</h2>
                            </div>
                            <div className="p-4 border border-red-50 rounded-xl bg-red-50/10">
                                <h4 className="font-semibold text-slate-800 text-sm text-red-600">Factory Reset</h4>
                                <p className="text-[10px] text-slate-500 mt-1">Permanently delete all data.</p>
                                <button onClick={handleReset} className="mt-3 px-4 py-2 bg-red-600 text-white text-xs font-bold rounded-lg hover:bg-red-700 transition-all">Reset System</button>
                            </div>
                        </div>
                    )}

                    {/* Footer Action */}
                    <div className="mt-12 pt-6 border-t border-slate-100 flex justify-end gap-3">
                        <button className="px-6 py-2.5 text-sm font-medium text-slate-500 hover:bg-slate-50 rounded-xl transition-all">Cancel</button>
                        <button onClick={handleSave} disabled={isSaving} className="flex items-center gap-2 px-6 py-2.5 bg-primary text-white text-sm font-bold rounded-xl hover:shadow-lg disabled:opacity-50 transition-all">
                            {isSaving ? <RefreshCw size={18} className="animate-spin" /> : <Save size={18} />}
                            {isSaving ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Settings;
