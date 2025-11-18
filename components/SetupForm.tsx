import React, { useState } from 'react';
import { LiveConfig } from '../types';
import { ShieldCheck, Mic, Info } from 'lucide-react';

interface SetupFormProps {
  onStart: (config: LiveConfig) => void;
  disabled: boolean;
}

const SetupForm: React.FC<SetupFormProps> = ({ onStart, disabled }) => {
  const [systemInstruction, setSystemInstruction] = useState(
    "You are a helpful AI assistant. Answer questions concisely and professionally."
  );
  const [removePII, setRemovePII] = useState(true);
  const [voiceName, setVoiceName] = useState("Kore");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onStart({ systemInstruction, removePII, voiceName });
  };

  return (
    <div className="w-full max-w-md mx-auto bg-slate-900 p-8 rounded-2xl border border-slate-800 shadow-2xl">
      <div className="flex items-center justify-center mb-6">
        <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg shadow-indigo-500/30">
          <Mic className="text-white w-8 h-8" />
        </div>
      </div>
      
      <h2 className="text-2xl font-bold text-center text-white mb-2">Start Live Session</h2>
      <p className="text-slate-400 text-center mb-8 text-sm">
        Configure your secure voice assistant below.
      </p>

      <form onSubmit={handleSubmit} className="space-y-6">
        
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">
            System Instruction / Command
          </label>
          <textarea
            value={systemInstruction}
            onChange={(e) => setSystemInstruction(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-slate-200 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all h-24 resize-none"
            placeholder="e.g. You are a medical receptionist..."
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
           <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
               Voice
            </label>
            <select 
                value={voiceName}
                onChange={(e) => setVoiceName(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-slate-200 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            >
                <option value="Kore">Kore</option>
                <option value="Puck">Puck</option>
                <option value="Fenrir">Fenrir</option>
                <option value="Charon">Charon</option>
                <option value="Zephyr">Zephyr</option>
            </select>
           </div>
           
           <div className="flex flex-col justify-end">
             <div 
                className={`flex items-center p-3 rounded-lg border cursor-pointer transition-colors ${removePII ? 'bg-emerald-950/30 border-emerald-800' : 'bg-slate-800 border-slate-700'}`}
                onClick={() => setRemovePII(!removePII)}
             >
               <div className={`w-5 h-5 rounded flex items-center justify-center mr-3 border ${removePII ? 'bg-emerald-500 border-emerald-500' : 'border-slate-500'}`}>
                 {removePII && <ShieldCheck className="w-3 h-3 text-white" />}
               </div>
               <span className="text-sm text-slate-300 select-none">Remove PII Data</span>
             </div>
           </div>
        </div>
        
        {removePII && (
            <div className="flex items-start bg-blue-950/30 p-3 rounded-lg border border-blue-900/50">
                <Info className="w-4 h-4 text-blue-400 mt-0.5 mr-2 shrink-0" />
                <p className="text-xs text-blue-300 leading-relaxed">
                    PII Protection Active: The model will be instructed to redact personally identifiable information (IDs, phones, addresses) from its output.
                </p>
            </div>
        )}

        <button
          type="submit"
          disabled={disabled}
          className={`w-full py-3.5 px-4 rounded-xl font-semibold text-white shadow-lg transition-all transform active:scale-[0.98] ${
            disabled 
              ? 'bg-slate-700 cursor-not-allowed text-slate-400' 
              : 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-indigo-500/25'
          }`}
        >
          {disabled ? 'Initializing...' : 'Connect & Start'}
        </button>
      </form>
    </div>
  );
};

export default SetupForm;
