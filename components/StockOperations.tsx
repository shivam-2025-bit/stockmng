import React, { useState, useEffect } from 'react';
import { ArrowDownLeft, ArrowUpRight, CheckCircle } from 'lucide-react';
import { DataService } from '../services/mockDataService';
import { InventoryItem } from '../types';

const StockOperations: React.FC = () => {
  const [mode, setMode] = useState<'IN' | 'OUT'>('IN');
  const items = DataService.getItems();
  const [selectedItem, setSelectedItem] = useState('');
  const [quantity, setQuantity] = useState(0);
  const [price, setPrice] = useState(0);
  const [taxRate, setTaxRate] = useState(0);
  const [partner, setPartner] = useState('');
  const [reference, setReference] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
      // Load default tax rate from settings
      const settings = DataService.getSettings();
      setTaxRate(settings.taxRate || 0);
  }, []);

  const calculateTotal = () => {
      const base = quantity * price;
      const tax = base * (taxRate / 100);
      return base + tax;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const item = items.find(i => i.id === selectedItem);
      if (!item) return;

      const totalAmount = calculateTotal();
      const taxAmount = (quantity * price) * (taxRate / 100);

      DataService.adjustStock({
        type: mode,
        itemId: selectedItem,
        itemName: item.name,
        quantity: Number(quantity),
        price: Number(price),
        taxRate: Number(taxRate),
        taxAmount: taxAmount,
        totalAmount: totalAmount,
        date: new Date().toISOString(),
        partnerName: partner,
        reference: reference
      });

      setMessage('Transaction Successful');
      setTimeout(() => setMessage(''), 3000);
      setQuantity(0);
      setPartner('');
      setReference('');
      // Reset price/tax potentially? Keep for workflow speed.
    } catch (err: any) {
      alert(err.message);
    }
  };

  const onItemSelect = (id: string) => {
    setSelectedItem(id);
    const item = items.find(i => i.id === id);
    if (item) {
        // Pre-fill price based on mode
        setPrice(mode === 'IN' ? item.purchasePrice : item.sellingPrice);
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-slate-800 mb-6">Stock Operations</h2>
      
      <div className="flex rounded-lg bg-slate-100 p-1 mb-8">
        <button 
            onClick={() => { setMode('IN'); setSelectedItem(''); }}
            className={`flex-1 flex items-center justify-center py-3 rounded-md font-medium transition ${mode === 'IN' ? 'bg-white text-green-700 shadow-sm' : 'text-slate-500'}`}
        >
            <ArrowDownLeft className="w-5 h-5 mr-2" /> Purchase (Stock In)
        </button>
        <button 
             onClick={() => { setMode('OUT'); setSelectedItem(''); }}
            className={`flex-1 flex items-center justify-center py-3 rounded-md font-medium transition ${mode === 'OUT' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500'}`}
        >
            <ArrowUpRight className="w-5 h-5 mr-2" /> Sales (Stock Out)
        </button>
      </div>

      <div className={`bg-white rounded-xl shadow-lg border-t-4 ${mode === 'IN' ? 'border-green-500' : 'border-blue-500'} p-6`}>
         {message && <div className="mb-4 p-3 bg-green-50 text-green-700 rounded flex items-center"><CheckCircle className="w-4 h-4 mr-2"/> {message}</div>}
         
         <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Select Item</label>
                <select 
                    required 
                    className="w-full border p-3 rounded-lg bg-slate-50"
                    value={selectedItem}
                    onChange={(e) => onItemSelect(e.target.value)}
                >
                    <option value="">-- Choose Item --</option>
                    {items.map(i => (
                        <option key={i.id} value={i.id}>
                            {i.name} (Cur: {i.stockQuantity})
                        </option>
                    ))}
                </select>
            </div>

            <div className="grid grid-cols-3 gap-4">
                 <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Quantity</label>
                    <input 
                        type="number" 
                        required 
                        min="1"
                        className="w-full border p-3 rounded-lg"
                        value={quantity || ''}
                        onChange={(e) => setQuantity(Number(e.target.value))}
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">{mode === 'IN' ? 'Cost Price' : 'Selling Price'}</label>
                    <input 
                        type="number" 
                        required 
                        step="0.01"
                        className="w-full border p-3 rounded-lg"
                        value={price || ''}
                        onChange={(e) => setPrice(Number(e.target.value))}
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">GST %</label>
                    <input 
                        type="number" 
                        required 
                        step="0.1"
                        className="w-full border p-3 rounded-lg"
                        value={taxRate}
                        onChange={(e) => setTaxRate(Number(e.target.value))}
                    />
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">{mode === 'IN' ? 'Supplier Name' : 'Customer Name'}</label>
                    <input 
                        type="text" 
                        required 
                        className="w-full border p-3 rounded-lg"
                        value={partner}
                        onChange={(e) => setPartner(e.target.value)}
                    />
                </div>
                 <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Ref No. (Inv/Order)</label>
                    <input 
                        type="text" 
                        required 
                        className="w-full border p-3 rounded-lg"
                        value={reference}
                        onChange={(e) => setReference(e.target.value)}
                    />
                </div>
            </div>

            <div className="pt-4">
                <div className="flex flex-col gap-2 mb-4 p-4 bg-slate-50 rounded-lg">
                    <div className="flex justify-between text-sm text-slate-500">
                        <span>Subtotal</span>
                        <span>${(quantity * price).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm text-slate-500">
                        <span>Tax ({taxRate}%)</span>
                        <span>${((quantity * price) * (taxRate/100)).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center border-t pt-2">
                        <span className="font-semibold text-slate-600">Total Amount</span>
                        <span className="text-xl font-bold text-slate-900">${calculateTotal().toFixed(2)}</span>
                    </div>
                </div>
                <button 
                    type="submit" 
                    className={`w-full py-3 rounded-lg text-white font-bold shadow-md transition transform hover:scale-[1.01] ${mode === 'IN' ? 'bg-green-600 hover:bg-green-700' : 'bg-blue-600 hover:bg-blue-700'}`}
                >
                    Confirm {mode === 'IN' ? 'Stock In' : 'Stock Out'}
                </button>
            </div>
         </form>
      </div>
    </div>
  );
};

export default StockOperations;