import React, { useState } from 'react';
import { isBefore, parseISO, startOfToday, format, isValid } from 'date-fns';
import { MoreHorizontal, Filter, Download, Plus, Pencil, Trash2, X, Save, Lock, ScanBarcode, Users, Search } from 'lucide-react';

import { productApi } from '../api/api';
import { PERMISSIONS } from '../data/users';

const ProductModal = ({ isOpen, onClose, product, onSave, hasPermission, dealers, transactions }) => {
    const [formData, setFormData] = useState(
        product || {
            name: '',
            barcode: '',
            category: '',
            price: '',
            stock: '',
            expiryDate: '',
            batch: ''
        }
    );

    // Update formData when product prop changes
    React.useEffect(() => {
        if (product) {
            setFormData(product);
        } else {
            setFormData({ name: '', barcode: '', category: '', price: '', stock: '', expiryDate: '', batch: '' });
        }
    }, [product]);

    if (!isOpen) return null;

    const canEditPrice = hasPermission(PERMISSIONS.EDIT_PRICE);

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave({
            ...formData,
            price: parseFloat(formData.price),
            stock: parseInt(formData.stock),
            id: (product && product.id) ? product.id : Date.now(),
        });
    };

    // Get associated dealers
    const productTransactions = transactions?.filter(t => t.productId === (product?.id) && t.type === 'STOCK_UPDATE') || [];
    const associatedDealers = [...new Set(productTransactions.map(t => t.dealerId))].map(id => dealers?.find(d => d.id === id)).filter(Boolean);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
                <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <h3 className="font-bold text-slate-800 text-lg">{product && product.id ? 'Edit Product' : 'Add New Product'}</h3>
                    <button onClick={onClose} className="p-1 rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <div className="overflow-y-auto p-6 space-y-6">
                    <form id="product-form" onSubmit={handleSubmit} className="space-y-4">
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-slate-700 mb-1">Product Name</label>
                            <input
                                required
                                type="text"
                                className="input-field"
                                value={formData.name}
                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                                placeholder="e.g. Fresh Milk 1L"
                                autoFocus
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                                <select
                                    className="input-field"
                                    value={formData.category}
                                    onChange={e => setFormData({ ...formData, category: e.target.value })}
                                >
                                    <option value="">Select Category</option>
                                    <option value="Dairy">Dairy</option>
                                    <option value="Bakery">Bakery</option>
                                    <option value="Produce">Produce</option>
                                    <option value="Staples">Staples</option>
                                    <option value="Snacks">Snacks</option>
                                    <option value="Beverages">Beverages</option>
                                    <option value="Spices">Spices</option>
                                    <option value="Meat">Meat</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Batch Number</label>
                                <input
                                    required
                                    type="text"
                                    className="input-field"
                                    value={formData.batch}
                                    onChange={e => setFormData({ ...formData, batch: e.target.value })}
                                    placeholder="e.g. B-101"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-2">
                                    Price (₹)
                                    {!canEditPrice && <Lock size={12} className="text-slate-400" />}
                                </label>
                                <input
                                    required
                                    type="number"
                                    step="0.01"
                                    className={`input-field ${!canEditPrice ? 'bg-slate-100 cursor-not-allowed opacity-70' : ''}`}
                                    value={formData.price}
                                    onChange={e => setFormData({ ...formData, price: e.target.value })}
                                    placeholder="0.00"
                                    disabled={!canEditPrice}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Stock Quantity</label>
                                <input
                                    required
                                    type="number"
                                    className="input-field"
                                    value={formData.stock}
                                    onChange={e => setFormData({ ...formData, stock: e.target.value })}
                                    placeholder="0"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Expiry Date</label>
                            <input
                                required
                                type="date"
                                className="input-field"
                                value={formData.expiryDate}
                                onChange={e => setFormData({ ...formData, expiryDate: e.target.value })}
                            />
                        </div>
                    </form>

                    {/* Dealer / Supply Information Section */}
                    {product && product.id && (
                        <div className="pt-6 border-t border-slate-100">
                            <h4 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
                                <Users size={16} className="text-primary" /> Associated Dealers
                            </h4>
                            {associatedDealers.length > 0 ? (
                                <div className="space-y-2">
                                    {associatedDealers.map(dealer => (
                                        <div key={dealer.id} className="bg-slate-50 p-3 rounded-lg flex justify-between items-center text-sm">
                                            <div>
                                                <div className="font-medium text-slate-700">{dealer.name}</div>
                                                <div className="text-xs text-slate-500">{dealer.contact}</div>
                                            </div>
                                            <div className="text-xs font-semibold text-primary bg-primary/10 px-2 py-1 rounded">
                                                Supplier
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-sm text-slate-400 italic bg-slate-50 p-3 rounded-lg text-center">
                                    No dealer history found for this product.
                                </div>
                            )}
                        </div>
                    )}
                </div>

                <div className="p-4 border-t border-slate-100 bg-slate-50 flex gap-3">
                    <button
                        type="button"
                        onClick={onClose}
                        className="flex-1 py-2.5 bg-white border border-slate-200 text-slate-700 font-semibold rounded-xl hover:bg-slate-50 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        form="product-form"
                        className="flex-1 py-2.5 bg-primary text-white font-semibold rounded-xl hover:bg-primary-dark transition-all shadow-lg shadow-primary/25 flex items-center justify-center gap-2"
                    >
                        <Save size={18} /> Save Product
                    </button>
                </div>
            </div>
        </div>
    );
};

const ScanModal = ({ isOpen, onClose, onScan }) => {
    const [code, setCode] = useState('');

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        if (code.trim()) {
            onScan(code.trim());
            setCode('');
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-6 animate-in zoom-in-95 duration-200">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-slate-800 text-lg">Scan Barcode</h3>
                    <button onClick={onClose} className="p-1 rounded-full text-slate-400 hover:bg-slate-100 transition-colors">
                        <X size={20} />
                    </button>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="relative mb-4">
                        <input
                            autoFocus
                            type="text"
                            className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-lg font-medium"
                            placeholder="Scan or type barcode..."
                            value={code}
                            onChange={(e) => setCode(e.target.value)}
                        />
                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                            <ScanBarcode size={20} />
                        </div>
                    </div>
                    <p className="text-sm text-slate-500 text-center mb-4">
                        Use your scanner or type manually and press Enter.
                    </p>
                    <div className="flex justify-end">
                        <button
                            type="button"
                            onClick={onClose}
                            className="mr-3 px-4 py-2 text-slate-600 hover:bg-slate-50 rounded-lg transition-colors font-medium"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};


const Inventory = ({ products, setProducts, hasPermission, dealers, transactions, initialFilters }) => {
    const today = startOfToday();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isScanModalOpen, setIsScanModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [showFilters, setShowFilters] = useState(!!initialFilters);
    const [activeFilters, setActiveFilters] = useState(initialFilters || {
        category: '',
        stockStatus: '' // 'low', 'out', 'expired'
    });

    // Ensure products is an array
    const safeProducts = Array.isArray(products) ? products : [];

    // Barcode Scanner Listener
    React.useEffect(() => {
        let buffer = '';
        let lastKeyTime = Date.now();

        const handleKeyDown = (e) => {
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

            const currentTime = Date.now();
            if (currentTime - lastKeyTime > 100) {
                buffer = '';
            }
            lastKeyTime = currentTime;

            if (e.key === 'Enter') {
                if (buffer.length > 3) {
                    const scannedCode = buffer;
                    buffer = '';
                    const existingProduct = safeProducts.find(p => p.barcode === scannedCode);
                    if (existingProduct) {
                        handleEdit(existingProduct);
                    } else {
                        setEditingProduct({
                            name: '', barcode: scannedCode, category: '', price: '', stock: '', expiryDate: '', batch: ''
                        });
                        setIsModalOpen(true);
                    }
                }
            } else if (e.key.length === 1) {
                buffer += e.key;
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [safeProducts]);

    const handleScanResult = (code) => {
        setIsScanModalOpen(false);
        const existingProduct = safeProducts.find(p => p.barcode === code);
        if (existingProduct) {
            handleEdit(existingProduct);
        } else {
            setEditingProduct({
                name: '', barcode: code, category: '', price: '', stock: '', expiryDate: '', batch: ''
            });
            setIsModalOpen(true);
        }
    };

    const canManageInventory = hasPermission(PERMISSIONS.MANAGE_INVENTORY);
    const canDeleteRecord = hasPermission(PERMISSIONS.DELETE_RECORD);
    const canExportData = hasPermission(PERMISSIONS.EXPORT_DATA);

    const handleAdd = () => {
        setEditingProduct(null);
        setIsModalOpen(true);
    };

    const handleEdit = (product) => {
        setEditingProduct(product);
        setIsModalOpen(true);
    };

    const handleDelete = (id) => {
        if (!canDeleteRecord) return alert("You do not have permission to delete records.");
        if (window.confirm('Are you sure you want to delete this product?')) {
            setProducts(products.filter(p => p.id !== id));
        }
    };

    const handleSave = (productData) => {
        try {
            if (editingProduct && editingProduct.id) {
                setProducts(products.map(p => p.id === productData.id ? productData : p));
            } else {
                setProducts([...products, productData]);
            }
            setIsModalOpen(false);
        } catch (error) {
            console.error("Error saving product:", error);
            alert("Failed to save product.");
        }
    };

    const handleExport = () => {
        if (!canExportData) return;

        const headers = ['Name', 'Category', 'Price', 'Stock', 'Expiry Date', 'Batch', 'Barcode'];
        const csvContent = [
            headers.join(','),
            ...safeProducts.map(p => [
                `"${p.name}"`,
                `"${p.category}"`,
                p.price,
                p.stock,
                `"${p.expiryDate}"`,
                `"${p.batch || ''}"`,
                `"${p.barcode || ''}"`
            ].join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `inventory_export_${format(new Date(), 'yyyy-MM-dd')}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const toggleFilter = (key, value) => {
        setActiveFilters(prev => ({
            ...prev,
            [key]: prev[key] === value ? '' : value
        }));
    };

    // Filter Logic
    const filteredProducts = safeProducts.filter(product => {
        // Text Search
        const matchesSearch =
            (product.name?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
            (product.category?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
            (product.barcode && product.barcode.includes(searchQuery)) ||
            (product.batch && product.batch.toLowerCase().includes(searchQuery.toLowerCase()));

        if (!matchesSearch) return false;

        // Category Filter
        if (activeFilters.category && product.category !== activeFilters.category) return false;

        // Stock/Status Filter
        if (activeFilters.stockStatus) {
            const expiry = product.expiryDate ? parseISO(product.expiryDate) : null;
            const isExpiryValid = expiry && isValid(expiry);
            const isExpired = isExpiryValid ? isBefore(expiry, today) : false;

            if (activeFilters.stockStatus === 'expired' && !isExpired) return false;
            if (activeFilters.stockStatus === 'low' && (product.stock || 0) >= 10) return false;
            if (activeFilters.stockStatus === 'out' && (product.stock || 0) > 0) return false;
        }

        return true;
    });

    // Get unique categories for filter
    const categories = [...new Set(safeProducts.map(p => p.category))].filter(Boolean).sort();

    return (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col h-full">
            <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4 shrink-0">
                <h2 className="text-lg font-bold text-slate-800">Product Inventory</h2>
                <div className="flex gap-3">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                        <input
                            type="text"
                            placeholder="Search products..."
                            className="pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all w-64"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

                    <div className="relative">
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className={`flex items-center gap-2 px-4 py-2 text-sm font-medium border rounded-lg transition-colors ${showFilters || activeFilters.category || activeFilters.stockStatus ? 'bg-primary/5 border-primary text-primary' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                        >
                            <Filter size={16} /> Filter
                        </button>

                        {/* Filter Dropdown */}
                        {showFilters && (
                            <div className="absolute top-full right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-slate-100 z-50 p-4 animate-in fade-in zoom-in-95 duration-150">
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Stock Status</label>
                                        <div className="space-y-2">
                                            {[
                                                { id: 'low', label: 'Low Stock (<10)' },
                                                { id: 'out', label: 'Out of Stock' },
                                                { id: 'expired', label: 'Expired' }
                                            ].map(opt => (
                                                <label key={opt.id} className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                                                    <input
                                                        type="checkbox"
                                                        checked={activeFilters.stockStatus === opt.id}
                                                        onChange={() => toggleFilter('stockStatus', opt.id)}
                                                        className="rounded border-slate-300 text-primary focus:ring-primary"
                                                    />
                                                    {opt.label}
                                                </label>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="pt-3 border-t border-slate-100">
                                        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Category</label>
                                        <select
                                            className="w-full text-sm border-slate-200 rounded-lg focus:ring-primary focus:border-primary"
                                            value={activeFilters.category}
                                            onChange={(e) => setActiveFilters(prev => ({ ...prev, category: e.target.value }))}
                                        >
                                            <option value="">All Categories</option>
                                            {categories.map(cat => (
                                                <option key={cat} value={cat}>{cat}</option>
                                            ))}
                                        </select>
                                    </div>

                                    {(activeFilters.category || activeFilters.stockStatus) && (
                                        <button
                                            onClick={() => setActiveFilters({ category: '', stockStatus: '' })}
                                            className="w-full text-xs text-red-500 hover:text-red-600 font-medium pt-2 text-center"
                                        >
                                            Clear Filters
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    {canExportData && (
                        <button
                            onClick={handleExport}
                            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                        >
                            <Download size={16} /> Export
                        </button>
                    )}
                    {canManageInventory && (
                        <button
                            onClick={() => setIsScanModalOpen(true)}
                            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-primary hover:border-primary/30 transition-all"
                        >
                            <ScanBarcode size={16} /> Scan
                        </button>
                    )}
                    {canManageInventory && (
                        <button
                            onClick={handleAdd}
                            className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary-dark shadow-sm shadow-primary/25 transition-all flex items-center gap-2"
                        >
                            <Plus size={16} /> Add Product
                        </button>
                    )}
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-50 border-b border-slate-100 text-xs uppercase tracking-wider text-slate-500 font-semibold">
                            <th className="px-6 py-4">Product Info</th>
                            <th className="px-6 py-4">Category</th>
                            <th className="px-6 py-4">Price</th>
                            <th className="px-6 py-4">Stock</th>
                            <th className="px-6 py-4">Expiry Date</th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {filteredProducts.map(product => {
                            let isExpired = false;
                            let expiryDateFormatted = 'N/A';

                            try {
                                if (product.expiryDate) {
                                    const expiry = parseISO(product.expiryDate);
                                    if (isValid(expiry)) {
                                        isExpired = isBefore(expiry, today);
                                        expiryDateFormatted = format(expiry, 'MMM dd, yyyy');
                                    }
                                }
                            } catch (e) {
                                console.error("Date error", e);
                            }

                            return (
                                <tr key={product.id} className="hover:bg-slate-50/80 transition-colors group">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-lg bg-teal-50 flex items-center justify-center text-teal-600 font-bold text-xs border border-teal-100">
                                                {(product.name || '?').slice(0, 2).toUpperCase()}
                                            </div>
                                            <div>
                                                <div className="font-medium text-slate-800">{product.name || 'Unknown Product'}</div>
                                                <div className="text-xs text-slate-400">BC: {product.barcode || '-'} • Batch: {product.batch || '-'}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="inline-flex px-2 py-1 rounded-md bg-slate-100 text-slate-600 text-xs font-medium border border-slate-200">
                                            {product.category || 'Uncategorized'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 font-medium text-slate-700">₹{(Number(product.price) || 0).toFixed(2)}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex flex-col gap-1">
                                            <span className="text-sm text-slate-600">{product.stock || 0} units</span>
                                            <div className="w-20 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                                <div
                                                    className={`h-full rounded-full ${product.stock < 10 ? 'bg-amber-500' : 'bg-primary'}`}
                                                    style={{ width: `${Math.min(100, ((product.stock || 0) / 50) * 100)}%` }}
                                                ></div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-slate-600 tabular-nums">
                                        {expiryDateFormatted}
                                    </td>
                                    <td className="px-6 py-4">
                                        {isExpired ? (
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700 border border-red-200">
                                                Expired
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700 border border-emerald-200">
                                                Active
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all">
                                            {canManageInventory && (
                                                <button
                                                    onClick={() => handleEdit(product)}
                                                    className="p-2 text-slate-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
                                                    title="Edit"
                                                >
                                                    <Pencil size={18} />
                                                </button>
                                            )}
                                            {canDeleteRecord && (
                                                <button
                                                    onClick={() => handleDelete(product.id)}
                                                    className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                                    title="Delete"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-sm text-slate-500">Showing 1 to {filteredProducts.length} of {safeProducts.length} entries</span>
                <div className="flex gap-2">
                    <button className="px-3 py-1 text-sm border border-slate-200 rounded-lg disabled:opacity-50" disabled>Previous</button>
                    <button className="px-3 py-1 text-sm border border-slate-200 rounded-lg hover:bg-slate-50">Next</button>
                </div>
            </div>

            <ProductModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                product={editingProduct}
                onSave={handleSave}
                hasPermission={hasPermission}
                dealers={dealers}
                transactions={transactions}
            />

            <ScanModal
                isOpen={isScanModalOpen}
                onClose={() => setIsScanModalOpen(false)}
                onScan={handleScanResult}
            />
        </div>
    );
};

export default Inventory;
