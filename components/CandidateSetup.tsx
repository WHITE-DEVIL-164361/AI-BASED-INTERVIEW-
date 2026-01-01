
import React, { useState } from 'react';
import { InterviewType, CandidateProfile } from '../types';
import Button from './Button';
import { ChevronRight, BrainCircuit, UserCheck, Briefcase } from 'lucide-react';

interface CandidateSetupProps {
  onComplete: (profile: CandidateProfile) => void;
}

const CandidateSetup: React.FC<CandidateSetupProps> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [profile, setProfile] = useState<Partial<CandidateProfile>>({
    details: {}
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onComplete(profile as CandidateProfile);
  };

  const nextStep = () => setStep(s => s + 1);

  return (
    <div className="max-w-2xl mx-auto py-12 px-4">
      <div className="text-center mb-10">
        <h2 className="text-3xl font-bold mb-2">Initialize Your Session</h2>
        <p className="text-slate-400">Tell us about the role you are preparing for.</p>
      </div>

      <div className="flex justify-between mb-12 relative">
        <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-slate-800 -translate-y-1/2 z-0"></div>
        {[1, 2, 3].map(s => (
          <div key={s} className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center font-bold border-2 ${step >= s ? 'bg-indigo-600 border-indigo-500' : 'bg-slate-900 border-slate-700 text-slate-500'}`}>
            {s}
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-8 glass-effect p-8 rounded-3xl">
        {step === 1 && (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Target Job Role</label>
              <input 
                required
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="e.g. Senior Software Engineer"
                value={profile.role || ''}
                onChange={e => setProfile({...profile, role: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Interview Category</label>
              <div className="grid grid-cols-2 gap-4">
                {Object.values(InterviewType).map(type => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setProfile({...profile, type})}
                    className={`p-4 rounded-xl border text-left transition-all ${profile.type === type ? 'bg-indigo-600/20 border-indigo-500 text-indigo-400' : 'bg-slate-900 border-slate-700 hover:border-slate-500'}`}
                  >
                    <div className="font-semibold">{type}</div>
                  </button>
                ))}
              </div>
            </div>
            <Button className="w-full" type="button" onClick={nextStep} disabled={!profile.role || !profile.type}>
              Continue <ChevronRight size={18} className="ml-2" />
            </Button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
            <h3 className="text-xl font-bold mb-4">Specific Details</h3>
            {profile.type === InterviewType.TECHNICAL && (
              <>
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-2">Primary Tech Stack</label>
                  <input 
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none"
                    placeholder="React, Node.js, AWS"
                    onChange={e => setProfile({...profile, details: {...profile.details, techStack: e.target.value}})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-2">Years of Experience</label>
                  <input 
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none"
                    placeholder="5+"
                    onChange={e => setProfile({...profile, details: {...profile.details, experience: e.target.value}})}
                  />
                </div>
              </>
            )}
            {profile.type === InterviewType.UPSC && (
              <>
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-2">Optional Subject</label>
                  <input 
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none"
                    placeholder="Anthropology"
                    onChange={e => setProfile({...profile, details: {...profile.details, optionalSubject: e.target.value}})}
                  />
                </div>
              </>
            )}
            <Button className="w-full" type="button" onClick={nextStep}>
              Final Review <ChevronRight size={18} className="ml-2" />
            </Button>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
            <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800">
              <div className="flex items-center gap-4 mb-4">
                <Briefcase className="text-indigo-400" />
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-widest">Job Role</p>
                  <p className="font-bold">{profile.role}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <BrainCircuit className="text-emerald-400" />
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-widest">Difficulty</p>
                  <p className="font-bold">{profile.type}</p>
                </div>
              </div>
            </div>
            <p className="text-sm text-slate-400 text-center italic">
              "By starting, you consent to being recorded and evaluated by our AI systems."
            </p>
            <Button className="w-full" type="submit">
              Launch Interview Environment <RocketIcon className="ml-2" />
            </Button>
          </div>
        )}
      </form>
    </div>
  );
};

const RocketIcon = ({ className }: { className?: string }) => (
  <svg className={className} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-5c1.62-2.2 5-3 5-3"/><path d="M12 15v5s3.03-.55 5-2c2.2-1.62 3-5 3-5"/></svg>
);

export default CandidateSetup;
