import React, { useState } from 'react';
import { useLiveApi } from './hooks/useLiveApi';
import { ConnectionState, LiveConfig } from './types';
import SetupForm from './components/SetupForm';
import Visualizer from './components/Visualizer';
import Transcript from './components/Transcript';
import { PhoneOff, Volume2, Menu, X } from 'lucide-react';

const App: React.FC = () => {
  const { 
    connectionState, 
    error, 
    connect, 
    disconnect, 
    transcripts,
    volume 
  } = useLiveApi();

  const [isTranscriptOpen, setIsTranscriptOpen] = useState(true);

  const handleStart = (config: LiveConfig) => {
    connect(config);
  };

  const handleStop = () => {
    disconnect();
  };

  // Render connection flow
  if (connectionState === ConnectionState.DISCONNECTED || connectionState === ConnectionState.ERROR) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
         {/* Background decorations */}
         <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
             <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] bg-indigo-900/20 rounded-full blur-[100px]"></div>
             <div className="absolute top-[40%] -right-[10%] w-[40%] h-[40%] bg-purple-900/20 rounded-full blur-[100px]"></div>
         </div>

        <div className="relative z-10 w-full max-w-md">
           {error && (
             <div className="mb-6 p-4 bg-red-900/30 border border-red-800 rounded-lg text-red-200 text-sm flex items-center">
               <div className="w-2 h-2 bg-red-500 rounded-full mr-3 animate-pulse"></div>
               {error}
             </div>
           )}
           <SetupForm onStart={handleStart} disabled={false} />
        </div>
      </div>
    );
  }

  // Render Live Session
  return (
    <div className="h-screen w-full bg-slate-950 text-white flex overflow-hidden relative">
      
      {/* Left Side: Visualizer & Controls */}
      <div className={`flex-1 flex flex-col relative transition-all duration-300 ease-in-out ${isTranscriptOpen ? 'mr-80 lg:mr-96 hidden md:flex' : 'mr-0'}`}>
        
        {/* Header */}
        <div className="h-16 border-b border-slate-800/50 flex items-center justify-between px-6 backdrop-blur-sm bg-slate-950/50 z-20 absolute top-0 w-full">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-green-900/30 border border-green-800/50">
               <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                </span>
               <span className="text-xs font-medium text-green-400 tracking-wide">LIVE API</span>
            </div>
            <span className="text-slate-400 text-sm font-medium">Gemini 2.5 Native Audio</span>
          </div>
          
          <button 
            onClick={() => setIsTranscriptOpen(!isTranscriptOpen)}
            className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 transition-colors md:hidden"
          >
             {isTranscriptOpen ? <X className="w-5 h-5"/> : <Menu className="w-5 h-5"/>}
          </button>
        </div>

        {/* Main Stage */}
        <div className="flex-1 flex flex-col items-center justify-center p-8 relative">
            <div className="relative z-10 w-full max-w-2xl">
                <Visualizer volume={volume} isActive={connectionState === ConnectionState.CONNECTED} />
                <div className="mt-8 text-center space-y-2">
                     <h2 className="text-2xl font-light text-slate-200">Listening...</h2>
                     <p className="text-slate-500 text-sm">Speak naturally to the AI.</p>
                </div>
            </div>
            
            {/* Background Glow */}
            <div className="absolute inset-0 flex items-center justify-center z-0 pointer-events-none">
                 <div className={`w-[500px] h-[500px] bg-gradient-to-r from-indigo-600/10 to-purple-600/10 rounded-full blur-[100px] transition-opacity duration-1000 ${connectionState === ConnectionState.CONNECTED ? 'opacity-100' : 'opacity-0'}`}></div>
            </div>
        </div>

        {/* Bottom Control Bar */}
        <div className="h-24 border-t border-slate-800/50 bg-slate-950/50 backdrop-blur-md flex items-center justify-center gap-6 z-20">
           <div className="flex items-center gap-4">
              <div className="flex flex-col items-center gap-1">
                  <button 
                    className="w-14 h-14 rounded-full flex items-center justify-center bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white border border-red-500/20 transition-all duration-200 shadow-[0_0_20px_rgba(239,68,68,0.2)] hover:shadow-[0_0_30px_rgba(239,68,68,0.4)] group"
                    onClick={handleStop}
                  >
                    <PhoneOff className="w-6 h-6 fill-current group-hover:scale-110 transition-transform" />
                  </button>
                  <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">End Session</span>
              </div>
           </div>
        </div>

        {/* Mobile Toggle for Transcript */}
        {!isTranscriptOpen && (
            <button 
              onClick={() => setIsTranscriptOpen(true)}
              className="absolute top-4 right-4 z-30 p-2 bg-slate-800 rounded-lg text-slate-300 shadow-lg border border-slate-700 hidden md:block hover:bg-slate-700"
            >
               <Menu className="w-5 h-5" />
            </button>
        )}
      </div>

      {/* Right Drawer: Transcript */}
      <div className={`absolute inset-y-0 right-0 w-full md:w-80 lg:w-96 bg-slate-950 border-l border-slate-800 shadow-2xl transform transition-transform duration-300 z-40 flex flex-col ${isTranscriptOpen ? 'translate-x-0' : 'translate-x-full'}`}>
         <div className="h-16 border-b border-slate-800 flex items-center justify-between px-5 bg-slate-900/50">
            <div className="flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-indigo-400" />
                <h3 className="font-semibold text-slate-200">Live Transcript</h3>
            </div>
            <button 
              onClick={() => setIsTranscriptOpen(false)}
              className="p-1.5 hover:bg-slate-800 rounded-md text-slate-400 transition-colors"
            >
                <X className="w-4 h-4" />
            </button>
         </div>
         <div className="flex-1 overflow-hidden bg-slate-950/30">
            <Transcript items={transcripts} />
         </div>
         <div className="p-3 bg-slate-900/50 border-t border-slate-800">
             <p className="text-[10px] text-center text-slate-600">
                 Transcripts may not be 100% accurate.
                 <br />
                 PII protection enabled.
             </p>
         </div>
      </div>

    </div>
  );
};

export default App;
