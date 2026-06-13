import React, { useState, useEffect } from 'react';
import { 
  User, Calendar, Zap, Clock, QrCode, Award, Sparkles, 
  ShieldAlert, BookOpen, VolumeX, LogOut, Moon, CheckCircle2, ShieldCheck, HelpCircle 
} from 'lucide-react';
import LibraryMap from './LibraryMap';

export default function StudentDashboard({ 
  user, 
  desks, 
  activeSession, 
  violations, 
  rewards, 
  notifications, 
  onBookDesk, 
  onReleaseDesk, 
  onStartAway, 
  onReturnFromAway, 
  onVerifyQR,
  onLogout,
  recommendedDeskId,
  onPinNotification,
  hoardingScore,
  riskLevel
}) {
  const [activeTab, setActiveTab] = useState('map'); // map, qr, ai, rewards
  const [qrScanning, setQrScanning] = useState(false);
  const [qrSuccess, setQrSuccess] = useState(false);

  // Formatter for elapsed study session time
  const formatElapsedTime = (elapsedSeconds) => {
    if (!elapsedSeconds) return '00:00:00';
    const hrs = Math.floor(elapsedSeconds / 3600).toString().padStart(2, '0');
    const mins = Math.floor((elapsedSeconds % 3600) / 60).toString().padStart(2, '0');
    const secs = (elapsedSeconds % 60).toString().padStart(2, '0');
    return `${hrs}:${mins}:${secs}`;
  };

  // Formatter for away mode 20m countdown (simulated seconds)
  const formatAwayTime = (secondsLeft) => {
    if (secondsLeft <= 0) return '00:00';
    const mins = Math.floor(secondsLeft / 60).toString().padStart(2, '0');
    const secs = (secondsLeft % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  };

  // Handle Scan Simulation
  const handleSimulateScan = () => {
    setQrScanning(true);
    setQrSuccess(false);
    setTimeout(() => {
      setQrScanning(false);
      setQrSuccess(true);
      setTimeout(() => {
        onVerifyQR();
        setQrSuccess(false);
        setActiveTab('map'); // switch back to map
      }, 1200);
    }, 2000);
  };

  return (
    <div className="open-book-shell">
      <div className="open-book-pages">
        {/* Decorative Spine */}
        <div className="open-book-spine" />

        {/* LEFT PAGE: User profile, notifications, session status */}
        <div className="book-page book-page-left scrollbar-custom">
          <div className="paper-texture" />
          
          {/* Header Stamp */}
          <div className="flex justify-between items-center border-b border-amber-900/20 pb-3 mb-4">
            <div>
              <h1 className="font-serif font-bold text-base text-amber-950 flex items-center gap-1.5">
                📖 Scholar Study Pass
              </h1>
              <p className="text-[9px] uppercase tracking-wider text-amber-900/60 font-semibold mt-0.5">
                DeskGuard AI Seating System
              </p>
            </div>
            
            <button 
              className="btn-logout"
              onClick={onLogout}
            >
              <LogOut size={12} /> Logout
            </button>
          </div>

          {/* COMBINED Profile Info & Compliance Card */}
          <div className="student-data-card card-profile">
            <div className="student-data-header">
              <User size={13} className="text-[#3E2723]" /> Student Credentials
            </div>
            <div className="mb-3">
              <h2 className="text-base font-bold text-amber-950 leading-tight">{user.name}</h2>
              <p className="text-[10px] uppercase tracking-wider text-amber-900/60 font-semibold mt-0.5">
                🎓 {user.department} Student
              </p>
              <p className="text-[10px] text-amber-900/50 mt-0.5">{user.email}</p>
            </div>

            {/* Streak, Points & Compliance stats grid */}
            <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-amber-900/10 text-center">
              <div className="bg-amber-50/60 p-2 rounded border border-amber-900/5">
                <div className="text-orange-600 flex justify-center mb-1"><Zap size={14} /></div>
                <div className="font-bold text-xs text-[#1F4D3A]">{user.studyStreak} Days</div>
                <div className="text-[7px] text-amber-955/60 uppercase font-semibold mt-0.5">Streak</div>
              </div>

              <div className="bg-amber-50/60 p-2 rounded border border-amber-900/5">
                <div className="text-purple-600 flex justify-center mb-1"><Award size={14} /></div>
                <div className="font-bold text-xs text-[#1F4D3A]">{user.studyPoints} pts</div>
                <div className="text-[7px] text-amber-955/60 uppercase font-semibold mt-0.5">Points</div>
              </div>

              <div className="bg-amber-50/60 p-2 rounded border border-amber-900/5 flex flex-col justify-between items-center">
                <div className="text-emerald-800 flex justify-center mb-1"><ShieldCheck size={14} /></div>
                <div className={`px-1.5 py-0.5 rounded font-bold text-[7px] uppercase text-white ${riskLevel.class}`} style={{ backgroundColor: riskLevel.color }}>
                  {riskLevel.label}
                </div>
                <div className="text-[7px] text-amber-955/60 uppercase font-semibold mt-0.5">AI Risk</div>
              </div>
            </div>
          </div>

          {/* AI Recommended Seat Status */}
          <div className="student-data-card card-ai-recommendation" style={{ borderLeft: '4px solid var(--accent-ai)' }}>
            <div className="student-data-header" style={{ color: 'var(--accent-ai)', borderBottomColor: 'rgba(106, 27, 154, 0.15)' }}>
              <Sparkles size={13} className="animate-pulse" /> AI Recommended Desk
            </div>
            {(() => {
              const recDesk = desks.find(d => d.id === recommendedDeskId);
              if (!recDesk) return <p className="text-xs italic">Analyzing library usage...</p>;
              
              return (
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <div>
                      <span className="font-bold text-sm text-[#6A1B9A] block">
                        Desk {recDesk.id}
                      </span>
                      <span className="text-[10px] text-amber-900/60 block mt-0.5">
                        {recDesk.zone} • Floor {recDesk.floor}
                      </span>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold text-white uppercase ${
                      recDesk.status === 'available' ? 'bg-emerald-800' : recDesk.status === 'occupied' ? 'bg-rose-800' : 'bg-orange-600'
                    }`}>
                      {recDesk.status}
                    </span>
                  </div>

                  {/* Amenities tags */}
                  <div className="flex gap-2 text-[9px] text-amber-900/80 mt-2 bg-amber-50/70 p-1.5 rounded border border-amber-900/10 font-semibold">
                    {recDesk.hasCharging && <span>🔌 Charging</span>}
                    {recDesk.nearWindow && <span>🪟 Window View</span>}
                    {recDesk.zone === 'Silent Zone' && <span>🔇 Silent</span>}
                  </div>

                  {recDesk.status === 'available' && !activeSession && (
                    <button 
                      className="w-full mt-3 btn-green flex items-center justify-center gap-1 text-xs"
                      onClick={() => onBookDesk(recDesk.id)}
                    >
                      ⚡ Quick Book Desk {recDesk.id}
                    </button>
                  )}
                </div>
              );
            })()}
          </div>

          {/* Active Session Card */}
          <div className="student-data-card">
            <div className="student-data-header">⏰ Current Seating Session</div>

            {activeSession ? (
              <div>
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <span className="font-bold text-sm text-amber-900">
                      Reserved Seat: {activeSession.deskId}
                    </span>
                    <div className="text-[9px] mt-0.5">
                      {activeSession.isVerified ? (
                        <span className="text-emerald-800 font-bold flex items-center gap-1">
                          <CheckCircle2 size={10} /> Verified Occupancy
                        </span>
                      ) : (
                        <span className="text-rose-800 font-bold flex items-center gap-1 animate-pulse">
                          <ShieldAlert size={10} /> Unverified (Scan QR code)
                        </span>
                      )}
                    </div>
                  </div>

                  <span className={`px-2 py-0.5 rounded text-[9px] font-bold text-white capitalize ${
                    activeSession.awaySecondsLeft > 0 ? 'bg-orange-600' : 'bg-[#1F4D3A]'
                  }`}>
                    {activeSession.awaySecondsLeft > 0 ? 'Away Mode' : 'Studying'}
                  </span>
                </div>

                {/* Ticking Clock Seal visualizer */}
                <div className="timer-seal-container my-3">
                  {activeSession.awaySecondsLeft > 0 ? (
                    <>
                      <span className="text-orange-700 font-bold text-2xl animate-pulse">
                        {formatAwayTime(activeSession.awaySecondsLeft)}
                      </span>
                      <span className="text-[8px] text-orange-900 uppercase font-bold tracking-widest mt-1">
                        AWAY TIMER
                      </span>
                    </>
                  ) : !activeSession.isVerified ? (
                    <>
                      <span className="text-rose-700 font-bold text-2xl animate-pulse">
                        {formatAwayTime(activeSession.qrTimeout)}
                      </span>
                      <span className="text-[8px] text-rose-900 uppercase font-bold tracking-widest mt-1">
                        CHECK-IN TIMEOUT
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="text-emerald-900 font-bold text-xl tracking-tight">
                        {formatElapsedTime(activeSession.elapsedSeconds)}
                      </span>
                      <span className="text-[8px] text-emerald-955/60 uppercase font-bold tracking-widest mt-1">
                        STUDY TIME
                      </span>
                    </>
                  )}
                  {/* Clock indicator hands */}
                  <div 
                    className="timer-clock-hand h-14" 
                    style={{
                      transform: `rotate(${((activeSession.elapsedSeconds || 0) * 6) % 360}deg)`
                    }}
                  />
                </div>

                {/* Action toggles for session */}
                <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-amber-900/10">
                  {activeSession.awaySecondsLeft > 0 ? (
                    <button 
                      className="btn-green flex items-center justify-center gap-1 w-full text-xs col-span-2 py-2"
                      onClick={onReturnFromAway}
                    >
                      <span>🔙 Return to Desk</span>
                    </button>
                  ) : (
                    <>
                      {activeSession.isVerified ? (
                        <button 
                          className="btn-leather flex items-center justify-center gap-1 text-xs py-2"
                          onClick={onStartAway}
                        >
                          🚶 Away (20m)
                        </button>
                      ) : (
                        <button 
                          className="btn-gold flex items-center justify-center gap-1 text-xs py-2 animate-pulse"
                          onClick={() => setActiveTab('qr')}
                        >
                          <QrCode size={11} /> Scan to Check-In
                        </button>
                      )}
                      
                      <button 
                        className="btn-leather flex items-center justify-center gap-1 text-xs py-2 text-rose-900 border-rose-900/20"
                        onClick={() => onReleaseDesk(activeSession.deskId)}
                      >
                        🚪 Release Seat
                      </button>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center text-amber-900/60 italic text-xs py-5 px-3 bg-amber-50/50 border border-dashed border-amber-900/15 rounded flex flex-col items-center gap-2">
                <span>🪑 No active seat booking</span>
                <span className="text-[10px] text-amber-900/50 font-sans leading-relaxed">
                  Select an available desk from the Library Map and reserve it, or scan a desk QR code directly to start.
                </span>
              </div>
            )}
          </div>

          {/* NOTIFICATIONS PINBOARD CARD */}
          <div className="student-data-card">
            <div className="student-data-header flex justify-between items-center w-full">
              <span>📌 Pinned Announcements</span>
              <span className="text-[9px] bg-amber-100 text-amber-900 px-2 py-0.5 rounded font-mono font-bold">
                {notifications.length} Notes
              </span>
            </div>

            <div style={{ maxHeight: '160px', overflowY: 'auto', paddingRight: '4px' }} className="scrollbar-custom">
              {notifications.length > 0 ? (
                notifications.map((note) => (
                  <div key={note.id} className="pinned-note text-xs mb-3">
                    <div className="flex justify-between text-[8px] text-amber-955/60 font-semibold mb-1">
                      <span className="uppercase">
                        {note.type === 'ai' 
                          ? '🔮 Assistant recommendation' 
                          : note.type === 'enforcement_release'
                          ? '🚨 Enforcement Action'
                          : '🔔 System Alert'}
                      </span>
                      <span>{note.time}</span>
                    </div>
                    <p className="leading-relaxed text-amber-950 font-sans">{note.message}</p>
                    
                    {note.type === 'enforcement_release' && (
                      <div className="flex gap-2 mt-2">
                        <button
                          className="px-2 py-1 bg-emerald-800 text-white text-[9px] rounded font-bold hover:bg-emerald-700 transition-colors cursor-pointer"
                          onClick={() => {
                            const target = desks.find(d => d.id === note.deskId);
                            if (target && target.status === 'available') {
                              onBookDesk(note.deskId);
                              alert(`Successfully rebooked Desk ${note.deskId}!`);
                            } else {
                              alert(`Desk ${note.deskId} is currently occupied or unavailable.`);
                            }
                          }}
                        >
                          🔄 Rebook {note.deskId}
                        </button>
                        <button
                          className="px-2 py-1 bg-amber-100 hover:bg-amber-200 border border-amber-900/20 text-[#4E342E] text-[9px] rounded font-bold transition-colors cursor-pointer"
                          onClick={() => {
                            alert(`Appeal submitted. Mr. Dewey (Librarian) will review your Desk ${note.deskId} activity logs and adjust your score if valid.`);
                          }}
                        >
                          ⚖️ Appeal Penalty
                        </button>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="text-center text-amber-900/40 italic py-4 text-xs font-serif">No pinned announcements.</div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT PAGE: Swappable Bookmark Content with scrollable contents */}
        <div className="book-page book-page-right relative flex flex-col overflow-visible">
          <div className="paper-texture" />

          {/* Tab content rendering - Scrollable wrapper */}
          <div className="book-page-right-content scrollbar-custom mt-2">
            
            {/* TAB 1: QR CHECK-IN SIMULATOR */}
            {activeTab === 'qr' && (
              <div className="tab-fade-in flex flex-col items-center justify-center p-4 text-center">
                <div className="mb-3 text-emerald-800">
                  <QrCode size={44} className="mx-auto" />
                </div>
                <h3 className="text-base font-serif font-bold text-amber-900 mb-1">Desk Check-In Scanner</h3>
                <p className="text-xs text-amber-900/60 max-w-sm mb-4 leading-relaxed font-sans">
                  Scan the QR code sticker located on Desk <strong className="text-amber-900">{activeSession?.deskId || recommendedDeskId || 'A-2'}</strong> to verify your physical presence and unlock session features.
                </p>

                {/* Emulated Scanner Screen Container */}
                <div className="w-52 h-52 bg-black rounded-lg border-4 border-amber-900/30 relative overflow-hidden flex items-center justify-center shadow-lg">
                  
                  {/* Laser Line Overlay */}
                  {qrScanning && (
                    <div className="absolute left-0 right-0 h-1 bg-emerald-500 shadow-emerald-500 shadow-md animate-bounce top-1/2 z-10" />
                  )}

                  {qrSuccess ? (
                    <div className="text-emerald-400 font-serif font-bold animate-pulse text-xs flex flex-col items-center gap-2">
                      <CheckCircle2 size={32} />
                      <span>SCAN SUCCESSFUL!</span>
                    </div>
                  ) : qrScanning ? (
                    <div className="text-amber-200 text-[10px] font-mono animate-pulse flex flex-col items-center gap-1">
                      <span className="w-6 h-6 border-2 border-dashed border-amber-400 rounded-full animate-spin mb-1" />
                      <span>Locking coordinates...</span>
                    </div>
                  ) : (
                    <div className="absolute inset-4 border border-dashed border-white/20 rounded flex flex-col items-center justify-center gap-3">
                      <div className="w-28 h-28 opacity-30 bg-cover" style={{ backgroundImage: `url('https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=DeskGuard-${activeSession?.deskId || recommendedDeskId || 'A-2'}')` }} />
                      <span className="text-[9px] text-white/50 uppercase font-mono">Camera Offline</span>
                    </div>
                  )}
                </div>

                <button 
                  className={`btn-gold mt-5 flex items-center gap-2 py-2 px-6 text-sm ${qrScanning || qrSuccess ? 'opacity-50 cursor-not-allowed' : ''}`}
                  onClick={handleSimulateScan}
                  disabled={qrScanning || qrSuccess}
                >
                  <span>🔍 Simulate QR Scan</span>
                </button>
              </div>
            )}

            {/* TAB 2: LIBRARY SVG MAP */}
            {activeTab === 'map' && (
              <div className="tab-fade-in">
                <LibraryMap 
                  desks={desks}
                  onBookDesk={onBookDesk}
                  onReleaseDesk={onReleaseDesk}
                  currentUserId={user.user_id}
                  activeSession={activeSession}
                  recommendedDeskId={recommendedDeskId}
                />
              </div>
            )}

            {/* TAB 3: AI RECOMMENDATIONS & ANTI-HOARDING INSIGHTS */}
            {activeTab === 'ai' && (
              <div className="tab-fade-in space-y-4 p-2">
                <div className="glass-ai-card p-4">
                  <div className="flex items-center gap-2 border-b border-purple-900/10 pb-2 mb-3">
                    <div className="p-1 bg-purple-100 text-[#6A1B9A] rounded">
                      <Sparkles size={16} />
                    </div>
                    <h3 className="font-serif font-bold text-sm text-[#6A1B9A]">DeskGuard AI Assistant</h3>
                  </div>

                  <p className="text-xs italic leading-relaxed text-amber-900/80 mb-3 font-serif">
                    "Hello, {user.name}. I recommend booking <strong>Desk {recommendedDeskId}</strong> for your studies today."
                  </p>

                  <div className="bg-purple-900/5 p-3 rounded border border-purple-900/10 space-y-2 font-sans">
                    <span className="font-bold text-[10px] text-purple-950 uppercase tracking-wider block">Recommendation Factors:</span>
                    <ul className="space-y-1.5 text-amber-955 list-disc list-inside text-[11px]">
                      <li><strong>Acoustic Zone:</strong> Silent study, matching your previous profile.</li>
                      <li><strong>Amenities:</strong> Built-in power socket for charging.</li>
                      <li><strong>Crowd Safety:</strong> Surrounding desks are unoccupied (low distraction).</li>
                    </ul>
                  </div>

                  {desks.find(d => d.id === recommendedDeskId)?.status === 'available' && !activeSession && (
                    <button 
                      className="btn-leather bg-purple-900 border-purple-950 hover:bg-purple-800 text-white w-full mt-4 flex items-center justify-center gap-1 text-xs"
                      onClick={() => {
                        onBookDesk(recommendedDeskId);
                        setActiveTab('map');
                      }}
                    >
                      ⚡ Fast-Book Desk {recommendedDeskId}
                    </button>
                  )}
                </div>

                {/* Anti-Hoarding parameters block */}
                <div className="bg-amber-100/40 border border-amber-900/10 p-4 rounded-lg font-sans">
                  <h4 className="font-serif font-bold text-xs text-amber-900 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                    <ShieldCheck size={14} className="text-emerald-800" /> Hoarding Deterrence Policy
                  </h4>
                  
                  <p className="text-[10px] leading-relaxed text-amber-900/70 mb-3">
                    DeskGuard automatically releases desks that remain inactive or where the user stays away excessively during busy periods. High risk users are flagged on the Librarian registry.
                  </p>

                  <div className="grid grid-cols-2 gap-2 text-[10px]">
                    <div className="bg-white/50 p-2 rounded border border-amber-900/5">
                      <span className="font-bold text-[#C62828] block">Abandoned Desk:</span>
                      <span>+5 Violations Score</span>
                    </div>
                    <div className="bg-white/50 p-2 rounded border border-amber-900/5">
                      <span className="font-bold text-orange-700 block">Away Exceeded (20m):</span>
                      <span>+3 Violations Score</span>
                    </div>
                    <div className="bg-white/50 p-2 rounded border border-amber-900/5">
                      <span className="font-bold text-[#6A1B9A] block">Peak-Hour Release:</span>
                      <span>+4 Violations Score</span>
                    </div>
                    <div className="bg-white/50 p-2 rounded border border-amber-900/5">
                      <span className="font-bold text-[#E53935] block">Ignored Verification:</span>
                      <span>+5 Violations Score</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: GAMIFICATION & STUDY REWARDS */}
            {activeTab === 'rewards' && (
              <div className="tab-fade-in space-y-4 p-2">
                
                {/* Trophy Shelf Heading */}
                <div className="bg-[#a1887f] border-2 border-[#5d4037] p-2 rounded-t text-[#FDF6E3] font-serif text-center text-xs tracking-wider font-semibold shadow-inner">
                  🏆 YOUR SCHOLAR ACHIEVEMENT BOOK
                </div>

                {/* Achievement Badges Shelf Layout */}
                <div className="grid grid-cols-2 gap-3 bg-[#EADBC8] border-x-4 border-b-4 border-[#5d4037] p-3 rounded-b shadow-md min-h-[160px]">
                  {rewards.map((badge) => {
                    return (
                      <div 
                        key={badge.badge_id} 
                        className={`reward-badge flex flex-col justify-between items-center ${badge.unlocked ? '' : 'locked'}`}
                      >
                        <div className="badge-seal text-xs">
                          {badge.badge_id === 'focus_master' && <Zap size={18} />}
                          {badge.badge_id === 'library_champion' && <ShieldCheck size={18} />}
                          {badge.badge_id === 'consistent_scholar' && <Award size={18} />}
                          {badge.badge_id === 'night_owl' && <Moon size={18} />}
                        </div>
                        <div className="font-serif font-bold text-[10px] text-amber-955 mt-1">{badge.name}</div>
                        <p className="text-[8px] text-amber-950/70 mt-0.5 leading-snug font-sans">{badge.description}</p>
                        
                        {/* Unlocked stamp tag */}
                        <span className={`text-[7px] font-bold px-1.5 py-0.5 rounded mt-2 uppercase ${badge.unlocked ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' : 'bg-amber-200/55 text-amber-900/60'}`}>
                          {badge.unlocked ? 'UNLOCKED' : 'LOCKED'}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Study Streak Leaderboard */}
                <div className="bg-amber-50 border border-amber-900/10 p-3 rounded">
                  <h4 className="font-serif font-bold text-xs text-amber-900 border-b border-amber-900/10 pb-1 mb-2">
                    📅 Study Streak Leaderboard
                  </h4>
                  
                  <div className="space-y-1.5 text-[10px] font-sans">
                    <div className="flex justify-between items-center font-bold text-amber-955">
                      <span>1. David Lee</span>
                      <span>12 days streak (950 pts)</span>
                    </div>
                    <div className="flex justify-between items-center bg-[#fffde7] px-2 py-1 rounded border border-amber-200 font-bold text-[#1F4D3A]">
                      <span>2. {user.name} (You)</span>
                      <span>{user.studyStreak} days streak ({user.studyPoints} pts)</span>
                    </div>
                    <div className="flex justify-between items-center text-amber-955/80">
                      <span>3. Eva Martinez</span>
                      <span>4 days streak (310 pts)</span>
                    </div>
                    <div className="flex justify-between items-center text-amber-955/80">
                      <span>4. Bob Johnson</span>
                      <span>2 days streak (120 pts)</span>
                    </div>
                  </div>
                </div>

              </div>
            )}

          </div>

        </div>
      </div>
      
      {/* Sidebar styled bookshelf menu on the far right of the book */}
      <div className="bookshelf-sidebar">
        <div className="bookshelf-shelf shelf-1" />
        <div className="bookshelf-shelf shelf-2" />
        <div className="bookshelf-shelf shelf-3" />
        <div className="bookshelf-shelf shelf-4" />
        <div className="bookshelf-shelf shelf-5" />
        <div className="bookshelf-shelf shelf-6" />

        {/* Dashboard Menu Buttons: Reordered and consolidated with Sparkles AI icon */}
        <div 
          className={`bookshelf-item ${activeTab === 'qr' ? 'active' : ''}`}
          onClick={() => setActiveTab('qr')}
          title="Scan QR Code"
        >
          <QrCode size={24} strokeWidth={1.5} />
        </div>

        <div 
          className={`bookshelf-item ${activeTab === 'map' ? 'active' : ''}`}
          onClick={() => setActiveTab('map')}
          title="Library seat map"
        >
          <BookOpen size={24} strokeWidth={1.5} />
        </div>

        <div 
          className={`bookshelf-item ${activeTab === 'ai' ? 'active' : ''}`}
          onClick={() => setActiveTab('ai')}
          title="AI Assistant"
        >
          <Sparkles size={24} strokeWidth={1.5} />
        </div>

        <div 
          className={`bookshelf-item ${activeTab === 'rewards' ? 'active' : ''}`}
          onClick={() => setActiveTab('rewards')}
          title="Awards cabinet"
        >
          <Award size={24} strokeWidth={1.5} />
        </div>
      </div>

    </div>
  );
}
