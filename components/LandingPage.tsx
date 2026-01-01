
import React from 'react';
import Button from './Button';
import { Shield, Users, Rocket, BrainCircuit } from 'lucide-react';

interface LandingPageProps {
  onStartPractice: () => void;
  onAttendInterview: () => void;
  onCompanyLogin: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onStartPractice, onAttendInterview, onCompanyLogin }) => {
  return (
    <div className="min-h-screen flex flex-col">
      <nav className="p-6 flex justify-between items-center border-b border-slate-800">
        <div className="flex items-center gap-2">
          <BrainCircuit className="text-indigo-500 w-8 h-8" />
          <span className="text-xl font-bold tracking-tight">AI INTERVIEWER</span>
        </div>
        <Button variant="outline" size="sm" onClick={onCompanyLogin}>Company Login</Button>
      </nav>

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-20 text-center max-w-5xl mx-auto">
        <h1 className="text-5xl md:text-7xl font-extrabold mb-6 bg-gradient-to-r from-white via-indigo-200 to-indigo-500 bg-clip-text text-transparent leading-tight">
          Next-Gen AI Video Interviews
        </h1>
        <p className="text-slate-400 text-lg md:text-xl mb-12 max-w-2xl">
          Real-time audio & video interviewing powered by Gemini 3. Practice with AI experts or attend secure company screenings with built-in behavioral tracking.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
          <Button size="lg" className="w-full sm:w-64" onClick={onStartPractice}>
            Practice Interview
          </Button>
          <Button size="lg" variant="secondary" className="w-full sm:w-64" onClick={onAttendInterview}>
            Attend Interview (Code)
          </Button>
        </div>

        <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
          <FeatureCard 
            icon={<Rocket className="text-indigo-500" />}
            title="Real-time Voice & Vision"
            description="Talk to an AI avatar that hears, sees, and evaluates your responses instantly using the latest Live API."
          />
          <FeatureCard 
            icon={<Shield className="text-emerald-500" />}
            title="Anti-Cheating Shield"
            description="AI-driven monitoring for eye tracking, multiple faces, and tab switching to ensure interview integrity."
          />
          <FeatureCard 
            icon={<Users className="text-amber-500" />}
            title="Professional Reports"
            description="Companies receive structured scores on technical skills, confidence, and communication with deep insights."
          />
        </div>
      </main>

      <footer className="p-8 border-t border-slate-900 text-center text-slate-500 text-sm">
        © 2024 AI Interviewer Platform. Secure, Smart, and Efficient.
      </footer>
    </div>
  );
};

const FeatureCard = ({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) => (
  <div className="glass-effect p-6 rounded-2xl">
    <div className="mb-4">{icon}</div>
    <h3 className="text-lg font-semibold mb-2">{title}</h3>
    <p className="text-slate-400 text-sm leading-relaxed">{description}</p>
  </div>
);

export default LandingPage;
