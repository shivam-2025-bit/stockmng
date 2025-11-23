import React, { useState, useEffect } from 'react';
import { Plus, Search, Filter, Download, Edit3, Eye, Trash, CheckCircle, XCircle, AlertCircle, ShoppingCart } from 'lucide-react';
import { Order, InventoryItem } from '../types';
import { DataService } from '../services/mockDataService';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const Orders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentOrder, setCurrentOrder] = useState<Partial<Order>>({});
  const [orderItems, setOrderItems] = useState<any[]>([]);
  
  // Settings for Tax
  const settings = DataService.getSettings();

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    filterOrders();
  }, [search, statusFilter, orders]);

  const loadData = () => {
    setOrders(DataService.getOrders());
    setItems(DataService.getItems());
  };

  const filterOrders = () => {
    let result = orders;
    if (statusFilter !== 'ALL') {
      result = result.filter(o => o.status === statusFilter);
    }
    if (search) {
      const lowerSearch = search.toLowerCase();
      result = result.filter(o => 
        o.orderNumber.toLowerCase().includes(lowerSearch) ||
        o.customerName.toLowerCase().includes(lowerSearch)
      );
    }
    setFilteredOrders(result);
  };

  // --- Modal & Form Handlers ---

  const handleNewOrder = () => {
    setCurrentOrder({
      orderNumber: `ORD-${Math.floor(Math.random() * 10000)}`,
      date: new Date().toISOString().split('T')[0],
      status: 'PENDING',
      customerName: '',
      discount: 0,
      tax: 0
    });
    setOrderItems([]);
    setIsModalOpen(true);
  };

  const handleEditOrder = (order: Order) => {
    setCurrentOrder({ ...order, date: order.date.split('T')[0] });
    setOrderItems(order.items);
    setIsModalOpen(true);
  };

  const addItemRow = () => {
    setOrderItems([...orderItems, { itemId: '', itemName: '', quantity: 1, price: 0, total: 0 }]);
  };

  const removeOrderRow = (index: number) => {
    const newItems = [...orderItems];
    newItems.splice(index, 1);
    setOrderItems(newItems);
  };

  const updateOrderRow = (index: number, field: string, value: any) => {
    const newItems = [...orderItems];
    const row = newItems[index];

    if (field === 'itemId') {
      const item = items.find(i => i.id === value);
      if (item) {
        row.itemId = item.id;
        row.itemName = item.name;
        row.price = item.sellingPrice;
        // Check stock availability?
      }
    } else if (field === 'quantity') {
        row.quantity = Number(value);
    } else if (field === 'price') {
        row.price = Number(value);
    }

    row.total = row.quantity * row.price;
    newItems[index] = row;
    setOrderItems(newItems);
  };

  const calculateTotals = () => {
    const subtotal = orderItems.reduce((sum, item) => sum + item.total, 0);
    const taxRate = settings.taxRate || 0; // From global settings or override
    const discount = Number(currentOrder.discount) || 0;
    const tax = (subtotal - discount) * (taxRate / 100);
    const totalAmount = subtotal - discount + tax;
    return { subtotal, tax, totalAmount };
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate Stock for COMPLETED orders
    if (currentOrder.status === 'COMPLETED') {
        for (const orderItem of orderItems) {
            const invItem = items.find(i => i.id === orderItem.itemId);
            if (invItem && invItem.stockQuantity < orderItem.quantity) {
                alert(`Insufficient stock for ${invItem.name}. Available: ${invItem.stockQuantity}`);
                return;
            }
        }
    }

    const { subtotal, tax, totalAmount } = calculateTotals();
    
    const orderData: any = {
      ...currentOrder,
      items: orderItems,
      subtotal,
      tax,
      totalAmount,
      date: new Date(currentOrder.date!).toISOString()
    };

    if (orderData.id) {
      DataService.updateOrder(orderData);
    } else {
      DataService.createOrder(orderData);
    }
    
    setIsModalOpen(false);
    loadData();
  };

  // --- Invoice Generation ---

  const generateInvoice = (order: Order) => {
    const doc = new jsPDF();
    const margin = 14;

    // Header
    doc.setFontSize(20);
    doc.setTextColor(40, 40, 40);
    doc.text("INVOICE", margin, 20);
    
    doc.setFontSize(10);
    doc.text(settings.businessName, 150, 20, { align: 'right' });
    doc.text(settings.address, 150, 25, { align: 'right' });
    doc.text(settings.contactEmail, 150, 30, { align: 'right' });

    // Details
    doc.text(`Order #: ${order.orderNumber}`, margin, 40);
    doc.text(`Date: ${new Date(order.date).toLocaleDateString()}`, margin, 45);
    doc.text(`Bill To: ${order.customerName}`, margin, 55);

    // Table
    const tableBody = order.items.map(item => [
        item.itemName,
        item.quantity.toString(),
        `$${item.price.toFixed(2)}`,
        `$${item.total.toFixed(2)}`
    ]);

    autoTable(doc, {
        startY: 65,
        head: [['Item', 'Qty', 'Unit Price', 'Total']],
        body: tableBody,
        theme: 'grid',
        headStyles: { fillColor: [63, 81, 181] }
    });

    const finalY = (doc as any).lastAutoTable.finalY + 10;
    
    // Summary
    doc.text(`Subtotal:`, 140, finalY);
    doc.text(`$${order.subtotal.toFixed(2)}`, 190, finalY, { align: 'right' });
    
    doc.text(`Discount:`, 140, finalY + 6);
    doc.text(`-$${order.discount.toFixed(2)}`, 190, finalY + 6, { align: 'right' });

    doc.text(`Tax:`, 140, finalY + 12);
    doc.text(`$${order.tax.toFixed(2)}`, 190, finalY + 12, { align: 'right' });

    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text(`Total:`, 140, finalY + 20);
    doc.text(`$${order.totalAmount.toFixed(2)}`, 190, finalY + 20, { align: 'right' });

    doc.save(`Invoice_${order.orderNumber}.pdf`);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
            <h2 className="text-2xl font-bold text-slate-800">Order Management</h2>
            <p className="text-slate-500 text-sm">Create new sales orders and track deliveries.</p>
        </div>
        <button onClick={handleNewOrder} className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
            <Plus className="w-4 h-4 mr-2" /> New Order
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 bg-white p-4 rounded-xl shadow-sm border border-slate-200">
        <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input 
                type="text" 
                placeholder="Search Order # or Customer..." 
                className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />
        </div>
        <div className="flex items-center gap-2">
            <Filter className="text-slate-400 w-5 h-5" />
            <select 
                className="border border-slate-200 rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
            >
                <option value="ALL">All Status</option>
                <option value="PENDING">Pending</option>
                <option value="COMPLETED">Completed</option>
                <option value="CANCELLED">Cancelled</option>
            </select>
        </div>
      </div>

      {/* Orders List */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                        <th className="px-6 py-4 text-sm font-semibold text-slate-600">Order #</th>
                        <th className="px-6 py-4 text-sm font-semibold text-slate-600">Customer</th>
                        <th className="px-6 py-4 text-sm font-semibold text-slate-600">Date</th>
                        <th className="px-6 py-4 text-sm font-semibold text-slate-600">Status</th>
                        <th className="px-6 py-4 text-sm font-semibold text-slate-600 text-right">Total</th>
                        <th className="px-6 py-4 text-sm font-semibold text-slate-600 text-right">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {filteredOrders.map(order => (
                        <tr key={order.id} className="border-b border-slate-100 hover:bg-slate-50 transition">
                            <td className="px-6 py-4 text-sm font-medium text-slate-900">{order.orderNumber}</td>
                            <td className="px-6 py-4 text-sm text-slate-600">{order.customerName}</td>
                            <td className="px-6 py-4 text-sm text-slate-500">{new Date(order.date).toLocaleDateString()}</td>
                            <td className="px-6 py-4">
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                    order.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                                    order.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                                    'bg-red-100 text-red-800'
                                }`}>
                                    {order.status === 'COMPLETED' && <CheckCircle className="w-3 h-3 mr-1" />}
                                    {order.status === 'PENDING' && <AlertCircle className="w-3 h-3 mr-1" />}
                                    {order.status === 'CANCELLED' && <XCircle className="w-3 h-3 mr-1" />}
                                    {order.status}
                                </span>
                            </td>
                            <td className="px-6 py-4 text-sm font-bold text-slate-900 text-right">${order.totalAmount.toFixed(2)}</td>
                            <td className="px-6 py-4 text-right flex justify-end gap-2">
                                <button onClick={() => handleEditOrder(order)} className="p-1 text-slate-400 hover:text-blue-600" title="Edit/View"><Edit3 className="w-4 h-4" /></button>
                                <button onClick={() => generateInvoice(order)} className="p-1 text-slate-400 hover:text-green-600" title="Download Invoice"><Download className="w-4 h-4" /></button>
                            </td>
                        </tr>
                    ))}
                    {filteredOrders.length === 0 && (
                        <tr>
                            <td colSpan={6} className="px-6 py-8 text-center text-slate-500">No orders found matching your filters.</td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
      </div>

      {/* Create/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
             <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto flex flex-col">
                {/* Modal Header */}
                <div className="p-6 border-b border-slate-200 flex justify-between items-center bg-slate-50 rounded-t-xl">
                    <h3 className="text-xl font-bold text-slate-800 flex items-center">
                        <ShoppingCart className="w-6 h-6 mr-2 text-blue-600" />
                        {currentOrder.id ? 'Edit Order' : 'Create New Order'}
                    </h3>
                    <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition">
                        <XCircle className="w-6 h-6" />
                    </button>
                </div>

                <form onSubmit={handleSave} className="flex-1 flex flex-col">
                    <div className="p-6 space-y-6">
                        {/* Order Details Header */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Order Number</label>
                                <input 
                                    type="text" 
                                    className="w-full border p-2 rounded bg-slate-100" 
                                    value={currentOrder.orderNumber} 
                                    readOnly 
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Customer Name</label>
                                <input 
                                    type="text" 
                                    required 
                                    className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={currentOrder.customerName}
                                    onChange={(e) => setCurrentOrder({...currentOrder, customerName: e.target.value})}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Order Date</label>
                                <input 
                                    type="date" 
                                    required 
                                    className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={currentOrder.date}
                                    onChange={(e) => setCurrentOrder({...currentOrder, date: e.target.value})}
                                />
                            </div>
                        </div>

                        {/* Status Bar */}
                        <div className="p-4 bg-blue-50 rounded-lg border border-blue-100 flex items-center justify-between">
                            <span className="text-sm font-medium text-blue-900">Order Status</span>
                            <div className="flex gap-2">
                                {['PENDING', 'COMPLETED', 'CANCELLED'].map(status => (
                                    <label key={status} className={`cursor-pointer px-3 py-1.5 rounded-md text-xs font-bold transition ${
                                        currentOrder.status === status 
                                            ? (status === 'COMPLETED' ? 'bg-green-600 text-white' : status === 'PENDING' ? 'bg-yellow-500 text-white' : 'bg-red-500 text-white')
                                            : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                                    }`}>
                                        <input 
                                            type="radio" 
                                            name="status" 
                                            value={status} 
                                            checked={currentOrder.status === status}
                                            onChange={() => setCurrentOrder({...currentOrder, status: status as any})}
                                            className="hidden"
                                        />
                                        {status}
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Items Table */}
                        <div className="border rounded-lg overflow-hidden">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-slate-100 text-slate-600">
                                    <tr>
                                        <th className="px-4 py-3">Item</th>
                                        <th className="px-4 py-3 w-24">Qty</th>
                                        <th className="px-4 py-3 w-32">Price</th>
                                        <th className="px-4 py-3 w-32">Total</th>
                                        <th className="px-4 py-3 w-12"></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {orderItems.map((row, index) => (
                                        <tr key={index}>
                                            <td className="px-4 py-2">
                                                <select 
                                                    className="w-full p-2 border rounded outline-none"
                                                    value={row.itemId}
                                                    onChange={(e) => updateOrderRow(index, 'itemId', e.target.value)}
                                                    required
                                                >
                                                    <option value="">Select Item</option>
                                                    {items.map(item => (
                                                        <option key={item.id} value={item.id}>
                                                            {item.name} (Stock: {item.stockQuantity})
                                                        </option>
                                                    ))}
                                                </select>
                                            </td>
                                            <td className="px-4 py-2">
                                                <input 
                                                    type="number" 
                                                    min="1" 
                                                    className="w-full p-2 border rounded outline-none"
                                                    value={row.quantity}
                                                    onChange={(e) => updateOrderRow(index, 'quantity', e.target.value)}
                                                    required
                                                />
                                            </td>
                                            <td className="px-4 py-2">
                                                 <input 
                                                    type="number" 
                                                    step="0.01" 
                                                    className="w-full p-2 border rounded outline-none bg-slate-50"
                                                    value={row.price}
                                                    readOnly
                                                />
                                            </td>
                                            <td className="px-4 py-2 font-medium text-slate-900">
                                                ${row.total.toFixed(2)}
                                            </td>
                                            <td className="px-4 py-2 text-center">
                                                <button type="button" onClick={() => removeOrderRow(index)} className="text-red-400 hover:text-red-600">
                                                    <Trash className="w-4 h-4" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            <button 
                                type="button"
                                onClick={addItemRow}
                                className="w-full py-3 bg-slate-50 text-blue-600 text-sm font-medium hover:bg-slate-100 transition border-t flex items-center justify-center"
                            >
                                <Plus className="w-4 h-4 mr-2" /> Add Item Row
                            </button>
                        </div>

                        {/* Summary */}
                        <div className="flex justify-end">
                            <div className="w-64 space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-500">Subtotal</span>
                                    <span className="font-medium text-slate-900">${calculateTotals().subtotal.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-slate-500">Discount</span>
                                    <input 
                                        type="number" 
                                        className="w-20 p-1 border rounded text-right text-sm"
                                        value={currentOrder.discount}
                                        onChange={(e) => setCurrentOrder({...currentOrder, discount: Number(e.target.value)})}
                                    />
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-500">Tax ({settings.taxRate}%)</span>
                                    <span className="font-medium text-slate-900">${calculateTotals().tax.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-lg font-bold border-t pt-2 mt-2">
                                    <span className="text-slate-800">Total</span>
                                    <span className="text-blue-600">${calculateTotals().totalAmount.toFixed(2)}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="p-6 border-t border-slate-200 bg-slate-50 rounded-b-xl flex justify-end gap-3">
                        <button 
                            type="button" 
                            onClick={() => setIsModalOpen(false)} 
                            className="px-6 py-2 border border-slate-300 rounded-lg text-slate-700 font-medium hover:bg-slate-100 transition"
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit" 
                            className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 shadow-lg shadow-blue-200 transition"
                        >
                            Save Order
                        </button>
                    </div>
                </form>
             </div>
        </div>
      )}
    </div>
  );
};

export default Orders;