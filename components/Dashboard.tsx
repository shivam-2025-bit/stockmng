import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Package, AlertTriangle, DollarSign, TrendingUp } from 'lucide-react';
import { DataService } from '../services/mockDataService';
import { DashboardMetrics, InventoryItem } from '../types';

const Dashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [stockData, setStockData] = useState<any[]>([]);

  useEffect(() => {
    const m = DataService.getMetrics();
    setMetrics(m);
    
    // Transform items for chart
    const items = DataService.getItems();
    const sortedStock = items
        .sort((a, b) => b.stockQuantity - a.stockQuantity)
        .slice(0, 7)
        .map(i => ({ name: i.name, stock: i.stockQuantity }));
    setStockData(sortedStock);
  }, []);

  if (!metrics) return <div>Loading...</div>;

  const cards = [
    { label: 'Total Stock Value', value: `$${metrics.totalStockValue.toLocaleString()}`, icon: DollarSign, color: 'text-green-600', bg: 'bg-green-100' },
    { label: 'Low Stock Items', value: metrics.lowStockCount, icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-100' },
    { label: 'Total Items', value: metrics.totalItems, icon: Package, color: 'text-blue-600', bg: 'bg-blue-100' },
    { label: 'Monthly Sales', value: `$${metrics.monthlySales.toLocaleString()}`, icon: TrendingUp, color: 'text-purple-600', bg: 'bg-purple-100' },
  ];

  return (
    <div className="p-6 space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">Dashboard Overview</h2>
      
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, idx) => (
          <div key={idx} className="bg-white rounded-xl shadow-sm p-6 flex items-center justify-between border border-slate-100">
            <div>
              <p className="text-sm font-medium text-slate-500">{card.label}</p>
              <h3 className="text-2xl font-bold text-slate-900 mt-1">{card.value}</h3>
            </div>
            <div className={`p-3 rounded-full ${card.bg}`}>
              <card.icon className={`w-6 h-6 ${card.color}`} />
            </div>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Stock Levels Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Top Stock Holdings</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stockData} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={100} fontSize={12} />
                <Tooltip cursor={{ fill: '#f1f5f9' }} />
                <Bar dataKey="stock" fill="#4f46e5" radius={[0, 4, 4, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Mock Trends Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Sales vs Purchase Trends</h3>
          <div className="h-80 w-full">
             <ResponsiveContainer width="100%" height="100%">
              <LineChart data={[
                  { month: 'Jan', sales: 4000, purchase: 2400 },
                  { month: 'Feb', sales: 3000, purchase: 1398 },
                  { month: 'Mar', sales: 2000, purchase: 9800 },
                  { month: 'Apr', sales: 2780, purchase: 3908 },
                  { month: 'May', sales: 1890, purchase: 4800 },
                  { month: 'Jun', sales: 2390, purchase: 3800 },
              ]}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="sales" stroke="#8884d8" strokeWidth={2} />
                <Line type="monotone" dataKey="purchase" stroke="#82ca9d" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;