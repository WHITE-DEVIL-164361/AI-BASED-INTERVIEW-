
import React from 'react';
import { InterviewResult } from '../types';
import Button from './Button';
import { CheckCircle2, XCircle, TrendingUp, ShieldCheck, Download, ExternalLink } from 'lucide-react';
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar } from 'recharts';

interface InterviewReportProps {
  result: InterviewResult;
  onClose: () => void;
}

const InterviewReport: React.FC<InterviewReportProps> = ({ result, onClose }) => {
  const chartData = [
    { subject: 'Communication', A: result.scores.communication, fullMark: 100 },
    { subject: 'Technical', A: result.scores.technical, fullMark: 100 },
    { subject: 'Confidence', A: result.scores.confidence, fullMark: 100 },
    { subject: 'Integrity', A: result.scores.integrity, fullMark: 100 },
  ];

  const getRecColor = () => {
    switch(result.recommendation) {
      case 'Strong Hire': return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/50';
      case 'Hire': return 'text-indigo-500 bg-indigo-500/10 border-indigo-500/50';
      case 'Neutral': return 'text-amber-500 bg-amber-500/10 border-amber-500/50';
      default: return 'text-red-500 bg-red-500/10 border-red-500/50';
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/95 backdrop-blur-md z-[100] overflow-y-auto p-4 md:p-10">
      <div className="max-w-4xl mx-auto space-y-8 animate-in zoom-in-95 duration-300">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold">{result.candidateName}</h1>
            <p className="text-slate-400">Interview Evaluation Report — {result.role}</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" size="sm" onClick={() => window.print()}><Download size={16} className="mr-2"/> Export PDF</Button>
            <Button variant="secondary" size="sm" onClick={onClose}>Close Report</Button>
          </div>
        </div>

        {/* Status Banner */}
        <div className={`p-6 rounded-2xl border flex items-center justify-between ${getRecColor()}`}>
          <div className="flex items-center gap-4">
            <div className="p-3 bg-white/10 rounded-xl">
              <TrendingUp size={32} />
            </div>
            <div>
              <p className="text-sm font-medium uppercase tracking-widest opacity-80">System Recommendation</p>
              <h2 className="text-3xl font-black">{result.recommendation}</h2>
            </div>
          </div>
          <div className="hidden md:block">
            <ShieldCheck size={48} className="opacity-20" />
          </div>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="glass-effect p-8 rounded-3xl h-[400px]">
            <h3 className="text-xl font-bold mb-6">Skill Metrics</h3>
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <Radar
                  name="Candidate"
                  dataKey="A"
                  stroke="#6366f1"
                  fill="#6366f1"
                  fillOpacity={0.6}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-6">
            <div className="glass-effect p-8 rounded-3xl">
              <h3 className="text-xl font-bold mb-4">Summary Insights</h3>
              <p className="text-slate-300 leading-relaxed italic">
                "{result.summary}"
              </p>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <StatCard label="Integrity Score" value={`${result.scores.integrity}%`} icon={<ShieldCheck className="text-indigo-400" />} />
              <StatCard label="Technical Depth" value={`${result.scores.technical}%`} icon={<BrainCircuit className="text-amber-400" />} />
            </div>
          </div>
        </div>

        {/* Video & Transcript */}
        <div className="glass-effect p-8 rounded-3xl">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold">Session Evidence</h3>
            <Button variant="outline" size="sm"><ExternalLink size={16} className="mr-2"/> View Full Recording</Button>
          </div>
          <div className="aspect-video bg-slate-900 rounded-2xl flex items-center justify-center border border-slate-800">
            <div className="text-center">
              <div className="w-16 h-16 bg-indigo-600/20 rounded-full flex items-center justify-center mx-auto mb-4">
                 <Video className="text-indigo-500" />
              </div>
              <p className="text-slate-500">Video Storage Integrated with Cloud Platform</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ label, value, icon }: { label: string, value: string, icon: React.ReactNode }) => (
  <div className="glass-effect p-6 rounded-2xl border border-white/5">
    <div className="flex items-center gap-3 mb-2">
      {icon}
      <span className="text-xs text-slate-500 uppercase font-bold">{label}</span>
    </div>
    <div className="text-2xl font-black">{value}</div>
  </div>
);

const BrainCircuit = ({ className }: { className?: string }) => (
  <svg className={className} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 4.5a2.5 2.5 0 0 0-4.96-.46 2.5 2.5 0 0 0-1.98 3 2.5 2.5 0 0 0 .98 4.96 2.5 2.5 0 0 0 0 5 2.5 2.5 0 0 0-2 4.04 2.5 2.5 0 0 0 4.96-.46 2.5 2.5 0 0 0 1.98-3 2.5 2.5 0 0 0-.98-4.96 2.5 2.5 0 0 0 0-5 2.5 2.5 0 0 0 2-4.04"/><path d="M12 4.5V12l3-3"/><path d="M12 12 9 9"/></svg>
);

const Video = ({ className }: { className?: string }) => (
  <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m22 8-6 4 6 4V8Z"/><rect width="14" height="12" x="2" y="6" rx="2" ry="2"/></svg>
);

export default InterviewReport;
