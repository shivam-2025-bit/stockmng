import React, { useState } from 'react';
import { CheckCircle, ArrowRight, ChevronDown, ChevronUp, Star, Shield, Zap, Globe } from 'lucide-react';

interface LandingPageProps {
  onLoginClick: () => void;
  onRegisterClick: (plan?: string) => void;
  onDemoClick: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onLoginClick, onRegisterClick, onDemoClick }) => {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      const headerOffset = 80; // Height of the fixed navbar + padding
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth"
      });
    }
  };

  return (
    <div className="min-h-screen bg-white font-sans text-slate-900">
      {/* Navbar */}
      <nav className="fixed w-full bg-white/90 backdrop-blur-md z-50 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
              <span className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
                NEXUS AI
              </span>
            </div>
            <div className="hidden md:flex space-x-8 text-sm font-medium text-slate-600">
              <button onClick={() => scrollToSection('features')} className="hover:text-blue-600 transition focus:outline-none">How it Works</button>
              <button onClick={() => scrollToSection('pricing')} className="hover:text-blue-600 transition focus:outline-none">Pricing</button>
              <button onClick={() => scrollToSection('faq')} className="hover:text-blue-600 transition focus:outline-none">FAQ</button>
            </div>
            <div className="flex items-center space-x-4">
              <button onClick={onLoginClick} className="text-slate-600 hover:text-blue-600 font-medium">Log In</button>
              <button onClick={() => onRegisterClick('Free Trial')} className="px-4 py-2 bg-blue-600 text-white rounded-full font-medium hover:bg-blue-700 transition shadow-lg shadow-blue-200">
                Start Free Trial
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-slate-50 to-white">
        <div className="max-w-7xl mx-auto text-center">
          <div className="inline-flex items-center px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-sm font-medium mb-6">
            <span className="flex h-2 w-2 rounded-full bg-blue-600 mr-2"></span>
            New: Gemini 2.5 AI Integration
          </div>
          <h1 className="text-5xl md:text-6xl font-extrabold text-slate-900 tracking-tight mb-6">
            Inventory Management <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">Powered by Intelligence</span>
          </h1>
          <p className="max-w-2xl mx-auto text-xl text-slate-500 mb-10">
            Stop guessing. Start optimizing. Nexus AI helps you track stock, predict demand, and automate reordering with enterprise-grade precision.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <button onClick={() => onRegisterClick('Free Trial')} className="px-8 py-4 bg-slate-900 text-white rounded-xl font-bold text-lg hover:bg-slate-800 transition shadow-xl flex items-center justify-center">
              Start 14-Day Free Trial <ArrowRight className="ml-2 w-5 h-5" />
            </button>
            <button onClick={onDemoClick} className="px-8 py-4 bg-white text-slate-700 border border-slate-200 rounded-xl font-bold text-lg hover:bg-slate-50 transition flex items-center justify-center">
              View Demo
            </button>
          </div>
          <p className="mt-4 text-sm text-slate-400">No credit card required for trial • Cancel anytime</p>
          
          <div className="mt-16 relative">
             <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent z-10"></div>
             <img 
                src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?ixlib=rb-4.0.3&auto=format&fit=crop&w=2426&q=80" 
                alt="Dashboard Preview" 
                className="rounded-xl shadow-2xl border border-slate-200 mx-auto max-w-5xl"
             />
          </div>
        </div>
      </section>

      {/* How to Use / Features */}
      <section id="features" className="py-20 bg-white scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900">How It Works</h2>
            <p className="text-slate-500 mt-4">Get up and running in less than 5 minutes.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[
              { icon: Globe, title: '1. Connect & Import', desc: 'Sign up and bulk import your existing inventory via Excel or connect your ERP system.' },
              { icon: Zap, title: '2. Track & Automate', desc: 'Real-time tracking of stock levels. Set auto-reorder points and let the system handle the rest.' },
              { icon: Star, title: '3. AI Optimization', desc: 'Our Gemini AI analyzes sales patterns to suggest what to buy, when to buy, and what to discount.' }
            ].map((step, idx) => (
              <div key={idx} className="relative p-8 rounded-2xl bg-slate-50 hover:bg-blue-50 transition duration-300">
                <div className="absolute -top-6 left-8 p-4 bg-white rounded-xl shadow-lg text-blue-600">
                  <step.icon className="w-8 h-8" />
                </div>
                <h3 className="mt-8 text-xl font-bold text-slate-900 mb-2">{step.title}</h3>
                <p className="text-slate-600 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 bg-slate-900 text-white scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold">Simple, Transparent Pricing</h2>
            <p className="text-slate-400 mt-4">Choose the plan that fits your business scale. All plans come with a 14-day free trial.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Monthly */}
            <div className="bg-slate-800 rounded-2xl p-8 border border-slate-700 hover:border-blue-500 transition relative">
              <h3 className="text-xl font-semibold text-slate-300">Monthly</h3>
              <div className="mt-4 flex items-baseline">
                <span className="text-4xl font-extrabold text-white">$29</span>
                <span className="ml-2 text-slate-400">/mo</span>
              </div>
              <p className="mt-4 text-sm text-slate-400">Perfect for small businesses just getting started.</p>
              <button onClick={() => onRegisterClick('Monthly')} className="mt-8 w-full py-3 rounded-lg border border-slate-600 text-white font-semibold hover:bg-slate-700 transition">Start Monthly</button>
              <ul className="mt-8 space-y-4 text-sm text-slate-300">
                <li className="flex items-center"><CheckCircle className="w-4 h-4 mr-3 text-blue-500"/> Up to 1,000 Items</li>
                <li className="flex items-center"><CheckCircle className="w-4 h-4 mr-3 text-blue-500"/> Basic Reporting</li>
                <li className="flex items-center"><CheckCircle className="w-4 h-4 mr-3 text-blue-500"/> Email Support</li>
              </ul>
            </div>

            {/* Quarterly (Popular) */}
            <div className="bg-blue-600 rounded-2xl p-8 border border-blue-500 transform scale-105 shadow-2xl relative">
              <div className="absolute top-0 right-0 bg-yellow-400 text-blue-900 text-xs font-bold px-3 py-1 rounded-bl-lg rounded-tr-lg">POPULAR</div>
              <h3 className="text-xl font-semibold text-blue-100">Quarterly</h3>
              <div className="mt-4 flex items-baseline">
                <span className="text-4xl font-extrabold text-white">$79</span>
                <span className="ml-2 text-blue-200">/qtr</span>
              </div>
              <p className="mt-4 text-sm text-blue-100">Save 10% with quarterly billing. Best for growing shops.</p>
              <button onClick={() => onRegisterClick('Quarterly')} className="mt-8 w-full py-3 rounded-lg bg-white text-blue-600 font-bold hover:bg-blue-50 transition">Start Quarterly</button>
              <ul className="mt-8 space-y-4 text-sm text-blue-100">
                <li className="flex items-center"><CheckCircle className="w-4 h-4 mr-3 text-white"/> Unlimited Items</li>
                <li className="flex items-center"><CheckCircle className="w-4 h-4 mr-3 text-white"/> AI Insights (Standard)</li>
                <li className="flex items-center"><CheckCircle className="w-4 h-4 mr-3 text-white"/> Priority Support</li>
              </ul>
            </div>

            {/* Yearly */}
            <div className="bg-slate-800 rounded-2xl p-8 border border-slate-700 hover:border-blue-500 transition">
              <h3 className="text-xl font-semibold text-slate-300">Yearly</h3>
              <div className="mt-4 flex items-baseline">
                <span className="text-4xl font-extrabold text-white">$290</span>
                <span className="ml-2 text-slate-400">/yr</span>
              </div>
              <p className="mt-4 text-sm text-slate-400">Save 20% annually. For enterprise scale operations.</p>
              <button onClick={() => onRegisterClick('Yearly')} className="mt-8 w-full py-3 rounded-lg border border-slate-600 text-white font-semibold hover:bg-slate-700 transition">Start Yearly</button>
              <ul className="mt-8 space-y-4 text-sm text-slate-300">
                <li className="flex items-center"><CheckCircle className="w-4 h-4 mr-3 text-blue-500"/> All Features Included</li>
                <li className="flex items-center"><CheckCircle className="w-4 h-4 mr-3 text-blue-500"/> Advanced AI Forecasting</li>
                <li className="flex items-center"><CheckCircle className="w-4 h-4 mr-3 text-blue-500"/> Dedicated Account Manager</li>
              </ul>
            </div>
          </div>
          
          <div className="mt-12 text-center text-sm text-slate-500">
             <p className="mb-2">Accepted Payments</p>
             <div className="flex justify-center gap-4 text-slate-400 font-semibold">
                <span>Visa</span><span>Mastercard</span><span>PayPal</span><span>Stripe</span><span>Razorpay</span>
             </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-20 bg-white scroll-mt-20">
        <div className="max-w-3xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900">Frequently Asked Questions</h2>
          </div>
          
          <div className="space-y-4">
            {[
              { q: "Is the 14-day trial really free?", a: "Yes! You get full access to the Pro plan features for 14 days. No credit card is required to sign up. You only pay if you decide to continue after the trial." },
              { q: "Can I cancel my subscription anytime?", a: "Absolutely. There are no long-term contracts for monthly plans. You can cancel directly from your settings dashboard with one click." },
              { q: "Is my inventory data secure?", a: "We use enterprise-grade encryption (AES-256) and host data on secure AWS servers with daily backups. Your business data is strictly confidential." },
              { q: "Does the AI really help?", a: "Our users report an average of 20% reduction in dead stock and 15% increase in sales efficiency within the first 3 months of using the AI recommendations." }
            ].map((item, index) => (
              <div key={index} className="border border-slate-200 rounded-lg overflow-hidden">
                <button 
                  onClick={() => toggleFaq(index)}
                  className="w-full px-6 py-4 text-left flex justify-between items-center bg-slate-50 hover:bg-slate-100 transition"
                >
                  <span className="font-semibold text-slate-800">{item.q}</span>
                  {activeFaq === index ? <ChevronUp className="w-5 h-5 text-slate-500"/> : <ChevronDown className="w-5 h-5 text-slate-500"/>}
                </button>
                {activeFaq === index && (
                  <div className="px-6 py-4 bg-white text-slate-600 leading-relaxed">
                    {item.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <h3 className="text-2xl font-bold text-white mb-4">NEXUS AI</h3>
            <p className="max-w-xs">Empowering businesses with intelligent inventory solutions. Built for speed, scale, and simplicity.</p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Product</h4>
            <ul className="space-y-2 text-sm">
              <li><button onClick={() => scrollToSection('features')} className="hover:text-white">Features</button></li>
              <li><button onClick={() => scrollToSection('pricing')} className="hover:text-white">Pricing</button></li>
              <li><a href="#" className="hover:text-white">API Docs</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Legal</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-white">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-white">Terms of Service</a></li>
              <li><a href="#" className="hover:text-white">Payment Terms</a></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 mt-12 pt-8 border-t border-slate-800 text-sm text-center">
            &copy; 2024 Nexus Inventory Systems. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;