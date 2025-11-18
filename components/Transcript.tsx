import React, { useEffect, useRef } from 'react';
import { TranscriptItem } from '../types';
import { Bot, User } from 'lucide-react';

interface TranscriptProps {
  items: TranscriptItem[];
}

const Transcript: React.FC<TranscriptProps> = ({ items }) => {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [items]);

  if (items.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-slate-500 p-8">
        <Bot className="w-12 h-12 mb-4 opacity-20" />
        <p className="text-sm text-center">Transcript will appear here once conversation starts.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-y-auto p-4 space-y-4">
      {items.map((item) => (
        <div 
          key={item.id} 
          className={`flex ${item.source === 'user' ? 'justify-end' : 'justify-start'}`}
        >
          <div className={`max-w-[85%] flex flex-col ${item.source === 'user' ? 'items-end' : 'items-start'}`}>
            <div className={`flex items-center gap-2 mb-1 text-xs font-medium uppercase tracking-wider ${item.source === 'user' ? 'text-indigo-400' : 'text-teal-400'}`}>
               {item.source === 'user' ? (
                   <>
                    <span>You</span>
                    <User className="w-3 h-3" />
                   </>
               ) : (
                   <>
                    <Bot className="w-3 h-3" />
                    <span>Gemini</span>
                   </>
               )}
            </div>
            <div className={`p-3 rounded-2xl text-sm leading-relaxed shadow-sm ${
                item.source === 'user' 
                  ? 'bg-slate-800 text-slate-200 rounded-tr-none border border-slate-700' 
                  : 'bg-slate-900/80 text-slate-300 rounded-tl-none border border-slate-800'
            }`}>
                {item.text}
            </div>
            <span className="text-[10px] text-slate-600 mt-1 px-1">
                {item.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </span>
          </div>
        </div>
      ))}
      <div ref={endRef} />
    </div>
  );
};

export default Transcript;
