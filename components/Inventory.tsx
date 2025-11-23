import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Calculator, Search, Download } from 'lucide-react';
import { InventoryItem, ItemCategory } from '../types';
import { DataService } from '../services/mockDataService';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const Inventory: React.FC = () => {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEOQOpen, setIsEOQOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState<InventoryItem | null>(null);
  
  // EOQ State
  const [eoqResult, setEoqResult] = useState<number | null>(null);
  const [eoqParams, setEoqParams] = useState({ demand: 0, orderCost: 0, holdingCost: 0 });

  useEffect(() => {
    loadItems();
  }, []);

  const loadItems = () => {
    setItems(DataService.getItems());
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this item?')) {
      DataService.deleteItem(id);
      loadItems();
    }
  };

  const handleEdit = (item: InventoryItem) => {
    setCurrentItem(item);
    setIsModalOpen(true);
  };

  const handleAddNew = () => {
    setCurrentItem(null);
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);
    
    const newItem: any = {
      id: currentItem?.id || '',
      itemCode: formData.get('itemCode'),
      name: formData.get('name'),
      category: formData.get('category'),
      unit: formData.get('unit'),
      stockQuantity: Number(formData.get('stockQuantity')),
      minStockLevel: Number(formData.get('minStockLevel')),
      reorderLevel: Number(formData.get('reorderLevel')),
      purchasePrice: Number(formData.get('purchasePrice')),
      sellingPrice: Number(formData.get('sellingPrice')),
      annualDemand: Number(formData.get('annualDemand')),
      orderingCost: Number(formData.get('orderingCost')),
      holdingCost: Number(formData.get('holdingCost')),
    };

    DataService.saveItem(newItem);
    setIsModalOpen(false);
    loadItems();
  };

  const calculateEOQ = () => {
      const res = DataService.calculateEOQ(eoqParams.demand, eoqParams.orderCost, eoqParams.holdingCost);
      setEoqResult(res);
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Inventory Report", 14, 15);
    const tableData = items.map(i => [i.itemCode, i.name, i.category, i.stockQuantity, i.sellingPrice]);
    autoTable(doc, {
        head: [['Code', 'Name', 'Category', 'Stock', 'Price']],
        body: tableData,
        startY: 20
    });
    doc.save('inventory.pdf');
  };

  const getStockStatusColor = (item: InventoryItem) => {
    if (item.stockQuantity <= item.reorderLevel) return 'bg-red-100 text-red-700 border-red-200';
    if (item.stockQuantity <= item.minStockLevel) return 'bg-yellow-100 text-yellow-700 border-yellow-200';
    return 'bg-green-50 text-green-700 border-green-200';
  };

  const filteredItems = items.filter(i => 
    i.name.toLowerCase().includes(search.toLowerCase()) || 
    i.itemCode.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h2 className="text-2xl font-bold text-slate-800">Inventory Management</h2>
        <div className="flex gap-2">
            <button onClick={() => setIsEOQOpen(true)} className="flex items-center px-4 py-2 bg-indigo-50 text-indigo-700 rounded-lg hover:bg-indigo-100 transition">
                <Calculator className="w-4 h-4 mr-2" /> EOQ Calc
            </button>
            <button onClick={exportPDF} className="flex items-center px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition">
                <Download className="w-4 h-4 mr-2" /> Export
            </button>
            <button onClick={handleAddNew} className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
                <Plus className="w-4 h-4 mr-2" /> Add Item
            </button>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
        <input 
            type="text" 
            placeholder="Search by name or code..." 
            className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600">Code</th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600">Name</th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600">Category</th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600">Stock</th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600">Price (Sell)</th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600 text-right">Actions</th>
                </tr>
            </thead>
            <tbody>
                {filteredItems.map(item => (
                <tr key={item.id} className="border-b border-slate-100 hover:bg-slate-50 transition">
                    <td className="px-6 py-4 text-sm text-slate-600">{item.itemCode}</td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-900">{item.name}</td>
                    <td className="px-6 py-4 text-sm text-slate-500">
                        <span className="px-2 py-1 rounded-full bg-slate-100 text-xs font-medium">{item.category}</span>
                    </td>
                    <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-md text-xs font-bold border ${getStockStatusColor(item)}`}>
                            {item.stockQuantity} {item.unit}
                        </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">${item.sellingPrice}</td>
                    <td className="px-6 py-4 text-right space-x-2">
                        <button onClick={() => handleEdit(item)} className="p-1 text-slate-400 hover:text-blue-600 transition"><Edit2 className="w-4 h-4" /></button>
                        <button onClick={() => handleDelete(item.id)} className="p-1 text-slate-400 hover:text-red-600 transition"><Trash2 className="w-4 h-4" /></button>
                    </td>
                </tr>
                ))}
            </tbody>
            </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <div className="p-6 border-b border-slate-100 flex justify-between">
                    <h3 className="text-xl font-bold">{currentItem ? 'Edit Item' : 'New Item'}</h3>
                    <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
                </div>
                <form onSubmit={handleSave} className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                        <label className="text-sm font-medium">Item Code</label>
                        <input name="itemCode" defaultValue={currentItem?.itemCode} required className="w-full border p-2 rounded" />
                    </div>
                    <div className="space-y-1">
                        <label className="text-sm font-medium">Name</label>
                        <input name="name" defaultValue={currentItem?.name} required className="w-full border p-2 rounded" />
                    </div>
                    <div className="space-y-1">
                        <label className="text-sm font-medium">Category</label>
                        <select name="category" defaultValue={currentItem?.category} className="w-full border p-2 rounded">
                            {Object.values(ItemCategory).map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                    </div>
                    <div className="space-y-1">
                        <label className="text-sm font-medium">Unit</label>
                        <input name="unit" defaultValue={currentItem?.unit || 'pcs'} className="w-full border p-2 rounded" />
                    </div>
                    <div className="space-y-1">
                        <label className="text-sm font-medium">Opening Stock</label>
                        <input type="number" name="stockQuantity" defaultValue={currentItem?.stockQuantity || 0} className="w-full border p-2 rounded" />
                    </div>
                    <div className="space-y-1">
                        <label className="text-sm font-medium">Reorder Level (Critical)</label>
                        <input type="number" name="reorderLevel" defaultValue={currentItem?.reorderLevel || 5} className="w-full border p-2 rounded" />
                    </div>
                    <div className="space-y-1">
                        <label className="text-sm font-medium">Min Stock Level (Warning)</label>
                        <input type="number" name="minStockLevel" defaultValue={currentItem?.minStockLevel || 10} className="w-full border p-2 rounded" />
                    </div>
                     <div className="space-y-1">
                        <label className="text-sm font-medium">Purchase Price</label>
                        <input type="number" step="0.01" name="purchasePrice" defaultValue={currentItem?.purchasePrice || 0} className="w-full border p-2 rounded" />
                    </div>
                    <div className="space-y-1">
                        <label className="text-sm font-medium">Selling Price</label>
                        <input type="number" step="0.01" name="sellingPrice" defaultValue={currentItem?.sellingPrice || 0} className="w-full border p-2 rounded" />
                    </div>
                    <div className="md:col-span-2 border-t pt-4 mt-2">
                        <h4 className="text-sm font-bold text-slate-500 mb-2">EOQ Parameters (Optional)</h4>
                    </div>
                     <div className="space-y-1">
                        <label className="text-sm font-medium">Annual Demand</label>
                        <input type="number" name="annualDemand" defaultValue={currentItem?.annualDemand || 0} className="w-full border p-2 rounded" />
                    </div>
                    <div className="space-y-1">
                        <label className="text-sm font-medium">Ordering Cost ($)</label>
                        <input type="number" name="orderingCost" defaultValue={currentItem?.orderingCost || 0} className="w-full border p-2 rounded" />
                    </div>
                    <div className="space-y-1">
                        <label className="text-sm font-medium">Holding Cost ($)</label>
                        <input type="number" name="holdingCost" defaultValue={currentItem?.holdingCost || 0} className="w-full border p-2 rounded" />
                    </div>

                    <div className="md:col-span-2 pt-4 flex justify-end gap-3">
                        <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">Save Item</button>
                    </div>
                </form>
            </div>
        </div>
      )}

      {/* EOQ Calculator Modal */}
      {isEOQOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
             <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
                <h3 className="text-xl font-bold mb-4 flex items-center"><Calculator className="w-5 h-5 mr-2 text-indigo-600"/> EOQ Calculator</h3>
                <p className="text-sm text-slate-500 mb-4">Calculate Economic Order Quantity = √(2DS / H)</p>
                <div className="space-y-3">
                    <div>
                        <label className="block text-sm font-medium">Annual Demand (D)</label>
                        <input type="number" className="w-full border p-2 rounded" onChange={(e) => setEoqParams({...eoqParams, demand: +e.target.value})} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Ordering Cost (S)</label>
                        <input type="number" className="w-full border p-2 rounded" onChange={(e) => setEoqParams({...eoqParams, orderCost: +e.target.value})} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Holding Cost (H)</label>
                        <input type="number" className="w-full border p-2 rounded" onChange={(e) => setEoqParams({...eoqParams, holdingCost: +e.target.value})} />
                    </div>
                    <button onClick={calculateEOQ} className="w-full bg-indigo-600 text-white py-2 rounded font-medium mt-2">Calculate</button>
                    
                    {eoqResult !== null && (
                        <div className="mt-4 p-4 bg-indigo-50 rounded-lg text-center">
                            <span className="block text-sm text-indigo-600">Optimal Order Quantity</span>
                            <span className="block text-3xl font-bold text-indigo-800">{eoqResult} units</span>
                        </div>
                    )}
                </div>
                 <button onClick={() => setIsEOQOpen(false)} className="w-full mt-4 text-slate-400 text-sm">Close</button>
             </div>
        </div>
      )}

    </div>
  );
};

export default Inventory;