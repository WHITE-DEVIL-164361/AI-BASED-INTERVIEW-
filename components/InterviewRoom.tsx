
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { createPcmBlob, decodeBase64, decodeAudioData } from '../services/geminiService';
import { INTERVIEWER_SYSTEM_INSTRUCTION } from '../constants';
import Button from './Button';
import { Mic, MicOff, Video, VideoOff, User, BrainCircuit, SkipForward, Timer, Volume2, RefreshCcw, WifiOff, AlertTriangle } from 'lucide-react';
import { CandidateProfile } from '../types';

interface InterviewRoomProps {
  profile: CandidateProfile;
  isPractice?: boolean;
  onComplete: (transcript: string, behavioralLogs: any[]) => void;
}

const SILENCE_TIMEOUT_SEC = 5;

const InterviewRoom: React.FC<InterviewRoomProps> = ({ profile, isPractice, onComplete }) => {
  const [isConnecting, setIsConnecting] = useState(true);
  const [isLive, setIsLive] = useState(false);
  const [sessionError, setSessionError] = useState<string | null>(null);
  const [isMicOn, setIsMicOn] = useState(true);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [aiTalking, setAiTalking] = useState(false);
  const [silenceCount, setSilenceCount] = useState(0);
  const [vadActive, setVadActive] = useState(false);
  const [isThinking, setIsThinking] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sessionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const outAudioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const transcriptRef = useRef<string>("");
  const behavioralLogsRef = useRef<any[]>([]);
  const frameIntervalRef = useRef<number | null>(null);
  const silenceIntervalRef = useRef<number | null>(null);

  const stopAiAudio = useCallback(() => {
    sourcesRef.current.forEach(s => {
      try { s.stop(); } catch(e) {}
    });
    sourcesRef.current.clear();
    nextStartTimeRef.current = 0;
    setAiTalking(false);
  }, []);

  const cleanup = useCallback(() => {
    if (sessionRef.current) try { sessionRef.current.close(); } catch(e) {}
    if (frameIntervalRef.current) clearInterval(frameIntervalRef.current);
    if (silenceIntervalRef.current) clearInterval(silenceIntervalRef.current);
    if (audioContextRef.current) audioContextRef.current.close();
    if (outAudioContextRef.current) outAudioContextRef.current.close();
    stopAiAudio();
  }, [stopAiAudio]);

  const nudgeAI = useCallback((command: string) => {
    if (sessionRef.current) {
      console.log(`[SYSTEM]: Sending Nudge - ${command}`);
      setIsThinking(true);
      try {
        sessionRef.current.send({
          parts: [{ text: `[SYSTEM_COMMAND: ${command}]` }]
        });
      } catch (err) {
        console.error("Failed to send nudge:", err);
        setSessionError("Session connection unstable. Please try reconnecting.");
      }
      setSilenceCount(0);
    }
  }, []);

  const handleSkip = () => {
    stopAiAudio();
    nudgeAI("User skipped. Immediately ask the next distinct interview question.");
  };

  const handleEndInterview = () => {
    cleanup();
    onComplete(transcriptRef.current, behavioralLogsRef.current);
  };

  const startInterview = async () => {
    setSessionError(null);
    setIsConnecting(true);
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
      if (videoRef.current) videoRef.current.srcObject = stream;

      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outAudioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      audioContextRef.current = audioCtx;
      outAudioContextRef.current = outAudioCtx;

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          systemInstruction: `${INTERVIEWER_SYSTEM_INSTRUCTION}\n\nCandidate Profile: ${JSON.stringify(profile)}`,
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } }
          },
          inputAudioTranscription: {},
          outputAudioTranscription: {}
        },
        callbacks: {
          onopen: () => {
            setIsConnecting(false);
            setIsLive(true);
            
            const source = audioCtx.createMediaStreamSource(stream);
            const scriptProcessor = audioCtx.createScriptProcessor(4096, 1, 1);
            
            scriptProcessor.onaudioprocess = (e) => {
              if (!isMicOn || !isLive) return;
              const inputData = e.inputBuffer.getChannelData(0);
              
              let sum = 0;
              for(let i=0; i<inputData.length; i++) sum += Math.abs(inputData[i]);
              const rms = sum / inputData.length;
              const isTalking = rms > 0.012; 
              setVadActive(isTalking);

              const pcmBlob = createPcmBlob(inputData);
              sessionPromise.then(session => {
                if (session) session.sendRealtimeInput({ media: pcmBlob });
              }).catch(() => {});
            };
            
            source.connect(scriptProcessor);
            scriptProcessor.connect(audioCtx.destination);

            frameIntervalRef.current = window.setInterval(() => {
              if (!videoRef.current || !canvasRef.current || !isLive) return;
              const ctx = canvasRef.current.getContext('2d');
              if (!ctx) return;
              canvasRef.current.width = 320;
              canvasRef.current.height = 240;
              ctx.drawImage(videoRef.current, 0, 0, 320, 240);
              const base64Data = canvasRef.current.toDataURL('image/jpeg', 0.5).split(',')[1];
              sessionPromise.then(session => {
                if (session) session.sendRealtimeInput({ media: { data: base64Data, mimeType: 'image/jpeg' } });
              }).catch(() => {});
            }, 2000);

            // Start Silence Monitor
            silenceIntervalRef.current = window.setInterval(() => {
              setSilenceCount(prev => {
                if (aiTalking || vadActive || isConnecting) return 0;
                const next = prev + 1;
                if (next >= SILENCE_TIMEOUT_SEC) {
                  nudgeAI("Move to next question due to silence.");
                  return 0;
                }
                return next;
              });
            }, 1000);
          },
          onmessage: async (msg: LiveServerMessage) => {
            const audioData = msg.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (audioData) {
              setAiTalking(true);
              setIsThinking(false);
              setSilenceCount(0);
              
              const audioBuffer = await decodeAudioData(decodeBase64(audioData), outAudioCtx, 24000, 1);
              const source = outAudioCtx.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(outAudioCtx.destination);
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outAudioCtx.currentTime);
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;
              sourcesRef.current.add(source);
              
              source.onended = () => {
                sourcesRef.current.delete(source);
                if (sourcesRef.current.size === 0) setAiTalking(false);
              };
            }

            if (msg.serverContent?.interrupted) {
              stopAiAudio();
            }

            if (msg.serverContent?.outputTranscription) transcriptRef.current += ` AI: ${msg.serverContent.outputTranscription.text}`;
            if (msg.serverContent?.inputTranscription) {
              transcriptRef.current += ` Candidate: ${msg.serverContent.inputTranscription.text}`;
              setSilenceCount(0);
            }
          },
          onerror: (err) => {
            console.error("Gemini Session Error:", err);
            setSessionError("Neural link interrupted. Please check your internet and click Retry.");
            setIsLive(false);
          },
          onclose: () => {
            console.log("Gemini Session Closed");
            setIsLive(false);
          }
        }
      });

      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error(err);
      setSessionError("Failed to access camera/microphone or initialize AI.");
      setIsConnecting(false);
    }
  };

  useEffect(() => {
    startInterview();
    return cleanup;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex flex-col h-screen bg-slate-950 overflow-hidden font-sans">
      {/* Header */}
      <div className="p-4 border-b border-white/5 flex justify-between items-center bg-slate-900/40 backdrop-blur-md z-20">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full">
            <div className={`w-2 h-2 rounded-full ${isLive ? 'bg-indigo-500 animate-pulse' : 'bg-red-500'}`}></div>
            <span className="text-[10px] font-black uppercase tracking-tighter text-indigo-400">
              {isLive ? 'Live Stream Active' : 'Connecting...'}
            </span>
          </div>
          <h1 className="text-sm font-bold text-slate-300 truncate max-w-[200px]">{profile.role}</h1>
        </div>

        <div className="flex items-center gap-3">
          <div className={`flex items-center gap-2 px-4 py-2 rounded-xl border transition-all ${silenceCount > 3 ? 'bg-amber-500/10 border-amber-500/40 text-amber-500' : 'bg-slate-800 border-slate-700 text-slate-400'}`}>
            <Timer size={16} className={silenceCount > 3 ? 'animate-bounce' : ''} />
            <span className="text-sm font-mono font-bold tracking-tighter">{SILENCE_TIMEOUT_SEC - silenceCount}s</span>
          </div>
          <Button variant="outline" size="sm" onClick={handleSkip} disabled={!isLive} className="border-indigo-500/30 text-indigo-400 hover:bg-indigo-500/10 active:scale-95">
            <SkipForward size={16} className="mr-2" /> Next Question
          </Button>
          <Button variant="danger" size="sm" onClick={handleEndInterview}>Complete</Button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 p-6 h-full overflow-hidden relative">
        
        {/* Error Overlay (Prevents Black Screen) */}
        {sessionError && (
          <div className="absolute inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex flex-col items-center justify-center p-8 text-center">
            <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mb-6">
              <WifiOff className="text-red-500 w-10 h-10" />
            </div>
            <h2 className="text-3xl font-black tracking-tight text-white mb-3">Connection Interrupted</h2>
            <p className="text-slate-400 max-w-sm mb-8">{sessionError}</p>
            <Button onClick={() => { cleanup(); startInterview(); }}>
              <RefreshCcw size={18} className="mr-2" /> Retry Connection
            </Button>
          </div>
        )}

        {/* AI Portal */}
        <div className="relative glass-effect rounded-[3rem] flex flex-col items-center justify-center border-2 border-white/5 overflow-hidden group">
          <div className={`absolute inset-0 bg-indigo-500/5 transition-opacity duration-1000 ${aiTalking ? 'opacity-100' : 'opacity-0'}`}></div>
          
          <div className={`relative w-72 h-72 rounded-full flex items-center justify-center transition-all duration-1000 ${aiTalking ? 'scale-110 shadow-[0_0_100px_rgba(79,70,229,0.3)]' : 'scale-100'}`}>
             <div className={`absolute inset-0 border-2 border-indigo-500/20 rounded-full ${aiTalking ? 'animate-[spin_4s_linear_infinite]' : ''}`}></div>
             <div className={`absolute inset-6 border border-indigo-400/10 rounded-full ${aiTalking ? 'animate-[spin_6s_linear_infinite_reverse]' : ''}`}></div>
             
             <div className={`w-48 h-48 rounded-full flex items-center justify-center transition-all duration-500 ${aiTalking ? 'bg-indigo-600' : 'bg-slate-800'}`}>
                {isThinking ? (
                  <RefreshCcw className="w-20 h-20 text-indigo-400 animate-spin" />
                ) : (
                  <BrainCircuit className={`w-20 h-20 transition-all ${aiTalking ? 'text-white scale-110' : 'text-slate-600'}`} />
                )}
             </div>
          </div>

          <div className="mt-12 text-center z-10 px-12">
            <div className="flex items-center justify-center gap-2 mb-2">
              {aiTalking && <Volume2 size={20} className="text-indigo-400 animate-pulse" />}
              <h2 className="text-2xl font-black tracking-tight text-white">AI Assistant</h2>
            </div>
            <p className="text-slate-400 font-medium leading-relaxed h-12">
              {aiTalking ? 'Interviewer is speaking...' : (isThinking ? 'Analyzing response...' : (vadActive ? 'Listening to you...' : 'Ready for your answer'))}
            </p>
          </div>
          
          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex gap-1">
             {[1,2,3,4,5,6,7].map(i => (
               <div key={i} className={`w-1 h-6 rounded-full transition-all duration-300 ${vadActive ? 'bg-indigo-500' : 'bg-slate-800'}`} style={{ height: vadActive ? `${Math.random()*24 + 4}px` : '4px' }}></div>
             ))}
          </div>
        </div>

        {/* Candidate Portal */}
        <div className="relative rounded-[3rem] overflow-hidden bg-slate-900 border-2 border-white/5 group shadow-2xl">
          <video 
            ref={videoRef} 
            autoPlay 
            muted 
            playsInline
            className={`w-full h-full object-cover transition-opacity duration-700 ${isVideoOn ? 'opacity-100' : 'opacity-20'}`} 
          />
          {!isVideoOn && (
            <div className="absolute inset-0 flex items-center justify-center">
              <User className="w-32 h-32 text-slate-800" />
            </div>
          )}

          <div className="absolute top-10 right-10">
            <div className={`flex items-center gap-2 px-4 py-2 rounded-2xl backdrop-blur-xl border transition-all ${vadActive ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400' : 'bg-black/50 border-white/10 text-slate-500'}`}>
               <Mic size={14} className={vadActive ? 'animate-pulse' : ''} />
               <span className="text-xs font-black uppercase tracking-widest">{vadActive ? 'Voice Active' : 'Mic Waiting'}</span>
            </div>
          </div>

          <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex gap-6">
             <ControlBtn active={isMicOn} onClick={() => setIsMicOn(!isMicOn)} icon={isMicOn ? <Mic /> : <MicOff />} />
             <ControlBtn active={isVideoOn} onClick={() => setIsVideoOn(!isVideoOn)} icon={isVideoOn ? <Video /> : <VideoOff />} />
          </div>
        </div>
      </div>

      <canvas ref={canvasRef} className="hidden" />
      
      {isConnecting && !sessionError && (
        <div className="fixed inset-0 bg-slate-950 z-[200] flex flex-col items-center justify-center p-8">
          <div className="relative w-28 h-28 mb-12">
            <div className="absolute inset-0 border-4 border-indigo-500/10 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
            <BrainCircuit className="absolute inset-0 m-auto w-12 h-12 text-indigo-500" />
          </div>
          <h2 className="text-4xl font-black tracking-tighter mb-4 text-center">Calibrating AI Core</h2>
          <p className="text-slate-500 text-xl max-w-sm text-center font-medium leading-relaxed">
            Initializing 15-question evaluation protocol...
          </p>
        </div>
      )}
    </div>
  );
};

const ControlBtn = ({ active, onClick, icon }: { active: boolean, onClick: () => void, icon: React.ReactNode }) => (
  <button 
    onClick={onClick}
    className={`p-6 rounded-[2rem] backdrop-blur-3xl border-2 transition-all transform hover:scale-110 active:scale-90 ${active ? 'bg-white/5 border-white/10 text-white hover:bg-white/10' : 'bg-red-500/90 border-red-400 text-white shadow-lg shadow-red-500/20'}`}
  >
    {React.isValidElement(icon) ? React.cloneElement(icon as React.ReactElement<any>, { size: 28 }) : icon}
  </button>
);

export default InterviewRoom;
