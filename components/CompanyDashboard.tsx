
import React, { useState } from 'react';
import Button from './Button';
import { LayoutDashboard, PlusCircle, Users, BarChart3, LogOut, Key, Briefcase, ChevronRight, Search } from 'lucide-react';
import { InterviewType, InterviewResult } from '../types';

interface CompanyDashboardProps {
  onLogout: () => void;
  onViewResult: (result: InterviewResult) => void;
}

const CompanyDashboard: React.FC<CompanyDashboardProps> = ({ onLogout, onViewResult }) => {
  const [interviews, setInterviews] = useState([
    { id: '1', role: 'Sr. Backend Engineer', type: InterviewType.TECHNICAL, code: 'TECH-402', candidates: 12, status: 'Active' },
    { id: '2', role: 'Product Manager', type: InterviewType.EXPERIENCED, code: 'PM-911', candidates: 5, status: 'Active' },
  ]);

  // Mock results for demo
  const mockResults: InterviewResult[] = [
    {
      id: 'res-1',
      candidateName: 'Sarah Jenkins',
      role: 'Sr. Backend Engineer',
      scores: { communication: 92, technical: 88, confidence: 95, integrity: 100 },
      recommendation: 'Strong Hire',
      summary: 'Exceptional technical depth in distributed systems and very clear articulation of complex concepts.',
      timestamp: Date.now() - 3600000
    },
    {
      id: 'res-2',
      candidateName: 'Michael Chen',
      role: 'Sr. Backend Engineer',
      scores: { communication: 75, technical: 94, confidence: 70, integrity: 98 },
      recommendation: 'Hire',
      summary: 'Strong coder but needs improvement in high-level architectural communication.',
      timestamp: Date.now() - 86400000
    }
  ];

  return (
    <div className="flex h-screen bg-slate-950">
      {/* Sidebar */}
      <aside className="w-64 border-r border-slate-800 flex flex-col p-6 glass-effect">
        <div className="flex items-center gap-2 mb-10">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center font-bold">A</div>
          <span className="font-bold text-lg">INTERVIEWER</span>
        </div>

        <nav className="flex-1 space-y-2">
          <SidebarItem icon={<LayoutDashboard size={18} />} label="Dashboard" active />
          <SidebarItem icon={<PlusCircle size={18} />} label="Create Interview" />
          <SidebarItem icon={<Users size={18} />} label="Candidates" />
          <SidebarItem icon={<BarChart3 size={18} />} label="Analytics" />
        </nav>

        <button 
          onClick={onLogout}
          className="flex items-center gap-3 text-slate-500 hover:text-red-400 transition-colors p-2 text-sm mt-auto"
        >
          <LogOut size={18} />
          Sign Out
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-8">
        <header className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-3xl font-bold">Company Dashboard</h1>
            <p className="text-slate-500">Welcome back, Talent Acquisition Team</p>
          </div>
          <Button>
            <PlusCircle size={18} className="mr-2" />
            New Interview
          </Button>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Active Interviews */}
          <div className="lg:col-span-2 space-y-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Key size={20} className="text-indigo-500" />
              Active Interview Codes
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {interviews.map(interview => (
                <div key={interview.id} className="glass-effect p-6 rounded-2xl border border-white/5 hover:border-indigo-500/50 transition-all group">
                  <div className="flex justify-between items-start mb-4">
                    <span className="text-xs font-bold text-indigo-400 bg-indigo-500/10 px-2 py-1 rounded">{interview.type}</span>
                    <span className="flex items-center gap-1 text-xs text-emerald-500">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                      {interview.status}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold mb-1">{interview.role}</h3>
                  <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-800">
                    <div>
                      <p className="text-[10px] text-slate-500 uppercase tracking-widest">Entry Code</p>
                      <p className="font-mono text-xl font-black text-white">{interview.code}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] text-slate-500 uppercase tracking-widest">Candidates</p>
                      <p className="font-bold">{interview.candidates}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <h2 className="text-xl font-bold pt-6 flex items-center gap-2">
              <Search size={20} className="text-amber-500" />
              Recent Candidate Results
            </h2>
            <div className="space-y-4">
              {mockResults.map(res => (
                <div 
                  key={res.id}
                  onClick={() => onViewResult(res)}
                  className="glass-effect p-5 rounded-2xl flex items-center justify-between border border-white/5 hover:bg-white/5 cursor-pointer transition-all"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-slate-800 rounded-full flex items-center justify-center font-bold text-indigo-400">
                      {res.candidateName.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-bold">{res.candidateName}</h4>
                      <p className="text-xs text-slate-500">{res.role} • {new Date(res.timestamp).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-8">
                    <div className="hidden md:block">
                      <p className="text-[10px] text-slate-500 uppercase mb-1">Score</p>
                      <div className="w-24 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-indigo-500" style={{ width: `${(res.scores.technical + res.scores.communication)/2}%` }}></div>
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                      res.recommendation === 'Strong Hire' ? 'text-emerald-500 bg-emerald-500/10' : 'text-indigo-400 bg-indigo-400/10'
                    }`}>
                      {res.recommendation}
                    </span>
                    <ChevronRight size={18} className="text-slate-600" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Stats Sidebar */}
          <div className="space-y-6">
            <div className="glass-effect p-6 rounded-3xl border border-white/5">
              <h3 className="font-bold mb-4">Interview Health</h3>
              <div className="space-y-4">
                <StatBar label="Completion Rate" value="94%" color="bg-indigo-500" />
                <StatBar label="Avg. Confidence" value="78%" color="bg-emerald-500" />
                <StatBar label="Cheating Flags" value="0.2%" color="bg-red-500" />
              </div>
            </div>
            
            <div className="bg-indigo-600 p-6 rounded-3xl text-white">
              <h3 className="font-bold mb-2">Upgrade to Pro</h3>
              <p className="text-indigo-100 text-sm mb-4">Unlock advanced face-tracking analytics and custom coding environments.</p>
              <Button variant="secondary" size="sm" className="w-full bg-white text-indigo-600 hover:bg-indigo-50">Learn More</Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

const SidebarItem = ({ icon, label, active = false }: { icon: React.ReactNode, label: string, active?: boolean }) => (
  <button className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${active ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'}`}>
    {icon}
    <span className="font-medium">{label}</span>
  </button>
);

const StatBar = ({ label, value, color }: { label: string, value: string, color: string }) => (
  <div>
    <div className="flex justify-between text-xs mb-1">
      <span className="text-slate-500">{label}</span>
      <span className="font-bold">{value}</span>
    </div>
    <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
      <div className={`h-full ${color}`} style={{ width: value }}></div>
    </div>
  </div>
);

export default CompanyDashboard;
