import React, { useState, useEffect } from 'react';
import { DataService } from '../services/mockDataService';
import { Transaction } from '../types';
import { Download, Filter, ArrowUpRight, ArrowDownLeft, CreditCard, Banknote } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const GSTReturns: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filterType, setFilterType] = useState<'ALL' | 'IN' | 'OUT'>('ALL');
  const [metrics, setMetrics] = useState({
      inputTax: 0,
      outputTax: 0,
      netPayable: 0,
      totalSales: 0,
      totalPurchases: 0
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const txs = DataService.getTransactions();
    setTransactions(txs);
    calculateMetrics(txs);
  };

  const calculateMetrics = (txs: Transaction[]) => {
    const input = txs.filter(t => t.type === 'IN');
    const output = txs.filter(t => t.type === 'OUT');

    const inputTax = input.reduce((sum, t) => sum + (t.taxAmount || 0), 0);
    const outputTax = output.reduce((sum, t) => sum + (t.taxAmount || 0), 0);
    const totalSales = output.reduce((sum, t) => sum + t.totalAmount, 0);
    const totalPurchases = input.reduce((sum, t) => sum + t.totalAmount, 0);

    setMetrics({
        inputTax,
        outputTax,
        netPayable: outputTax - inputTax,
        totalSales,
        totalPurchases
    });
  };

  const filteredTransactions = transactions.filter(t => filterType === 'ALL' || t.type === filterType);

  const exportGSTReport = () => {
    const doc = new jsPDF();
    doc.text("GST Return Report", 14, 20);
    
    doc.setFontSize(10);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 28);
    doc.text(`Input Tax Credit: $${metrics.inputTax.toFixed(2)}`, 14, 35);
    doc.text(`Output Tax Liability: $${metrics.outputTax.toFixed(2)}`, 14, 40);
    doc.text(`Net Payable: $${metrics.netPayable.toFixed(2)}`, 14, 45);

    const tableData = filteredTransactions.map(t => [
        new Date(t.date).toLocaleDateString(),
        t.reference,
        t.type,
        t.partnerName,
        `$${(t.quantity * t.price).toFixed(2)}`,
        `${t.taxRate || 0}%`,
        `$${(t.taxAmount || 0).toFixed(2)}`,
        `$${t.totalAmount.toFixed(2)}`
    ]);

    autoTable(doc, {
        startY: 50,
        head: [['Date', 'Ref #', 'Type', 'Partner', 'Taxable Val', 'Rate', 'Tax Amt', 'Total']],
        body: tableData,
    });

    doc.save('GST_Return_Report.pdf');
  };

  return (
    <div className="p-6 space-y-6">
        <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-slate-800">GST Returns & Tax Filing</h2>
            <button onClick={exportGSTReport} className="flex items-center px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition">
                <Download className="w-4 h-4 mr-2" /> Export Report
            </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10"><ArrowUpRight className="w-12 h-12 text-red-600"/></div>
                <p className="text-sm font-medium text-slate-500">Output Tax (Liability)</p>
                <h3 className="text-2xl font-bold text-red-600 mt-1">${metrics.outputTax.toFixed(2)}</h3>
                <p className="text-xs text-slate-400 mt-2">From Total Sales: ${metrics.totalSales.toFixed(2)}</p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10"><ArrowDownLeft className="w-12 h-12 text-green-600"/></div>
                <p className="text-sm font-medium text-slate-500">Input Tax Credit (ITC)</p>
                <h3 className="text-2xl font-bold text-green-600 mt-1">${metrics.inputTax.toFixed(2)}</h3>
                <p className="text-xs text-slate-400 mt-2">From Total Purchases: ${metrics.totalPurchases.toFixed(2)}</p>
            </div>

            <div className={`p-6 rounded-xl shadow-sm border relative overflow-hidden ${metrics.netPayable >= 0 ? 'bg-slate-800 text-white' : 'bg-green-50 border-green-200'}`}>
                <div className="absolute top-0 right-0 p-4 opacity-10"><Banknote className="w-12 h-12"/></div>
                <p className={`text-sm font-medium ${metrics.netPayable >= 0 ? 'text-slate-400' : 'text-green-700'}`}>
                    {metrics.netPayable >= 0 ? 'Net GST Payable' : 'GST Refundable'}
                </p>
                <h3 className={`text-2xl font-bold mt-1 ${metrics.netPayable >= 0 ? 'text-white' : 'text-green-800'}`}>
                    ${Math.abs(metrics.netPayable).toFixed(2)}
                </h3>
                <p className={`text-xs mt-2 ${metrics.netPayable >= 0 ? 'text-slate-500' : 'text-green-600'}`}>Output - Input</p>
            </div>
        </div>

        {/* Detail Table */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200">
            <div className="p-4 border-b border-slate-200 flex gap-4 items-center">
                <div className="flex items-center gap-2">
                    <Filter className="w-5 h-5 text-slate-400"/>
                    <span className="text-sm font-medium text-slate-700">Filter:</span>
                </div>
                <button onClick={() => setFilterType('ALL')} className={`px-3 py-1 text-sm rounded-full transition ${filterType === 'ALL' ? 'bg-slate-100 text-slate-900 font-medium' : 'text-slate-500'}`}>All</button>
                <button onClick={() => setFilterType('OUT')} className={`px-3 py-1 text-sm rounded-full transition ${filterType === 'OUT' ? 'bg-red-50 text-red-700 font-medium' : 'text-slate-500'}`}>Sales (Output)</button>
                <button onClick={() => setFilterType('IN')} className={`px-3 py-1 text-sm rounded-full transition ${filterType === 'IN' ? 'bg-green-50 text-green-700 font-medium' : 'text-slate-500'}`}>Purchases (Input)</button>
            </div>
            
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-slate-50 text-slate-600 text-sm">
                        <tr>
                            <th className="px-6 py-3">Date</th>
                            <th className="px-6 py-3">Ref #</th>
                            <th className="px-6 py-3">Partner</th>
                            <th className="px-6 py-3 text-right">Taxable Value</th>
                            <th className="px-6 py-3 text-center">Rate</th>
                            <th className="px-6 py-3 text-right">Tax Amount</th>
                            <th className="px-6 py-3 text-right">Total</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                        {filteredTransactions.map(t => (
                            <tr key={t.id} className="hover:bg-slate-50">
                                <td className="px-6 py-3 text-slate-500">{new Date(t.date).toLocaleDateString()}</td>
                                <td className="px-6 py-3 font-medium text-slate-700">{t.reference}</td>
                                <td className="px-6 py-3 text-slate-600">{t.partnerName}</td>
                                <td className="px-6 py-3 text-right text-slate-600">${(t.quantity * t.price).toFixed(2)}</td>
                                <td className="px-6 py-3 text-center">
                                    <span className="px-2 py-1 bg-slate-100 rounded text-xs font-medium">{t.taxRate || 0}%</span>
                                </td>
                                <td className={`px-6 py-3 text-right font-medium ${t.type === 'IN' ? 'text-green-600' : 'text-red-600'}`}>
                                    {t.type === 'IN' ? '+' : '-'}${ (t.taxAmount || 0).toFixed(2) }
                                </td>
                                <td className="px-6 py-3 text-right font-bold text-slate-800">${t.totalAmount.toFixed(2)}</td>
                            </tr>
                        ))}
                        {filteredTransactions.length === 0 && (
                            <tr><td colSpan={7} className="text-center py-8 text-slate-500">No transactions found.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    </div>
  );
};

export default GSTReturns;