import React, { useState, useEffect, useRef } from 'react';
import { Terminal, Shield, Play, FastForward, ChevronDown, ChevronUp, BellRing } from 'lucide-react';

export default function BackgroundScheduler({ 
  schedulerLogs, 
  timeSpeed, 
  onChangeSpeed, 
  onForceTick,
  onForcePresenceCheck,
  onForceAwayTimeout
}) {
  const [isCollapsed, setIsCollapsed] = useState(true);
  const consoleRef = useRef(null);

  // Auto-scroll logs to bottom
  useEffect(() => {
    if (consoleRef.current) {
      consoleRef.current.scrollTop = consoleRef.current.scrollHeight;
    }
  }, [schedulerLogs]);

  return (
    <div className={`scheduler-footer ${isCollapsed ? 'collapsed' : ''}`}>
      
      {/* Header / Click Bar to Toggle */}
      <div 
        className="px-6 py-2.5 flex justify-between items-center cursor-pointer select-none bg-amber-955/90 text-[#EADBC8] border-b border-[#D4AF37]/20"
        onClick={() => setIsCollapsed(!isCollapsed)}
      >
        <div className="flex items-center gap-2">
          <Terminal size={16} className="text-[#D4AF37]" />
          <span className="font-mono text-xs font-bold uppercase tracking-wider">
            Background Scheduler Console & Demo Controls
          </span>
          <span className="text-[9px] bg-[#1F4D3A] text-emerald-300 px-2 py-0.5 rounded-full font-semibold border border-emerald-950 font-mono">
            Active: Runs every {timeSpeed === 'normal' ? '5s' : '2s'}
          </span>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-[10px] text-amber-100/60 font-serif italic">
            {isCollapsed ? 'Click to expand dev controls' : 'Click to hide dev controls'}
          </span>
          {isCollapsed ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </div>
      </div>

      {/* Main Console Content */}
      <div className="p-4 bg-[#120a09] grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-amber-950">
        
        {/* Left Side: Logger Console */}
        <div className="md:col-span-2 flex flex-col gap-2">
          <div className="flex justify-between items-center text-[10px] uppercase font-bold text-amber-100/60">
            <span>⚙️ Scheduler Cron Output (Tick simulation)</span>
            <span>Speed: {timeSpeed === 'normal' ? 'Normal (1m = 5s)' : 'Fast (1m = 2s)'}</span>
          </div>

          <div 
            ref={consoleRef}
            className="scheduler-console flex flex-col font-mono text-[11px] leading-relaxed"
          >
            {schedulerLogs.map((log, index) => (
              <div key={index} className="flex gap-2 border-b border-white/5 py-1">
                <span className="text-amber-500 shrink-0 font-semibold">{log.timestamp}</span>
                <span className={
                  log.message.includes('released') || log.message.includes('violation')
                    ? 'text-rose-400 font-bold'
                    : log.message.includes('verified')
                      ? 'text-emerald-400 font-bold'
                      : 'text-emerald-500/80'
                }>
                  {log.message}
                </span>
              </div>
            ))}
            {schedulerLogs.length === 0 && (
              <div className="text-[#81c784]/40 italic">Waiting for next scheduler tick...</div>
            )}
          </div>
        </div>

        {/* Right Side: Demo Action Injectors */}
        <div className="bg-[#1a0f0d] p-3 rounded border border-amber-900/20 flex flex-col gap-3 justify-center text-xs">
          <div className="font-bold text-amber-100/80 text-[10px] uppercase tracking-wider border-b border-amber-900/10 pb-1 mb-1">
            🛠️ Demonstration Triggers
          </div>

          {/* Time speed switch */}
          <div className="flex gap-2">
            <button 
              className={`flex-1 py-1 px-2 rounded border text-[10px] font-bold font-mono transition-all flex items-center justify-center gap-1 ${timeSpeed === 'normal' ? 'bg-[#1F4D3A] text-white border-emerald-950' : 'bg-transparent text-amber-100/60 border-amber-900/35 hover:bg-white/5'}`}
              onClick={() => onChangeSpeed('normal')}
            >
              <Play size={10} /> Normal Speed
            </button>
            <button 
              className={`flex-1 py-1 px-2 rounded border text-[10px] font-bold font-mono transition-all flex items-center justify-center gap-1 ${timeSpeed === 'fast' ? 'bg-[#1F4D3A] text-white border-emerald-950' : 'bg-transparent text-amber-100/60 border-amber-900/35 hover:bg-white/5'}`}
              onClick={() => onChangeSpeed('fast')}
            >
              <FastForward size={10} /> Fast Speed
            </button>
          </div>

          {/* Trigger functions */}
          <div className="grid grid-cols-2 gap-2 text-[9px] uppercase font-bold">
            <button 
              className="py-2 px-1 rounded bg-amber-900/40 border border-amber-900/60 text-[#EADBC8] hover:bg-amber-900/60 transition-all text-center"
              onClick={onForceTick}
            >
              🔄 Force Cron Tick
            </button>
            
            <button 
              className="py-2 px-1 rounded bg-purple-950/40 border border-purple-900/60 text-[#EADBC8] hover:bg-purple-900/60 transition-all text-center"
              onClick={onForcePresenceCheck}
            >
              🔮 Trigger "Still Studying?"
            </button>

            <button 
              className="py-2 px-1 rounded bg-rose-950/40 border border-rose-900/60 text-rose-300 hover:bg-rose-950/60 transition-all text-center col-span-2 flex items-center justify-center gap-1.5"
              onClick={onForceAwayTimeout}
            >
              <BellRing size={11} /> Simulate Student Away Timeout
            </button>
          </div>
        </div>

      </div>

    </div>
  );
}
