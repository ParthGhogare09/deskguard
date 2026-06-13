import React, { useState } from 'react';
import { Zap, HelpCircle, MapPin, CheckCircle, XCircle, Clock, VolumeX, Flame } from 'lucide-react';

export default function LibraryMap({ 
  desks, 
  onBookDesk, 
  onReleaseDesk, 
  currentUserId, 
  activeSession, 
  recommendedDeskId 
}) {
  const [selectedFloor, setSelectedFloor] = useState(1);
  const [hoveredDesk, setHoveredDesk] = useState(null);
  const [selectedDeskId, setSelectedDeskId] = useState(null);
  
  // Filters
  const [filterCharging, setFilterCharging] = useState(false);
  const [filterWindow, setFilterWindow] = useState(false);
  const [filterSilent, setFilterSilent] = useState(false);
  const [filterGroup, setFilterGroup] = useState(false);

  // Filter desks by floor and checklist toggles
  const filteredDesks = desks.filter(desk => {
    if (desk.floor !== selectedFloor) return false;
    if (filterCharging && !desk.hasCharging) return false;
    if (filterWindow && !desk.nearWindow) return false;
    if (filterSilent && desk.zone !== 'Silent Zone') return false;
    if (filterGroup && desk.zone !== 'Group Study') return false;
    return true;
  });

  const selectedDesk = desks.find(d => d.id === selectedDeskId);
  const activeDeskDisplay = hoveredDesk || selectedDesk;
  
  // Map desk relative layout parameters for SVG coordinates (Grid layout inside SVG)
  // Desk A-1 to A-12 (Floor 1) and B-1 to B-12 (Floor 2)
  const getDeskCoordinates = (id) => {
    const num = parseInt(id.substring(2)); // extract number
    // Lay them out in 4 columns and 6 rows
    const col = (num - 1) % 4; // 0, 1, 2, 3
    const row = Math.floor((num - 1) / 4); // 0, 1, 2, 3, 4, 5

    const startX = 40 + col * 92;
    const startY = 55 + row * 76;
    return { x: startX, y: startY, width: 55, height: 38 };
  };

  return (
    <div className="flex flex-col text-xs text-amber-950">
      
      {/* Floor selection and Filters bar */}
      <div className="flex flex-col gap-2 mb-4 bg-amber-100/50 p-3 rounded border border-amber-900/10">
        
        {/* Floor Toggles */}
        <div className="flex justify-between items-center">
          <span className="font-serif font-bold text-sm">Select Library Floor:</span>
          <div className="floor-toggle-container">
            <button 
              className={`floor-toggle-btn ${selectedFloor === 1 ? 'active' : ''}`}
              onClick={() => { setSelectedFloor(1); setSelectedDeskId(null); }}
            >
              1st Floor (Zone A)
            </button>
            <button 
              className={`floor-toggle-btn ${selectedFloor === 2 ? 'active' : ''}`}
              onClick={() => { setSelectedFloor(2); setSelectedDeskId(null); }}
            >
              2nd Floor (Zone B)
            </button>
          </div>
        </div>

        {/* Filters checklist */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 pt-2 border-t border-amber-900/10">
          <label className="flex items-center gap-1.5 cursor-pointer font-medium select-none">
            <input 
              type="checkbox" 
              checked={filterCharging} 
              onChange={() => setFilterCharging(!filterCharging)}
              className="rounded accent-emerald-800"
            />
            <span>🔌 Power Socket</span>
          </label>
          
          <label className="flex items-center gap-1.5 cursor-pointer font-medium select-none">
            <input 
              type="checkbox" 
              checked={filterWindow} 
              onChange={() => setFilterWindow(!filterWindow)}
              className="rounded accent-emerald-800"
            />
            <span>🪟 Near Window</span>
          </label>
          
          <label className="flex items-center gap-1.5 cursor-pointer font-medium select-none">
            <input 
              type="checkbox" 
              checked={filterSilent} 
              onChange={() => setFilterSilent(!filterSilent)}
              className="rounded accent-emerald-800"
            />
            <span>🔇 Silent Zone</span>
          </label>

          <label className="flex items-center gap-1.5 cursor-pointer font-medium select-none">
            <input 
              type="checkbox" 
              checked={filterGroup} 
              onChange={() => setFilterGroup(!filterGroup)}
              className="rounded accent-emerald-800"
            />
            <span>👥 Group Study</span>
          </label>
        </div>
      </div>

      {/* SVG seat map container - Made scrollable */}
      <div className="relative bg-[#fbf5e6] rounded border border-amber-900/20 p-2 overflow-auto shadow-inner min-h-[360px] max-h-[360px]">
        
        {/* Ambient Map background illustrations */}
        <div className="absolute inset-0 flex justify-between pointer-events-none opacity-[0.04]">
          <div className="h-full w-12 border-r-2 border-dashed border-amber-950" />
          <div className="h-full w-12 border-l-2 border-dashed border-amber-950" />
        </div>
        
        {/* SVG Plan drawing */}
        <svg 
          viewBox="0 0 420 490" 
          className="w-full drop-shadow-sm select-none"
          style={{ minHeight: '490px' }}
        >
          {/* Compass Rose or floor labeling */}
          <text x="210" y="30" textAnchor="middle" className="fill-amber-900/40 font-serif italic text-[10px] tracking-widest font-semibold">
            — {selectedFloor === 1 ? 'MAIN HALL NORTH' : 'UPPER DECK GALLERY'} —
          </text>
          
          {/* Room Borders/Aesthetics */}
          <rect x="10" y="45" width="400" height="435" fill="none" stroke="#8d6e63" strokeWidth="2" strokeDasharray="4 4" rx="4" />

          {/* Draw Bookshelves elements (Aesthetic map blocks) */}
          <g fill="#a1887f" stroke="#5d4037" strokeWidth="1">
            {/* Top shelf */}
            <rect x="30" y="445" width="100" height="15" rx="2" />
            <text x="80" y="456" textAnchor="middle" fill="#5d4037" fontSize="7" fontWeight="bold">BOOKSHELF I</text>
            
            {/* Bottom shelf */}
            <rect x="290" y="445" width="100" height="15" rx="2" />
            <text x="340" y="456" textAnchor="middle" fill="#5d4037" fontSize="7" fontWeight="bold">BOOKSHELF II</text>
          </g>

          {/* Render Desks */}
          {desks
            .filter(d => d.floor === selectedFloor)
            .map(desk => {
              const { x, y, width, height } = getDeskCoordinates(desk.id);
              const isFilteredOut = !filteredDesks.some(fd => fd.id === desk.id);
              
              // Set appropriate status class
              let deskClass = 'desk-available';
              if (desk.status === 'occupied') deskClass = 'desk-occupied';
              else if (desk.status === 'away') deskClass = 'desk-away';
              
              // Override if AI recommended and available
              const isRecommended = desk.id === recommendedDeskId && desk.status === 'available';
              if (isRecommended) deskClass = 'desk-ai';

              return (
                <g 
                  key={desk.id}
                  className={`svg-desk transition-all duration-300 ${isFilteredOut ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
                  onClick={() => setSelectedDeskId(desk.id)}
                  onMouseEnter={() => setHoveredDesk(desk)}
                  onMouseLeave={() => setHoveredDesk(null)}
                >
                  {/* Chairs around table */}
                  <circle cx={x + width/2} cy={y - 8} r="6" fill="#8d6e63" stroke="#4e342e" strokeWidth="1" />
                  
                  {/* Desk Body (Wood look texture color) */}
                  <rect 
                    x={x} 
                    y={y} 
                    width={width} 
                    height={height} 
                    rx="6" 
                    className={deskClass}
                    strokeWidth="2.5"
                    style={{
                      filter: selectedDeskId === desk.id ? 'drop-shadow(0 0 6px #D4AF37)' : 'none'
                    }}
                  />
                  
                  {/* Inner gold frame marker if selected */}
                  {selectedDeskId === desk.id && (
                    <rect x={x + 3} y={y + 3} width={width - 6} height={height - 6} rx="4" fill="none" stroke="#D4AF37" strokeWidth="1" strokeDasharray="2 1" />
                  )}

                  {/* Desk Label text */}
                  <text 
                    x={x + width/2} 
                    y={y + height/2 + 2} 
                    textAnchor="middle" 
                    fill={isRecommended ? '#fff' : (desk.status === 'occupied' || desk.status === 'away' ? '#fff' : '#f5f5f5')} 
                    fontSize="9" 
                    fontWeight="bold"
                    fontFamily="serif"
                  >
                    {desk.id}
                  </text>

                  {/* Icon Indicators on desk */}
                  <g transform={`translate(${x + 6}, ${y + height - 12})`} scale="0.45" opacity="0.8">
                    {desk.hasCharging && (
                      <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" fill={desk.status === 'available' ? '#ffe082' : '#ffffff'} />
                    )}
                  </g>
                  <g transform={`translate(${x + width - 14}, ${y + height - 12})`} scale="0.45" opacity="0.8">
                    {desk.nearWindow && (
                      <rect x="2" y="2" width="20" height="20" fill="none" stroke="#fff" strokeWidth="2" />
                    )}
                  </g>
                </g>
              );
            })}
        </svg>

        {/* Hover tooltip overlay removed to prevent flickering glitch */}
      </div>

      {/* Selected/Hovered Desk Detail Card Panel (styled as hand-drawn index card) */}
      <div className="mt-4">
        {activeDeskDisplay ? (
          <div className="bg-[#fffdf7] border border-amber-900/20 p-4 rounded shadow-md relative overflow-hidden" style={{ backgroundImage: 'linear-gradient(rgba(0,0,0,0.01) 1px, transparent 1px)', backgroundSize: '100% 20px' }}>
            <div className="absolute top-0 right-0 w-8 h-8 bg-amber-200/40 rounded-bl-full flex items-center justify-center pointer-events-none">
              <span className="text-xs">📌</span>
            </div>
            
            <h3 className="font-serif font-bold text-base border-b border-amber-900/10 pb-1 text-amber-900 flex items-center gap-2">
              Desk Details: {activeDeskDisplay.id}
              {activeDeskDisplay.id === recommendedDeskId && activeDeskDisplay.status === 'available' && (
                <span className="text-[10px] bg-purple-100 text-purple-900 px-2 py-0.5 rounded-full font-bold border border-purple-300 flex items-center gap-0.5">
                  <Flame size={8} /> AI Recommended
                </span>
              )}
            </h3>

            <div className="grid grid-cols-2 gap-4 mt-3">
              <div className="space-y-1.5">
                <p className="flex items-center gap-1">
                  <strong>Zone:</strong> {activeDeskDisplay.zone}
                </p>
                <p className="flex items-center gap-1">
                  <strong>Floor:</strong> {activeDeskDisplay.floor}
                </p>
                <p className="flex items-center gap-1">
                  <strong>Status:</strong> 
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold text-white uppercase ml-1 ${
                    activeDeskDisplay.status === 'available' ? 'bg-emerald-800' : activeDeskDisplay.status === 'occupied' ? 'bg-rose-800' : 'bg-orange-600'
                  }`}>
                    {activeDeskDisplay.status}
                  </span>
                </p>
              </div>

              <div className="space-y-1.5">
                <p className="flex items-center gap-1">
                  <span>🔌 Charging:</span> <strong>{activeDeskDisplay.hasCharging ? 'Available' : 'None'}</strong>
                </p>
                <p className="flex items-center gap-1">
                  <span>🪟 View:</span> <strong>{activeDeskDisplay.nearWindow ? 'Window view' : 'Standard'}</strong>
                </p>
                {activeDeskDisplay.status === 'occupied' && (
                  <p className="flex items-center gap-1 text-[10px] text-amber-900/60 font-medium">
                    <Clock size={10} /> Active Session in progress
                  </p>
                )}
              </div>
            </div>

            {/* Quick Actions for Selected Seat */}
            <div className="flex gap-2 mt-4 pt-3 border-t border-amber-900/10">
              {activeDeskDisplay.status === 'available' ? (
                <>
                  {activeSession ? (
                    <div className="text-rose-800 font-bold text-xs flex items-center gap-1 bg-rose-50 border border-rose-200 p-2 rounded w-full">
                      <XCircle size={14} /> You already have an active session! End it before booking another desk.
                    </div>
                  ) : (
                    <button 
                      className="btn-green flex items-center gap-2 w-full justify-center"
                      onClick={() => {
                        onBookDesk(activeDeskDisplay.id);
                      }}
                    >
                      <CheckCircle size={14} /> Book Desk {activeDeskDisplay.id}
                    </button>
                  )}
                </>
              ) : activeDeskDisplay.status === 'occupied' && activeDeskDisplay.currentUserId === currentUserId ? (
                <button 
                  className="btn-leather flex items-center gap-2 w-full justify-center"
                  onClick={() => onReleaseDesk(activeDeskDisplay.id)}
                >
                  <XCircle size={14} /> Release Seat / End Session
                </button>
              ) : (
                <div className="text-amber-900/60 text-xs italic p-2 bg-amber-50 border border-amber-200/50 rounded w-full text-center">
                  This seat is currently occupied by another student.
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-amber-50 border border-dashed border-amber-900/20 p-6 rounded text-center text-amber-900/50 font-serif italic">
            Select a desk on the study map to inspect features and manage reservations.
          </div>
        )}
      </div>

    </div>
  );
}
