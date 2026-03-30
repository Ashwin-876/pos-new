import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { X, Printer } from 'lucide-react';

const BillModal = ({ bill, onClose }) => {
    const [qrUrl, setQrUrl] = useState('');

    useEffect(() => {
        if (bill) {
            const host = window.location.origin;
            const verifyUrl = `${host}/verify?id=${bill.id}&total=${bill.total}`;
            QRCode.toDataURL(verifyUrl, { width: 150, margin: 0 }, (err, url) => {
                if (!err) setQrUrl(url);
            });
        }
    }, [bill]);

    if (!bill) return null;

    return (
        <div className="fixed inset-0 z-50 flex justify-center items-start bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto print:p-0 print:bg-white">
            <div className="bg-white w-full max-w-sm shadow-2xl rounded-sm my-auto overflow-hidden flex flex-col print:shadow-none print:w-full print:max-w-none print:my-0">

                {/* Modal Actions (Hidden in Print) */}
                <div className="flex justify-between items-center p-3 bg-slate-100 border-b border-slate-200 print:hidden">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Receipt Preview</span>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
                        <X size={20} />
                    </button>
                </div>

                {/* The Exact Thermal Receipt Content */}
                <div className="p-8 bg-white font-mono text-[13px] leading-tight text-black" id="printable-bill">

                    {/* Header */}
                    <div className="text-center mb-6">
                        <h1 className="text-xl font-bold uppercase mb-1">Expronix Stores</h1>
                        <p>123, MG Road, Kochi, Kerala</p>
                        <p>Ph: +91 98765 43210</p>
                        <p className="mt-2 text-[11px]">GSTIN: 32ABCDE1234F1Z5</p>
                    </div>

                    <div className="border-t border-b border-black border-dashed py-2 mb-4 flex justify-between text-[11px]">
                        <div>
                            <p>BILL: {bill.id}</p>
                            <p>DATE: {new Date(bill.date).toLocaleDateString()}</p>
                        </div>
                        <div className="text-right">
                            <p>TIME: {new Date(bill.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                            <p>MODE: {bill.paymentMethod}</p>
                        </div>
                    </div>

                    {/* Items Table */}
                    <table className="w-full mb-4">
                        <thead>
                            <tr className="border-b border-black border-dashed">
                                <th className="text-left py-1 font-bold">ITEM</th>
                                <th className="text-center py-1 font-bold">QTY</th>
                                <th className="text-right py-1 font-bold">TOTAL</th>
                            </tr>
                        </thead>
                        <tbody>
                            {bill.items.map((item, index) => (
                                <tr key={index}>
                                    <td className="py-1">{item.name}</td>
                                    <td className="text-center">{item.qty}</td>
                                    <td className="text-right">{(item.price * item.qty).toFixed(2)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {/* Calculation */}
                    <div className="border-t border-black border-dashed pt-2 space-y-1">
                        <div className="flex justify-between">
                            <span>SUBTOTAL</span>
                            <span>₹{(bill.total / 1.05).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span>GST (5%)</span>
                            <span>₹{(bill.total - (bill.total / 1.05)).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between font-bold text-base pt-1 border-t border-black border-dashed mt-1">
                            <span>TOTAL</span>
                            <span>₹{bill.total.toFixed(2)}</span>
                        </div>
                    </div>

                    {/* QR Code */}
                    <div className="mt-8 flex flex-col items-center gap-2">
                        {qrUrl && <img src={qrUrl} alt="QR Safe" className="w-24 h-24 p-1 border border-black" />}
                        <p className="font-bold text-[10px] text-center">SCAN FOR SAFETY STATUS</p>
                        <div className="flex gap-4 text-[9px] font-bold mt-1">
                            <span>● SAFE</span>
                            <span>● NEAR EXP</span>
                            <span>● EXPIRED</span>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="text-center mt-8 pt-4 border-t border-black border-dashed text-black">
                        <p className="font-bold">THANK YOU FOR SHOPPING!</p>
                        <p className="mt-1 italic">"Your Safety is Our Priority"</p>
                        <p className="text-[10px] mt-2">www.expronix.com</p>
                    </div>
                </div>

                {/* Fixed Footer Buttons (Hidden in Print) */}
                <div className="flex gap-2 p-4 bg-slate-50 border-t border-slate-200 print:hidden">
                    <button
                        onClick={onClose}
                        className="flex-1 py-3 text-sm font-bold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-100"
                    >
                        CANCEL
                    </button>
                    <button
                        onClick={() => window.print()}
                        className="flex-[2] py-3 text-sm font-bold bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 flex items-center justify-center gap-2 shadow-lg shadow-emerald-200"
                    >
                        <Printer size={18} /> PRINT RECEIPT
                    </button>
                </div>
            </div>
        </div>
    );
};

export default BillModal;
