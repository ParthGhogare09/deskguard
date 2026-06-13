import React, { useState } from 'react';
import { BookOpen, Compass } from 'lucide-react';
import AuthModal from './AuthModal';

export default function BookCover({ onOpenBook, users, onRegisterUser }) {
  const [isHovered, setIsHovered] = useState(false);
  const [transitionPhase, setTransitionPhase] = useState(null); // null, 'spin', 'zoom'
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authPortalRole, setAuthPortalRole] = useState('student');

  const handleStartOpening = (userId) => {
    // Spin closed book 360 degrees
    setTransitionPhase('spin');
    
    setTimeout(() => {
      onOpenBook(userId);
    }, 800); // Spin length
  };

  return (
    <div className="book-perspective">
      
      {/* 3D Hardcover Book Shell */}
      <div 
        className={`book-cover-container ${
          transitionPhase === 'spin' ? 'phase-spin' : ''
        }`}
        onMouseEnter={() => !transitionPhase && setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        style={{
          transform: !transitionPhase && isHovered 
            ? 'rotateY(-12deg) rotateX(6deg) translateY(-4px)' 
            : undefined
        }}
      >
        {/* FRONT OF COVER */}
        <div className="book-cover-front">
          {/* Gold Decorative Border Frame */}
          <div className="cover-gold-frame" />
          
          {/* Top Label */}
          <div className="cover-top-label select-none">
            <div style={{ width: '48px', height: '2px', backgroundColor: '#D4AF37', marginBottom: '8px' }} />
            <span className="text-[#D4AF37] font-serif uppercase tracking-widest text-[10px] font-bold">
              Digital Smart Library Book
            </span>
            <div style={{ width: '48px', height: '2px', backgroundColor: '#D4AF37', marginTop: '8px' }} />
          </div>

          {/* Book Title & Logo Section */}
          <div className="cover-content-section">
            
            {/* Giant Logo */}
            <div className="cover-logo">
              <BookOpen size={80} strokeWidth={1.5} />
            </div>
            
            {/* Massive Heading (Shiny Gold Color) */}
            <h1 className="cover-title select-none">
              DeskGuard
            </h1>
            
            <p className="cover-subtitle select-none">
              Library Seating & Anti-Hoarding
            </p>
          </div>

          {/* Symmetrical Buttons (Same Color, Side-by-Side Grid Layout) */}
          <div className="cover-buttons-container">
            <button 
              className="btn-gold font-bold"
              disabled={!!transitionPhase}
              onClick={() => {
                setAuthPortalRole('student');
                setShowAuthModal(true);
              }}
              style={{ padding: '12px 0', fontSize: '11px', textAlign: 'center' }}
            >
              Student Console
            </button>
            
            <button 
              className="btn-gold font-bold"
              disabled={!!transitionPhase}
              onClick={() => {
                setAuthPortalRole('librarian');
                setShowAuthModal(true);
              }}
              style={{ padding: '12px 0', fontSize: '11px', textAlign: 'center' }}
            >
              Librarian View
            </button>
          </div>

          {/* Footer Navigation Tip */}
          <div className="cover-footer select-none">
            <Compass size={10} className="text-[#D4AF37]" />
            <span>Select console to begin</span>
          </div>
        </div>

        {/* Protruding pages effect */}
        <div className="absolute right-[-6px] top-[12px] bottom-[12px] w-[6px] bg-[#f2f2f2] border-y border-r border-gray-400/25 rounded-r-md shadow-md z-[-1]" />
      </div>

      {/* Authentication Modal */}
      <AuthModal 
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        users={users}
        onRegisterUser={onRegisterUser}
        portalRole={authPortalRole}
        onLoginSuccess={(userId) => {
          setShowAuthModal(false);
          handleStartOpening(userId);
        }}
      />

    </div>
  );
}
