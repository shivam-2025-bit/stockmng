
import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Inventory from './components/Inventory';
import StockOperations from './components/StockOperations';
import Orders from './components/Orders';
import AiInsights from './components/AiInsights';
import AdminPanel from './components/AdminPanel';
import SettingsPanel from './components/SettingsPanel';
import LandingPage from './components/LandingPage';
import GSTReturns from './components/GSTReturns';
import { Menu, X, Loader2, CreditCard } from 'lucide-react';
import { DataService } from './services/mockDataService';
import { UserRole } from './types';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentView, setCurrentView] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  // Auth State
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [authMode, setAuthMode] = useState<'LOGIN' | 'REGISTER'>('LOGIN');
  const [selectedPlan, setSelectedPlan] = useState<string>('Free Trial');
  const [isLoading, setIsLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  // Login Handler
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setAuthError('');
    
    const form = e.target as HTMLFormElement;
    const email = (form.elements.namedItem('email') as HTMLInputElement).value;
    
    setTimeout(() => {
        const users = DataService.getUsers();
        const user = users.find(u => u.email === email);
        
        if (user) {
            setIsAuthenticated(true);
            setShowLoginModal(false);
            // In a real app, we would store the user token here
        } else {
            setAuthError('Invalid email or password.');
        }
        setIsLoading(false);
    }, 1000);
  };

  // Register Handler
  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setAuthError('');

    const form = e.target as HTMLFormElement;
    const name = (form.elements.namedItem('name') as HTMLInputElement).value;
    const email = (form.elements.namedItem('email') as HTMLInputElement).value;

    setTimeout(() => {
        const users = DataService.getUsers();
        if (users.find(u => u.email === email)) {
            setAuthError('User with this email already exists.');
            setIsLoading(false);
            return;
        }

        // Create User
        DataService.saveUser({
            id: Math.random().toString(36).substr(2, 9),
            name,
            email,
            role: UserRole.ADMIN, // First user is admin
            status: 'ACTIVE',
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`
        });

        // Save Subscription Settings
        const currentSettings = DataService.getSettings();
        const nextMonth = new Date();
        nextMonth.setDate(nextMonth.getDate() + 30);

        DataService.updateSettings({
          ...currentSettings,
          subscriptionPlan: selectedPlan as any,
          subscriptionStatus: 'ACTIVE',
          nextBillingDate: nextMonth.toISOString()
        });

        setIsAuthenticated(true);
        setShowLoginModal(false);
        setIsLoading(false);
    }, 1500);
  };

  // Demo Mode Handler
  const handleDemoAccess = () => {
      setIsLoading(true);
      setTimeout(() => {
          // Log in as the first admin user found
          setIsAuthenticated(true);
          setShowLoginModal(false);
          setIsLoading(false);
      }, 800);
  };

  const openAuth = (mode: 'LOGIN' | 'REGISTER', plan?: string) => {
      setAuthMode(mode);
      if (plan) setSelectedPlan(plan);
      setShowLoginModal(true);
      setAuthError('');
  };

  if (!isAuthenticated) {
    return (
      <>
        <LandingPage 
            onLoginClick={() => openAuth('LOGIN')} 
            onRegisterClick={(plan) => openAuth('REGISTER', plan)}
            onDemoClick={handleDemoAccess}
        />
        
        {/* Auth Modal Overlay */}
        {showLoginModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden relative animate-in fade-in zoom-in duration-200">
                <button 
                  onClick={() => setShowLoginModal(false)}
                  className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition"
                >
                  <X className="w-6 h-6" />
                </button>
                
                <div className="p-8">
                  <div className="text-center mb-8">
                      <h2 className="text-3xl font-extrabold text-slate-900">
                          {authMode === 'LOGIN' ? 'Welcome Back' : 'Create Account'}
                      </h2>
                      <p className="text-slate-500 mt-2">
                          {authMode === 'LOGIN' ? 'Log in to your Nexus dashboard' : `Set up your ${selectedPlan} Plan`}
                      </p>
                  </div>

                  {authMode === 'REGISTER' && selectedPlan && (
                    <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-100 flex items-center">
                       <div className="bg-blue-100 p-2 rounded-full mr-3">
                          <CreditCard className="w-5 h-5 text-blue-600" />
                       </div>
                       <div>
                          <p className="text-xs text-blue-500 font-bold uppercase tracking-wide">Selected Plan</p>
                          <p className="text-blue-900 font-bold">{selectedPlan} Subscription</p>
                       </div>
                    </div>
                  )}
                  
                  {authError && (
                      <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg text-center border border-red-100">
                          {authError}
                      </div>
                  )}
                  
                  <form onSubmit={authMode === 'LOGIN' ? handleLogin : handleRegister} className="space-y-5">
                      {authMode === 'REGISTER' && (
                          <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                            <input name="name" type="text" placeholder="John Doe" className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition" required />
                          </div>
                      )}
                      <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                          <input name="email" type="email" placeholder="admin@nexus.com" className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition" required />
                      </div>
                      <div>
                          <div className="flex justify-between items-center mb-1">
                            <label className="block text-sm font-medium text-slate-700">Password</label>
                            {authMode === 'LOGIN' && <a href="#" className="text-xs font-medium text-blue-600 hover:underline">Forgot password?</a>}
                          </div>
                          <input name="password" type="password" placeholder="••••••••" className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition" required />
                      </div>
                      
                      <button 
                        type="submit" 
                        disabled={isLoading}
                        className="w-full py-3 bg-blue-600 text-white font-bold rounded-lg shadow-lg hover:bg-blue-700 hover:-translate-y-0.5 transition duration-200 flex items-center justify-center disabled:opacity-70"
                      >
                        {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : (authMode === 'LOGIN' ? 'Access Portal' : `Complete Registration`)}
                      </button>
                  </form>
                  
                  <div className="mt-6 text-center">
                    {authMode === 'LOGIN' ? (
                        <p className="mt-4 text-sm text-slate-600">
                            Don't have an account? <button onClick={() => setAuthMode('REGISTER')} className="text-blue-600 font-bold hover:underline">Sign up for free</button>
                        </p>
                    ) : (
                        <p className="mt-4 text-sm text-slate-600">
                            Already have an account? <button onClick={() => setAuthMode('LOGIN')} className="text-blue-600 font-bold hover:underline">Log in</button>
                        </p>
                    )}
                    
                    <div className="mt-6 pt-6 border-t border-slate-100">
                        <p className="text-xs text-slate-400 mb-3">Or try it out instantly</p>
                        <button onClick={handleDemoAccess} className="text-sm font-medium text-slate-600 hover:text-blue-600 underline">
                            Access Quick Demo (Admin)
                        </button>
                    </div>
                  </div>
                </div>
            </div>
          </div>
        )}
      </>
    );
  }

  const renderView = () => {
    switch(currentView) {
        case 'dashboard': return <Dashboard />;
        case 'inventory': return <Inventory />;
        case 'stock': return <StockOperations />;
        case 'orders': return <Orders />;
        case 'gst': return <GSTReturns />;
        case 'ai': return <AiInsights />;
        case 'admin': return <AdminPanel />;
        case 'settings': return <SettingsPanel />;
        default: return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <Sidebar 
        currentView={currentView} 
        onChangeView={(view) => { setCurrentView(view); setIsSidebarOpen(false); }} 
        isOpen={isSidebarOpen}
        onLogout={() => setIsAuthenticated(false)}
      />
      
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Mobile Header */}
        <header className="md:hidden bg-white border-b border-slate-200 p-4 flex items-center justify-between z-10">
             <h1 className="font-bold text-slate-800">Nexus Inventory</h1>
             <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 text-slate-600">
                {isSidebarOpen ? <X /> : <Menu />}
             </button>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-2 md:p-4 scroll-smooth">
            {renderView()}
        </main>
      </div>
    </div>
  );
};

export default App;