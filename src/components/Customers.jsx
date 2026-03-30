import React, { useState, Component } from 'react';
import { Search, MapPin, Mail, Phone, Plus, User, FileText, Clock, Users } from 'lucide-react';
import { customerApi } from '../api/api';

// Error Boundary Component
class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null, errorInfo: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true };
    }

    componentDidCatch(error, errorInfo) {
        console.error("Customers Component Error:", error, errorInfo);
        this.setState({ error, errorInfo });
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="p-8 bg-red-50 border border-red-200 rounded-xl text-center">
                    <h3 className="text-lg font-bold text-red-700 mb-2">Something went wrong in the Customers tab.</h3>
                    <p className="text-red-600 mb-4">Please try refreshing the page or clearing your cache.</p>
                    <details className="text-left bg-white p-4 rounded border border-red-100 overflow-auto max-h-64">
                        <summary className="cursor-pointer text-red-500 font-medium mb-2">View Error Details</summary>
                        <pre className="text-xs text-red-800 whitespace-pre-wrap">
                            {this.state.error && this.state.error.toString()}
                            <br />
                            {this.state.errorInfo && this.state.errorInfo.componentStack}
                        </pre>
                    </details>
                </div>
            );
        }
        return this.props.children;
    }
}

const CustomerModal = ({ isOpen, onClose, customer, onSave }) => {
    const [formData, setFormData] = useState(
        customer || {
            name: '',
            phone: '',
            email: '',
            location: '',
        }
    );

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave({
            ...formData,
            id: customer ? customer.id : `CUST${Math.floor(Math.random() * 1000)}`,
            totalSpent: customer ? customer.totalSpent : 0,
            lastVisit: customer ? customer.lastVisit : new Date().toISOString().split('T')[0],
            points: customer ? customer.points : 0
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <h3 className="font-bold text-slate-800 text-lg">{customer ? 'Edit Customer' : 'New Customer'}</h3>
                    <button onClick={onClose} className="p-1 rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors">
                        <span className="sr-only">Close</span>
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                        <input
                            required
                            type="text"
                            className="input-field"
                            value={formData.name}
                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                            placeholder="e.g. John Doe"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number</label>
                        <input
                            required
                            type="tel"
                            className="input-field"
                            value={formData.phone}
                            onChange={e => setFormData({ ...formData, phone: e.target.value })}
                            placeholder="e.g. 9876543210"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                        <input
                            type="email"
                            className="input-field"
                            value={formData.email}
                            onChange={e => setFormData({ ...formData, email: e.target.value })}
                            placeholder="john@example.com"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Location / Address</label>
                        <input
                            type="text"
                            className="input-field"
                            value={formData.location}
                            onChange={e => setFormData({ ...formData, location: e.target.value })}
                            placeholder="e.g. Kadavanthra, Kochi"
                        />
                    </div>
                    <div className="pt-4 flex gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-2.5 bg-white border border-slate-200 text-slate-700 font-semibold rounded-xl hover:bg-slate-50 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="flex-1 py-2.5 bg-primary text-white font-semibold rounded-xl hover:bg-primary-dark transition-all shadow-lg shadow-primary/25"
                        >
                            Save Customer
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const CustomersContent = ({ customers = [], setCustomers, hasPermission }) => {
    const [search, setSearch] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedCustomer, setSelectedCustomer] = useState(null);

    // Add null check for customers array
    const safeCustomers = Array.isArray(customers) ? customers : [];

    const filteredCustomers = safeCustomers.filter(c =>
        (c?.name && c.name.toLowerCase().includes(search.toLowerCase())) ||
        (c?.phone && c.phone.includes(search))
    );

    const handleSave = async (customer) => {
        try {
            let finalCustomer = { ...customer };

            if (selectedCustomer) {
                // Update logic
                setCustomers(safeCustomers.map(c => c.id === customer.id ? customer : c));
            } else {
                // Try API create, fallback to local if fails
                try {
                    const response = await customerApi.create({
                        name: customer.name,
                        phone: customer.phone,
                        email: customer.email,
                        address: customer.location
                    });
                    if (response.data && response.data.id) {
                        finalCustomer.id = response.data.id;
                    }
                } catch (err) {
                    console.warn("Backend creation failed (offline mode), using local ID.", err);
                }
                setCustomers([...safeCustomers, finalCustomer]);
            }
            setIsModalOpen(false);
            setSelectedCustomer(null);
        } catch (error) {
            console.error("Error saving customer:", error);
            alert("Failed to save customer. Please try again.");
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
                <div>
                    <h2 className="text-xl font-bold text-slate-800">Customers</h2>
                    <p className="text-slate-500 text-sm">{safeCustomers.length} Active Customers</p>
                </div>
                <div className="flex gap-3 w-full sm:w-auto">
                    <div className="relative flex-1 sm:w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search by name or phone..."
                            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>
                    <button
                        onClick={() => { setSelectedCustomer(null); setIsModalOpen(true); }}
                        className="flex items-center gap-2 px-4 py-2 bg-primary text-white text-sm font-semibold rounded-lg hover:bg-primary-dark transition-all shadow-sm shadow-primary/20"
                    >
                        <Plus size={18} /> New
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredCustomers.length === 0 ? (
                    <div className="col-span-full flex flex-col items-center justify-center py-16 text-center">
                        <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                            <Users size={40} className="text-slate-400" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-800 mb-2">
                            {search ? 'No customers found' : 'No customers yet'}
                        </h3>
                        <p className="text-slate-500 mb-6 max-w-md">
                            {search
                                ? `No customers match "${search}". Try a different search term.`
                                : 'Start building your customer base by adding your first customer.'
                            }
                        </p>
                        {!search && (
                            <button
                                onClick={() => { setSelectedCustomer(null); setIsModalOpen(true); }}
                                className="flex items-center gap-2 px-6 py-3 bg-primary text-white font-semibold rounded-xl hover:bg-primary-dark transition-all shadow-lg shadow-primary/20"
                            >
                                <Plus size={20} /> Add Your First Customer
                            </button>
                        )}
                    </div>
                ) : (
                    filteredCustomers.map(customer => (
                        <div key={customer.id} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                    onClick={() => { setSelectedCustomer(customer); setIsModalOpen(true); }}
                                    className="text-slate-400 hover:text-primary transition-colors text-xs font-semibold"
                                >
                                    Edit
                                </button>
                            </div>

                            <div className="flex items-start gap-4 mb-4">
                                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center text-primary font-bold text-lg">
                                    {customer.name ? customer.name.charAt(0) : '?'}
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-800 text-lg leading-tight">{customer.name || 'Unknown'}</h3>
                                    <p className="text-slate-500 text-sm flex items-center gap-1 mt-1">
                                        <MapPin size={12} /> {customer.location || 'No Location'}
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-2 mb-4">
                                <div className="flex items-center gap-3 text-sm text-slate-600">
                                    <Phone size={14} className="text-slate-400" /> {customer.phone || 'N/A'}
                                </div>
                                <div className="flex items-center gap-3 text-sm text-slate-600">
                                    <Mail size={14} className="text-slate-400" /> {customer.email || 'N/A'}
                                </div>
                            </div>

                            <div className="pt-4 border-t border-slate-100 grid grid-cols-3 gap-2">
                                <div className="text-center">
                                    <div className="text-xs text-slate-400 uppercase font-semibold mb-1">Spent</div>
                                    <div className="font-bold text-slate-700">₹{(customer.totalSpent || 0).toLocaleString()}</div>
                                </div>
                                <div className="text-center border-l border-slate-100">
                                    <div className="text-xs text-slate-400 uppercase font-semibold mb-1">Last Visit</div>
                                    <div className="font-bold text-slate-700">
                                        {customer.lastVisit ? new Date(customer.lastVisit).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '-'}
                                    </div>
                                </div>
                                <div className="text-center border-l border-slate-100">
                                    <div className="text-xs text-slate-400 uppercase font-semibold mb-1">Points</div>
                                    <div className="font-bold text-amber-600">{customer.points || 0}</div>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            <CustomerModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                customer={selectedCustomer}
                onSave={handleSave}
            />
        </div>
    );
};

// Wrap with Error Boundary
const Customers = (props) => (
    <ErrorBoundary>
        <CustomersContent {...props} />
    </ErrorBoundary>
);

export default Customers;
