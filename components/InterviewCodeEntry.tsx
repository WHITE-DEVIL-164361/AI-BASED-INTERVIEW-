
import React, { useState } from 'react';
import Button from './Button';
import { KeyRound, Lock, ArrowRight, ArrowLeft } from 'lucide-react';

interface InterviewCodeEntryProps {
  onSuccess: (code: string) => void;
  onBack: () => void;
}

const InterviewCodeEntry: React.FC<InterviewCodeEntryProps> = ({ onSuccess, onBack }) => {
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Mock validation
    setTimeout(() => {
      if (code.length < 4) {
        setError('Please enter a valid interview code');
        setLoading(false);
      } else {
        onSuccess(code);
      }
    }, 1000);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md glass-effect p-10 rounded-3xl shadow-2xl relative">
        <button 
          onClick={onBack}
          className="absolute top-6 left-6 text-slate-500 hover:text-white transition-colors flex items-center gap-2 text-sm"
        >
          <ArrowLeft size={16} />
          Back
        </button>

        <div className="text-center pt-4 mb-8">
          <div className="w-16 h-16 bg-indigo-600/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <KeyRound className="text-indigo-500 w-8 h-8" />
          </div>
          <h2 className="text-3xl font-black mb-2">Enter Session</h2>
          <p className="text-slate-400">Join a secure interview session using the credentials provided by your recruiter.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-500 uppercase tracking-widest ml-1">Interview Code</label>
            <input 
              required
              autoFocus
              placeholder="e.g. TECH-402"
              className="w-full bg-slate-900/50 border border-slate-700 rounded-2xl px-6 py-4 text-center font-mono text-2xl tracking-widest focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-slate-700"
              value={code}
              onChange={e => setCode(e.target.value.toUpperCase())}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-500 uppercase tracking-widest ml-1">Session Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
              <input 
                required
                type="password"
                placeholder="Required"
                className="w-full bg-slate-900/50 border border-slate-700 rounded-2xl pl-12 pr-4 py-4 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
            </div>
          </div>

          {error && <p className="text-red-500 text-sm text-center font-medium">{error}</p>}

          <Button 
            type="submit" 
            className="w-full py-4 text-lg" 
            loading={loading}
          >
            Join Session <ArrowRight size={20} className="ml-2" />
          </Button>
        </form>

        <div className="mt-8 pt-8 border-t border-slate-800 text-center text-xs text-slate-500">
          <p>By entering this code, you agree to the platform's security policy and identity verification process.</p>
        </div>
      </div>
    </div>
  );
};

export default InterviewCodeEntry;
