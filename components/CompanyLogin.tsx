
import React, { useState } from 'react';
import Button from './Button';
import { Mail, Lock, Building2, ArrowLeft } from 'lucide-react';

interface CompanyLoginProps {
  onLogin: () => void;
  onBack: () => void;
}

const CompanyLogin: React.FC<CompanyLoginProps> = ({ onLogin, onBack }) => {
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      onLogin();
    }, 1500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8 glass-effect p-10 rounded-3xl shadow-2xl relative">
        <button 
          onClick={onBack}
          className="absolute top-6 left-6 text-slate-500 hover:text-white transition-colors flex items-center gap-2 text-sm"
        >
          <ArrowLeft size={16} />
          Back
        </button>

        <div className="text-center pt-4">
          <div className="w-16 h-16 bg-indigo-600/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Building2 className="text-indigo-500 w-8 h-8" />
          </div>
          <h2 className="text-3xl font-black mb-2">Host Portal</h2>
          <p className="text-slate-400">Sign in to manage your interview sessions</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-500 uppercase tracking-widest ml-1">Company Email</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
              <input 
                required
                type="email"
                placeholder="hr@google.com"
                className="w-full bg-slate-900/50 border border-slate-700 rounded-2xl pl-12 pr-4 py-4 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-500 uppercase tracking-widest ml-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
              <input 
                required
                type="password"
                placeholder="••••••••"
                className="w-full bg-slate-900/50 border border-slate-700 rounded-2xl pl-12 pr-4 py-4 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              />
            </div>
          </div>

          <Button 
            type="submit" 
            className="w-full py-4 text-lg" 
            loading={loading}
          >
            Authenticate
          </Button>
        </form>

        <div className="text-center text-sm text-slate-500">
          Don't have a partner account? <button className="text-indigo-400 font-bold hover:underline">Request Access</button>
        </div>
      </div>
    </div>
  );
};

export default CompanyLogin;
