import React, { useState } from 'react';
import { Sparkles, Loader2, ArrowRight } from 'lucide-react';
import { DataService } from '../services/mockDataService';
import { analyzeInventory } from '../services/geminiService';
import { AiInsight } from '../types';

const AiInsights: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [insights, setInsights] = useState<AiInsight[]>([]);
  const [hasFetched, setHasFetched] = useState(false);

  const handleAnalyze = async () => {
    setLoading(true);
    const items = DataService.getItems();
    const transactions = DataService.getTransactions();
    
    // Simulate network delay for effect
    const results = await analyzeInventory(items, transactions);
    setInsights(results);
    setLoading(false);
    setHasFetched(true);
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8">
      <div className="text-center space-y-4">
        <div className="inline-flex items-center justify-center p-3 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full shadow-lg shadow-purple-200">
            <Sparkles className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-3xl font-bold text-slate-900">AI Business Consultant</h2>
        <p className="text-slate-600 max-w-xl mx-auto">
            Leverage Gemini 2.5 to analyze your inventory patterns, forecast demand, and identify dead stock. 
            Get actionable insights to optimize your cash flow.
        </p>
        
        {!hasFetched && (
             <button 
                onClick={handleAnalyze} 
                disabled={loading}
                className="mt-6 px-8 py-3 bg-slate-900 text-white font-medium rounded-full shadow-lg hover:shadow-xl hover:-translate-y-1 transition disabled:opacity-70 flex items-center mx-auto"
            >
                {loading ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : <Sparkles className="w-5 h-5 mr-2" />}
                {loading ? 'Analyzing Data...' : 'Generate Insights'}
            </button>
        )}
      </div>

      {loading && (
        <div className="space-y-4 animate-pulse">
            <div className="h-24 bg-slate-200 rounded-xl"></div>
            <div className="h-24 bg-slate-200 rounded-xl"></div>
            <div className="h-24 bg-slate-200 rounded-xl"></div>
        </div>
      )}

      {hasFetched && !loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {insights.map((insight, index) => (
                <div key={index} className={`relative p-6 rounded-xl border-l-4 shadow-sm bg-white ${
                    insight.severity === 'HIGH' ? 'border-red-500' : 
                    insight.severity === 'MEDIUM' ? 'border-yellow-500' : 'border-blue-500'
                }`}>
                    <div className="flex justify-between items-start mb-2">
                        <span className={`text-xs font-bold px-2 py-1 rounded uppercase tracking-wider ${
                            insight.type === 'STOCK' ? 'bg-red-50 text-red-600' :
                            insight.type === 'BUSINESS' ? 'bg-purple-50 text-purple-600' :
                            'bg-blue-50 text-blue-600'
                        }`}>{insight.type}</span>
                        {insight.severity === 'HIGH' && <span className="text-xs font-bold text-red-500 animate-pulse">URGENT</span>}
                    </div>
                    <h3 className="text-lg font-bold text-slate-800 mb-2">{insight.title}</h3>
                    <p className="text-slate-600 text-sm leading-relaxed">{insight.description}</p>
                    
                    <div className="mt-4 pt-4 border-t border-slate-100 flex justify-end">
                        <button className="text-sm font-medium text-slate-900 hover:text-blue-600 flex items-center group">
                            Take Action <ArrowRight className="w-4 h-4 ml-1 transform group-hover:translate-x-1 transition" />
                        </button>
                    </div>
                </div>
            ))}
             <div className="col-span-1 md:col-span-2 text-center mt-8">
                 <button onClick={handleAnalyze} className="text-slate-400 text-sm hover:text-slate-600 underline">Refresh Analysis</button>
             </div>
        </div>
      )}
    </div>
  );
};

export default AiInsights;