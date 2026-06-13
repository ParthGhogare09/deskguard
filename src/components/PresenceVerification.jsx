import React, { useEffect } from 'react';
import { ShieldAlert, Check, LogOut, Clock } from 'lucide-react';

export default function PresenceVerification({ 
  deskId, 
  secondsLeft, 
  onConfirmPresence, 
  onReleaseDesk 
}) {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[999] flex justify-center items-center">
      
      {/* Pinned Warning Sticky Note modal */}
      <div className="presence-note-container max-w-sm w-[90%] text-amber-950">
        
        {/* Thumb Tack pin decoration */}
        <div className="absolute top-[-8px] left-1/2 transform -translate-x-1/2 w-4 h-4 bg-rose-600 rounded-full shadow-md z-10" />
        
        {/* Warning Stripes */}
        <div className="h-2 bg-gradient-to-r from-amber-500 via-amber-600 to-amber-500 rounded-t-md mb-4 -mx-6 -mt-6" />

        <div className="flex items-start gap-3">
          <div className="p-2 bg-amber-100 rounded-full text-amber-800 shrink-0">
            <ShieldAlert size={24} className="animate-bounce" />
          </div>
          
          <div>
            <h3 className="font-serif font-bold text-base text-amber-900 leading-tight">
              Still Studying at Desk {deskId}?
            </h3>
            <p className="text-[10px] text-amber-900/60 uppercase tracking-wider font-bold mt-1">
              Presence Verification Prompt
            </p>
          </div>
        </div>

        <p className="text-xs mt-3 leading-relaxed">
          The system is verifying active desk presence. Please confirm you are still at your seat to maintain your reservation.
        </p>

        {/* Warning release countdown */}
        <div className="my-5 bg-amber-900/5 border border-amber-900/10 rounded p-3 flex justify-between items-center">
          <span className="text-xs font-semibold flex items-center gap-1.5 text-amber-900">
            <Clock size={14} className="text-orange-700 animate-spin" />
            Auto-Release in:
          </span>
          <span className="font-mono font-bold text-lg text-rose-800 animate-pulse">
            {secondsLeft}s
          </span>
        </div>

        <p className="text-[10px] text-amber-900/50 italic leading-snug">
          ⚠️ If you do not respond before the timer reaches 0, your desk will be automatically released, and an **inactivity violation (+5 points)** will be logged.
        </p>

        {/* Modal Buttons */}
        <div className="flex flex-col gap-2 mt-5">
          <button 
            className="btn-green flex items-center justify-center gap-1.5 w-full py-2.5 font-bold"
            onClick={onConfirmPresence}
          >
            <Check size={16} /> Yes, I am here studying
          </button>
          
          <button 
            className="btn-leather flex items-center justify-center gap-1.5 w-full py-2.5 font-serif text-rose-900 border-rose-900/20"
            onClick={() => onReleaseDesk(deskId)}
          >
            <LogOut size={16} /> End Session & Free Seat
          </button>
        </div>

      </div>

    </div>
  );
}
