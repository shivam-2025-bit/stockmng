
import React, { useState, useEffect } from 'react';
import { Save, CreditCard, Building, Bell, ShieldCheck, Mail, Loader2 } from 'lucide-react';
import { AppSettings } from '../types';
import { DataService } from '../services/mockDataService';
import { RazorpayService } from '../services/razorpayService';

const SettingsPanel: React.FC = () => {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [message, setMessage] = useState('');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  useEffect(() => {
    setSettings(DataService.getSettings());
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    if (!settings) return;
    const { name, value, type } = e.target;
    
    setSettings(prev => {
        if (!prev) return null;
        return {
            ...prev,
            [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
        };
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (settings) {
        DataService.updateSettings(settings);
        setMessage('Settings saved successfully!');
        setTimeout(() => setMessage(''), 3000);
    }
  };

  const handleUpgradePlan = async () => {
      setIsProcessingPayment(true);
      
      const options = {
          amount: 29000, // 290.00 * 100
          currency: 'USD',
          name: 'Nexus Inventory',
          description: 'Yearly Pro Subscription',
          prefill: {
              name: settings?.businessName || 'User',
              email: settings?.contactEmail || 'user@example.com',
              contact: settings?.phoneNumber || ''
          }
      };

      await RazorpayService.openCheckout(
          options,
          (paymentId) => {
              // On Success
              setIsProcessingPayment(false);
              setMessage(`Payment Successful! ID: ${paymentId}`);
              
              // Update local state to reflect subscription
              if (settings) {
                  const updated = {
                      ...settings,
                      subscriptionPlan: 'Yearly' as any,
                      subscriptionStatus: 'ACTIVE' as any,
                      nextBillingDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString()
                  };
                  setSettings(updated);
                  DataService.updateSettings(updated);
              }
          },
          (error) => {
              setIsProcessingPayment(false);
              // alert('Payment Cancelled or Failed');
          }
      );
  };

  if (!settings) return <div>Loading...</div>;

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">System Settings</h2>
        <p className="text-slate-500">Manage your business profile, preferences and billing.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Main Settings Form */}
        <div className="md:col-span-2 space-y-6">
            <form onSubmit={handleSave} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <div className="flex items-center gap-2 mb-6 text-slate-800 border-b pb-4">
                    <Building className="w-5 h-5 text-blue-600" />
                    <h3 className="font-bold text-lg">Business Profile</h3>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Business Name</label>
                        <input name="businessName" value={settings.businessName} onChange={handleChange} className="w-full border p-2 rounded-lg" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Contact Email</label>
                        <input name="contactEmail" value={settings.contactEmail} onChange={handleChange} className="w-full border p-2 rounded-lg" />
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number</label>
                        <input name="phoneNumber" value={settings.phoneNumber} onChange={handleChange} className="w-full border p-2 rounded-lg" />
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Currency</label>
                        <select name="currency" value={settings.currency} onChange={handleChange} className="w-full border p-2 rounded-lg">
                            <option value="USD">USD ($)</option>
                            <option value="EUR">EUR (€)</option>
                            <option value="GBP">GBP (£)</option>
                            <option value="INR">INR (₹)</option>
                        </select>
                    </div>
                </div>
                <div className="mb-4">
                     <label className="block text-sm font-medium text-slate-700 mb-1">Business Address</label>
                     <input name="address" value={settings.address} onChange={handleChange} className="w-full border p-2 rounded-lg" />
                </div>

                <div className="flex items-center gap-2 mb-6 mt-8 text-slate-800 border-b pb-4">
                    <ShieldCheck className="w-5 h-5 text-purple-600" />
                    <h3 className="font-bold text-lg">Financial & Tax</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                     <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Default Tax Rate (%)</label>
                        <input type="number" name="taxRate" value={settings.taxRate} onChange={handleChange} className="w-full border p-2 rounded-lg" />
                    </div>
                </div>

                <div className="flex items-center gap-2 mb-6 mt-8 text-slate-800 border-b pb-4">
                    <Bell className="w-5 h-5 text-orange-600" />
                    <h3 className="font-bold text-lg">Notifications</h3>
                </div>
                <div className="space-y-3">
                    <label className="flex items-center gap-3 p-3 border rounded-lg hover:bg-slate-50 cursor-pointer">
                        <input type="checkbox" name="enableLowStockAlerts" checked={settings.enableLowStockAlerts} onChange={handleChange} className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500" />
                        <div>
                            <span className="block font-medium text-slate-900">Low Stock Alerts</span>
                            <span className="block text-xs text-slate-500">Receive email when items drop below reorder level.</span>
                        </div>
                    </label>
                    <label className="flex items-center gap-3 p-3 border rounded-lg hover:bg-slate-50 cursor-pointer">
                        <input type="checkbox" name="enableDailyReports" checked={settings.enableDailyReports} onChange={handleChange} className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500" />
                        <div>
                            <span className="block font-medium text-slate-900">Daily EOD Reports</span>
                            <span className="block text-xs text-slate-500">Get a daily summary of sales and stock movement.</span>
                        </div>
                    </label>
                </div>

                <div className="mt-8 pt-6 border-t flex items-center justify-between">
                    {message && <span className="text-green-600 font-medium text-sm animate-fade-in">{message}</span>}
                    <button type="submit" className="px-6 py-2 bg-slate-900 text-white font-medium rounded-lg hover:bg-slate-800 transition flex items-center ml-auto">
                        <Save className="w-4 h-4 mr-2" /> Save Changes
                    </button>
                </div>
            </form>
        </div>

        {/* Subscription Sidebar */}
        <div className="space-y-6">
            <div className="bg-gradient-to-br from-indigo-600 to-blue-700 rounded-xl p-6 text-white shadow-lg">
                <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-white/20 rounded-lg"><CreditCard className="w-6 h-6" /></div>
                    <div>
                        <p className="text-indigo-100 text-sm">Current Plan</p>
                        <h3 className="text-xl font-bold">{settings.subscriptionPlan || 'Free Trial'}</h3>
                    </div>
                </div>
                <div className="space-y-2 mb-6">
                    <div className="flex justify-between text-sm opacity-90">
                        <span>Status</span>
                        <span className="font-bold bg-white/20 px-2 rounded">{settings.subscriptionStatus || 'TRIAL'}</span>
                    </div>
                    <div className="flex justify-between text-sm opacity-90">
                        <span>Next Renewal</span>
                        <span>{settings.nextBillingDate ? new Date(settings.nextBillingDate).toLocaleDateString() : 'N/A'}</span>
                    </div>
                </div>
                <button 
                    type="button"
                    onClick={handleUpgradePlan}
                    disabled={isProcessingPayment}
                    className="w-full py-2 bg-white text-indigo-600 font-bold rounded-lg hover:bg-indigo-50 transition flex justify-center items-center"
                >
                    {isProcessingPayment ? <Loader2 className="w-5 h-5 animate-spin mr-2"/> : null}
                    {settings.subscriptionPlan === 'Yearly' ? 'Manage Subscription' : 'Upgrade to Pro'}
                </button>
                <p className="text-xs text-indigo-200 mt-2 text-center">Secured by Razorpay</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2"><Mail className="w-4 h-4" /> Support</h3>
                <p className="text-sm text-slate-500 mb-4">Need help setting up?</p>
                <button className="w-full py-2 border border-slate-200 text-slate-600 font-medium rounded-lg hover:bg-slate-50 transition">
                    Contact Support
                </button>
            </div>
        </div>

      </div>
    </div>
  );
};

export default SettingsPanel;
