import React, { useState, useEffect } from 'react';
import BookCover from './components/BookCover';
import StudentDashboard from './components/StudentDashboard';
import AdminDashboard from './components/AdminDashboard';
import PresenceVerification from './components/PresenceVerification';
import api from './api';

import { 
  calculateHoardingScore,
  getRiskLevel
} from './dbState';

export default function App() {
  const [currentUser, setCurrentUser] = useState(null); // null = Closed Cover, or user object
  const [desks, setDesks] = useState([]);
  const [users, setUsers] = useState({});
  const [violations, setViolations] = useState([]);
  const [rewards, setRewards] = useState([]);
  const [notifications, setNotifications] = useState([]);
  
  // Simulation states
  const [recommendedDeskId, setRecommendedDeskId] = useState('A-1');
  const [timeSpeed, setTimeSpeed] = useState('normal'); // normal, fast
  const [schedulerLogs, setSchedulerLogs] = useState([
    { timestamp: new Date().toLocaleTimeString(), message: '[SYSTEM] DeskGuard client connected to MongoDB Atlas API.' }
  ]);

  // Client Ticker to force re-render every second (for smooth study elapsed timing)
  const [secondsTicker, setSecondsTicker] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setSecondsTicker(s => s + 1), 1000);
    return () => clearInterval(t);
  }, []);

  // Track currentUser in a ref to avoid stale closures in the poll interval
  const currentUserRef = React.useRef(currentUser);
  useEffect(() => {
    currentUserRef.current = currentUser;
  }, [currentUser]);

  // Poll database state from backend every 2 seconds
  const syncState = async () => {
    try {
      const data = await api.fetchState();
      setDesks(data.desks);
      setUsers(data.users);
      setViolations(data.violations);
      setNotifications(data.notifications);
      setRewards(data.rewards);
      
      const curr = currentUserRef.current;
      if (curr) {
        const updatedUser = data.users[curr.user_id];
        if (updatedUser) {
          // Deep compare to prevent infinite re-renders
          if (JSON.stringify(updatedUser) !== JSON.stringify(curr)) {
            setCurrentUser(updatedUser);
          }
        }
      }
    } catch (error) {
      console.error('Error syncing backend state:', error);
    }
  };

  useEffect(() => {
    syncState();
    const interval = setInterval(syncState, 2000);
    return () => clearInterval(interval);
  }, []);

  // Compute activeSession dynamically from desks state
  const activeSession = (() => {
    if (!currentUser || currentUser.role !== 'student') return null;
    const userDesk = desks.find(d => d.currentUserId === currentUser.user_id && d.status !== 'available');
    if (!userDesk) return null;

    const elapsedSeconds = userDesk.sessionStart 
      ? Math.floor((Date.now() - new Date(userDesk.sessionStart).getTime()) / 1000)
      : 0;

    let qrTimeout = 0;
    if (!userDesk.isVerified && userDesk.status === 'occupied' && userDesk.sessionStart) {
      const ms = Date.now() - new Date(userDesk.sessionStart).getTime();
      qrTimeout = Math.max(0, Math.ceil((180000 - ms) / 1000));
    }

    let awaySecondsLeft = 0;
    if (userDesk.status === 'away' && userDesk.awayStart) {
      const ms = Date.now() - new Date(userDesk.awayStart).getTime();
      awaySecondsLeft = Math.max(0, Math.ceil((1200000 - ms) / 1000));
    }

    return {
      deskId: userDesk.id,
      isVerified: userDesk.isVerified,
      elapsedSeconds: elapsedSeconds,
      awaySecondsLeft: awaySecondsLeft,
      qrTimeout: qrTimeout
    };
  })();

  // Compute presenceCheck dynamically from desks state
  const presenceCheck = (() => {
    if (!currentUser || currentUser.role !== 'student') return null;
    const userDesk = desks.find(d => d.currentUserId === currentUser.user_id && d.status !== 'available');
    if (!userDesk || !userDesk.presenceCheckStart) return null;

    const ms = Date.now() - new Date(userDesk.presenceCheckStart).getTime();
    const secondsLeft = Math.max(0, Math.ceil((30000 - ms) / 1000));

    return {
      deskId: userDesk.id,
      secondsLeft: secondsLeft
    };
  })();

  // Dynamic recommendation trigger
  useEffect(() => {
    if (desks.length === 0) return;
    const bestSilent = desks.find(d => d.floor === 1 && d.zone === 'Silent Zone' && d.status === 'available' && d.hasCharging);
    if (bestSilent) {
      setRecommendedDeskId(bestSilent.id);
    } else {
      const anyFree = desks.find(d => d.status === 'available');
      if (anyFree) setRecommendedDeskId(anyFree.id);
    }
  }, [desks]);

  // Helper: Write log to scheduler console
  const addSchedulerLog = (message) => {
    const timestamp = new Date().toLocaleTimeString();
    setSchedulerLogs(prev => [...prev, { timestamp, message }]);
  };

  // Login handler
  const handleOpenBook = async (userId) => {
    await syncState();
    setCurrentUser(users[userId] || { user_id: userId, name: 'User', role: 'student' });
    addSchedulerLog(`[LOGIN] User ${userId} logged in.`);
  };

  // Registration handler
  const handleRegisterUser = async (newUser) => {
    await syncState();
    addSchedulerLog(`[REGISTER] New account created and synchronized in MongoDB.`);
  };

  // Logout handler
  const handleLogout = () => {
    addSchedulerLog(`[LOGOUT] User ${currentUser?.name || 'User'} logged out.`);
    setCurrentUser(null);
  };

  // Book a Desk
  const handleBookDesk = async (deskId) => {
    try {
      await api.bookDesk(deskId, currentUser.user_id);
      await syncState();
      addSchedulerLog(`[SCHEDULER] Reserved Desk ${deskId} in MongoDB for occupant ${currentUser.name}.`);
    } catch (error) {
      alert(`Booking failed: ${error.message}`);
    }
  };

  // Release Desk / End Session
  const handleReleaseDesk = async (deskId, wasTimeout = false, violationScore = 0, violationReason = '') => {
    try {
      await api.releaseDesk(deskId, wasTimeout, violationScore, violationReason);
      await syncState();
      addSchedulerLog(`[SESSION] Desk ${deskId} session released in MongoDB database.`);
    } catch (error) {
      console.error('Error releasing desk:', error);
    }
  };

  // Start Away Mode
  const handleStartAway = async () => {
    if (!activeSession) return;
    try {
      await api.startAway(activeSession.deskId);
      await syncState();
      addSchedulerLog(`[SCHEDULER] Desk ${activeSession.deskId} set to AWAY mode. Countdown started.`);
    } catch (error) {
      alert(`Failed to start away mode: ${error.message}`);
    }
  };

  // Return from Away Mode
  const handleReturnFromAway = async () => {
    if (!activeSession) return;
    try {
      await api.returnAway(activeSession.deskId);
      await syncState();
      addSchedulerLog(`[SESSION] Student returned to Desk ${activeSession.deskId}. Session resumed.`);
    } catch (error) {
      alert(`Failed to resume session: ${error.message}`);
    }
  };

  // QR Scan Check-In Verification
  const handleVerifyQR = async () => {
    const targetDeskId = activeSession?.deskId || recommendedDeskId;
    try {
      await api.verifyQR(targetDeskId, currentUser.user_id);
      await syncState();
      addSchedulerLog(`[SCHEDULER] QR check-in verified successfully for Desk ${targetDeskId}.`);
    } catch (error) {
      alert(`QR verification failed: ${error.message}`);
    }
  };

  // Librarian Reset Desk Booking (Force Reset)
  const handleResetDesk = async (deskId) => {
    try {
      await api.resetDesk(deskId);
      await syncState();
      addSchedulerLog(`[LIBRARIAN] Manually cleared reservation on Desk ${deskId}. Penalty applied.`);
    } catch (error) {
      alert(`Reset failed: ${error.message}`);
    }
  };

  // Librarian Sends Warning Pinned Note
  const handleSendWarning = async (studentId, warningText) => {
    try {
      await api.sendWarning(studentId, warningText);
      await syncState();
      addSchedulerLog(`[LIBRARIAN] Custom warning pinned to Student console ID: ${studentId}`);
    } catch (error) {
      alert(`Warning failed: ${error.message}`);
    }
  };

  // Librarian Triggers Presence Verification check
  const handleTriggerPresenceCheck = async (deskId) => {
    try {
      await api.triggerVerify(deskId);
      await syncState();
      addSchedulerLog(`[LIBRARIAN] Triggered instant presence audit prompt for Desk ${deskId}.`);
    } catch (error) {
      alert(`Verification trigger failed: ${error.message}`);
    }
  };

  // Confirm Presence Verification Prompt
  const handleConfirmPresence = async () => {
    if (!presenceCheck) return;
    try {
      await api.confirmPresence(presenceCheck.deskId);
      await syncState();
      addSchedulerLog(`[SESSION] Student verified presence at Desk ${presenceCheck.deskId}.`);
    } catch (error) {
      console.error('Error confirming presence:', error);
    }
  };

  // Clear Violation (forgiveness)
  const handleClearViolation = async (violationId) => {
    try {
      await api.clearViolation(violationId);
      await syncState();
      addSchedulerLog(`[LIBRARIAN] Cleared / Forgave violation record ID: ${violationId}`);
    } catch (error) {
      alert(`Clear violation failed: ${error.message}`);
    }
  };

  const hoardingScore = currentUser ? calculateHoardingScore(currentUser.user_id, violations) : 0;
  const riskLevel = getRiskLevel(hoardingScore);

  return (
    <div className="relative min-h-screen">
      
      {/* Background Library Canvas */}
      <div className="library-bg" />
      <div className="reading-lamp" />

      {/* Floating Library Dust Particles */}
      <div className="particle-container">
        <div className="dust-particle" style={{ left: '15%', width: '3px', height: '3px', animationDelay: '0s', animationDuration: '12s' }} />
        <div className="dust-particle" style={{ left: '35%', width: '5px', height: '5px', animationDelay: '2s', animationDuration: '18s' }} />
        <div className="dust-particle" style={{ left: '55%', width: '4px', height: '4px', animationDelay: '5s', animationDuration: '14s' }} />
        <div className="dust-particle" style={{ left: '75%', width: '6px', height: '6px', animationDelay: '1s', animationDuration: '22s' }} />
      </div>

      {/* BACKGROUND WOODEN BOOKSHELVES FLANKING THE MAIN PAGE VIEWPORT */}
      <div className="decorative-bookshelf bookshelf-left hidden md:flex select-none">
        
        {/* Shelf Ledge 1: Contains books & an animated flickering candle */}
        <div className="shelf-ledge">
          <div className="books-row">
            <div className="shelf-book book-green" style={{ height: '70px' }} />
            <div className="shelf-book book-brown" style={{ height: '85px' }} />
            <div className="shelf-book book-cream book-lean-right" style={{ height: '60px' }} />
          </div>

          {/* Dynamic SVG flickering candle flame */}
          <div className="absolute right-4 bottom-3 flex flex-col items-center">
            <svg width="18" height="30" viewBox="0 0 18 30" className="drop-shadow-md">
              <path d="M9,2 C9,2 12,6 12,9 C12,11 10,13 9,13 C8,13 6,11 6,9 C6,6 9,2 9,2 Z" className="candle-flame" />
              <line x1="9" y1="12" x2="9" y2="15" stroke="#422" strokeWidth="1" />
              <rect x="7" y="15" width="4" height="15" fill="#fcfaf2" stroke="#bbb" strokeWidth="0.5" rx="1" />
            </svg>
          </div>
        </div>

        {/* Shelf Ledge 2: Contains books & a cozy glowing study lamp */}
        <div className="shelf-ledge">
          <div className="books-row">
            <div className="shelf-book book-navy" style={{ height: '80px' }} />
            <div className="shelf-book book-maroon book-lean-left" style={{ height: '65px' }} />
          </div>

          {/* Cozy Glowing Study Lamp */}
          <div className="absolute right-2 bottom-3 flex flex-col items-center">
            <svg width="22" height="32" viewBox="0 0 22 32" className="drop-shadow-md">
              <path d="M6,30 L16,30 L14,28 L8,28 Z" fill="#5c4037" stroke="#2a1815" strokeWidth="1" />
              <path d="M11,28 Q8,21 10,15" fill="none" stroke="#5c4037" strokeWidth="2" />
              <path d="M4,15 L18,15 L15,9 L7,9 Z" fill="#1f4d3a" stroke="#143528" strokeWidth="1" />
              <circle cx="11" cy="17" r="3.5" className="lamp-bulb-glow" />
            </svg>
          </div>
        </div>

        {/* Shelf Ledge 3: Standard books block */}
        <div className="shelf-ledge">
          <div className="books-row">
            <div className="shelf-book book-cream" style={{ height: '70px' }} />
            <div className="shelf-book book-green" style={{ height: '90px' }} />
            <div className="shelf-book book-navy" style={{ height: '55px' }} />
          </div>
        </div>
      </div>

      <div className="decorative-bookshelf bookshelf-right hidden md:flex select-none">
        {/* Shelf Ledge 1: Contains books */}
        <div className="shelf-ledge">
          <div className="books-row">
            <div className="shelf-book book-brown book-lean-left" style={{ height: '85px' }} />
            <div className="shelf-book book-navy" style={{ height: '70px' }} />
            <div className="shelf-book book-cream" style={{ height: '90px' }} />
          </div>
        </div>

        {/* Shelf Ledge 2: Contains books & swinging pendulum clock */}
        <div className="shelf-ledge">
          <div className="books-row">
            <div className="shelf-book book-maroon" style={{ height: '70px' }} />
            <div className="shelf-book book-green book-lean-right" style={{ height: '80px' }} />
          </div>

          {/* Animated Pendulum Grandfather Clock */}
          <div className="absolute left-3 bottom-3 flex flex-col items-center">
            <svg width="24" height="40" viewBox="0 0 24 40" className="drop-shadow-md">
              <rect x="2" y="2" width="20" height="36" fill="#4e342e" stroke="#2a1815" strokeWidth="1" rx="2" />
              <circle cx="12" cy="11" r="7" fill="#fff9e6" stroke="#2a1815" strokeWidth="1" />
              <circle cx="12" cy="11" r="5" fill="none" stroke="#ddd" strokeWidth="0.5" strokeDasharray="1 1" />
              <line x1="12" y1="11" x2="12" y2="7" stroke="#111" strokeWidth="1.2" />
              <line x1="12" y1="11" x2="15" y2="11" stroke="#111" strokeWidth="0.8" />
              {/* Swing */}
              <g className="clock-pendulum">
                <line x1="12" y1="19" x2="12" y2="31" stroke="#D4AF37" strokeWidth="1.5" />
                <circle cx="12" cy="31" r="2.5" fill="#D4AF37" />
              </g>
            </svg>
          </div>
        </div>

        {/* Shelf Ledge 3: Books stack */}
        <div className="shelf-ledge">
          <div className="books-row">
            <div className="shelf-book book-navy" style={{ height: '80px' }} />
            <div className="shelf-book book-cream" style={{ height: '65px' }} />
            <div className="shelf-book book-green" style={{ height: '75px' }} />
          </div>
        </div>
      </div>

      {/* Main Perspective Wrapper */}
      <div className="book-perspective">
        {!currentUser ? (
          <BookCover 
            onOpenBook={handleOpenBook}
            users={users}
            onRegisterUser={handleRegisterUser}
          />
        ) : currentUser.role === 'student' ? (
          <StudentDashboard
            user={currentUser}
            desks={desks}
            activeSession={activeSession}
            violations={violations}
            rewards={rewards}
            notifications={notifications.filter(n => n.user_id === currentUser.user_id)}
            onBookDesk={handleBookDesk}
            onReleaseDesk={handleReleaseDesk}
            onStartAway={handleStartAway}
            onReturnFromAway={handleReturnFromAway}
            onVerifyQR={handleVerifyQR}
            onLogout={handleLogout}
            recommendedDeskId={recommendedDeskId}
            hoardingScore={hoardingScore}
            riskLevel={riskLevel}
          />
        ) : (
          <AdminDashboard
            user={currentUser}
            desks={desks}
            users={users}
            violations={violations}
            notifications={notifications}
            onResetDesk={handleResetDesk}
            onSendWarning={handleSendWarning}
            onTriggerPresenceCheck={handleTriggerPresenceCheck}
            onClearViolation={handleClearViolation}
            onLogout={handleLogout}
          />
        )}
      </div>

      {/* POPUP INTERACTIVE STICKY: PRESENCE CHECK */}
      {(() => {
        if (!presenceCheck || !currentUser || currentUser.role !== 'student') return null;
        const targetDesk = desks.find(d => d.id === presenceCheck.deskId);
        if (!targetDesk || targetDesk.currentUserId !== currentUser.user_id) return null;

        return (
          <PresenceVerification
            deskId={presenceCheck.deskId}
            secondsLeft={presenceCheck.secondsLeft}
            onConfirmPresence={handleConfirmPresence}
            onReleaseDesk={(deskId) => {
              handleReleaseDesk(deskId);
            }}
          />
        );
      })()}

    </div>
  );
}
