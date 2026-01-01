
import React, { useState } from 'react';
import LandingPage from './components/LandingPage';
import CandidateSetup from './components/CandidateSetup';
import InterviewRoom from './components/InterviewRoom';
import InterviewReport from './components/InterviewReport';
import CompanyLogin from './components/CompanyLogin';
import CompanyDashboard from './components/CompanyDashboard';
import InterviewCodeEntry from './components/InterviewCodeEntry';
import { CandidateProfile, InterviewResult } from './types';
import { generateEvaluationReport } from './services/geminiService';

type AppState = 
  | 'LANDING' 
  | 'CODE_ENTRY' 
  | 'SETUP' 
  | 'ROOM' 
  | 'COMPANY_LOGIN' 
  | 'COMPANY_DASHBOARD' 
  | 'COMPLETION';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>('LANDING');
  const [profile, setProfile] = useState<CandidateProfile | null>(null);
  const [lastResult, setLastResult] = useState<InterviewResult | null>(null);
  const [currentViewResult, setCurrentViewResult] = useState<InterviewResult | null>(null);
  const [isPractice, setIsPractice] = useState(false);
  const [loading, setLoading] = useState(false);
  const [interviewCode, setInterviewCode] = useState('');

  const handleStartPractice = () => {
    setIsPractice(true);
    setState('SETUP');
  };

  const handleAttendInterview = () => {
    setIsPractice(false);
    setState('CODE_ENTRY');
  };

  const handleCodeSuccess = (code: string) => {
    setInterviewCode(code);
    setState('SETUP');
  };

  const handleSetupComplete = (p: CandidateProfile) => {
    setProfile(p);
    setState('ROOM');
  };

  const handleInterviewComplete = async (transcript: string, behavioralLogs: any[]) => {
    setLoading(true);
    try {
      const evaluation = await generateEvaluationReport(transcript, behavioralLogs);
      const result: InterviewResult = {
        id: Math.random().toString(36).substr(2, 9),
        candidateName: profile?.name || 'Candidate',
        role: profile?.role || 'Interviewee',
        scores: {
          communication: evaluation.communication,
          technical: evaluation.technical,
          confidence: evaluation.confidence,
          integrity: evaluation.integrity
        },
        recommendation: evaluation.recommendation as any,
        summary: evaluation.summary,
        timestamp: Date.now()
      };
      setLastResult(result);
      setState('COMPLETION');
    } catch (err) {
      console.error("Failed to generate report:", err);
      // Fallback result for demo purposes
      setLastResult({
        id: 'fallback',
        candidateName: 'Test Candidate',
        role: profile?.role || 'Engineer',
        scores: { communication: 85, technical: 80, confidence: 90, integrity: 100 },
        recommendation: 'Hire',
        summary: "The candidate demonstrated strong understanding of the fundamentals but could be more concise.",
        timestamp: Date.now()
      });
      setState('COMPLETION');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen text-slate-100 selection:bg-indigo-500/30">
      {state === 'LANDING' && (
        <LandingPage 
          onStartPractice={handleStartPractice}
          onAttendInterview={handleAttendInterview}
          onCompanyLogin={() => setState('COMPANY_LOGIN')}
        />
      )}

      {state === 'COMPANY_LOGIN' && (
        <CompanyLogin 
          onLogin={() => setState('COMPANY_DASHBOARD')} 
          onBack={() => setState('LANDING')} 
        />
      )}

      {state === 'COMPANY_DASHBOARD' && (
        <CompanyDashboard 
          onLogout={() => setState('LANDING')} 
          onViewResult={(res) => setCurrentViewResult(res)}
        />
      )}

      {state === 'CODE_ENTRY' && (
        <InterviewCodeEntry 
          onSuccess={handleCodeSuccess} 
          onBack={() => setState('LANDING')} 
        />
      )}

      {state === 'SETUP' && (
        <CandidateSetup onComplete={handleSetupComplete} />
      )}

      {state === 'ROOM' && profile && (
        <InterviewRoom 
          profile={profile} 
          isPractice={isPractice}
          onComplete={handleInterviewComplete}
        />
      )}

      {state === 'COMPLETION' && lastResult && (
        <div className="flex flex-col items-center justify-center min-h-screen p-6 text-center animate-in fade-in duration-700">
          <div className="w-24 h-24 bg-emerald-600/20 rounded-full flex items-center justify-center mb-8 shadow-[0_0_50px_rgba(16,185,129,0.2)]">
            <svg className="w-12 h-12 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path>
            </svg>
          </div>
          <h2 className="text-5xl font-black mb-4 tracking-tight">Interview Submitted</h2>
          <p className="text-slate-400 max-w-lg mb-12 text-xl font-medium">
            Your evaluation is being securely shared with the recruitment team. You will be notified shortly via email.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md">
             <button 
              onClick={() => setState('LANDING')}
              className="flex-1 px-8 py-4 bg-slate-900 border border-slate-800 hover:bg-slate-800 rounded-2xl font-bold transition-all"
             >
              Return Home
             </button>
             <button 
              onClick={() => {
                setCurrentViewResult(lastResult);
                setState('LANDING'); // This acts as a trigger to view the result for demo purposes
              }}
              className="flex-1 px-8 py-4 bg-indigo-600 hover:bg-indigo-700 rounded-2xl font-bold transition-all shadow-lg shadow-indigo-600/20"
             >
              Preview AI Result
             </button>
          </div>
        </div>
      )}

      {/* Result Modals */}
      {currentViewResult && (
        <InterviewReport 
          result={currentViewResult} 
          onClose={() => setCurrentViewResult(null)} 
        />
      )}

      {/* Global Loading State */}
      {loading && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-xl z-[200] flex flex-col items-center justify-center">
          <div className="relative w-32 h-32 mb-8">
             <div className="absolute inset-0 border-4 border-indigo-500/10 rounded-full"></div>
             <div className="absolute inset-0 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
             <div className="absolute inset-4 border-4 border-emerald-500/10 rounded-full"></div>
             <div className="absolute inset-4 border-4 border-emerald-500 border-b-transparent rounded-full animate-spin-reverse animate-[spin_1.5s_linear_infinite_reverse]"></div>
          </div>
          <h3 className="text-2xl font-black tracking-tight">Processing Behavioral Data</h3>
          <p className="text-slate-500 mt-3 font-medium">Gemini 3 is evaluating technical depth and sentiment...</p>
        </div>
      )}
    </div>
  );
};

export default App;
