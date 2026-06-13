import React, { useState } from 'react';
import { X, Mail, Lock, User, ArrowLeft, GraduationCap, Shield, AlertCircle, CheckCircle2 } from 'lucide-react';
import api from '../api';

export default function AuthModal({ isOpen, onClose, users, onRegisterUser, onLoginSuccess, portalRole }) {
  const [view, setView] = useState('login'); // 'login', 'signup', 'forgot'
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form states
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupDept, setSignupDept] = useState('Computer Science');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupConfirmPassword, setSignupConfirmPassword] = useState('');

  const [resetEmail, setResetEmail] = useState('');

  if (!isOpen) return null;

  const resetMessages = () => {
    setError('');
    setSuccess('');
  };

  const handleSwitchView = (newView) => {
    setView(newView);
    resetMessages();
  };

  // Login handler
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    resetMessages();

    if (!loginEmail || !loginPassword) {
      setError('Please fill in all fields.');
      return;
    }

    try {
      const res = await api.login(loginEmail, loginPassword, portalRole);
      onLoginSuccess(res.user_id);
    } catch (err) {
      setError(err.message || 'Login failed.');
    }
  };

  // Signup handler (only used for students)
  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    resetMessages();

    if (!signupName || !signupEmail || !signupPassword || !signupConfirmPassword) {
      setError('Please fill in all fields.');
      return;
    }

    if (signupPassword !== signupConfirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (signupPassword.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    try {
      const res = await api.register(signupName, signupEmail, signupDept, signupPassword);
      setSuccess('Account created successfully! Logging you in...');
      onRegisterUser(res.user_id);
      
      // Auto login after 1.5s
      setTimeout(() => {
        onLoginSuccess(res.user_id);
      }, 1500);
    } catch (err) {
      setError(err.message || 'Signup failed.');
    }
  };

  // Forgot password handler
  const handleForgotSubmit = (e) => {
    e.preventDefault();
    resetMessages();

    if (!resetEmail) {
      setError('Please enter your email address.');
      return;
    }

    const emailExists = Object.values(users).some(
      u => u.email.toLowerCase() === resetEmail.toLowerCase() && u.role === portalRole
    );

    if (!emailExists) {
      setError(`No ${portalRole} account found with that email address.`);
      return;
    }

    setSuccess(`A password reset link has been simulated and sent to ${resetEmail}!`);
    setResetEmail('');
  };

  const isStudent = portalRole === 'student';

  return (
    <div className="auth-modal-backdrop">
      
      {/* Modal Card */}
      <div className="auth-modal-card">
        
        {/* Vintage gold decorative frame internally */}
        <div className="absolute top-2 bottom-2 left-2 right-2 border border-[#D4AF37]/35 rounded-lg pointer-events-none" />
        <div className="absolute top-3 bottom-3 left-3 right-3 border border-dashed border-[#D4AF37]/25 rounded pointer-events-none" />

        {/* Header Ribbon */}
        <div className="auth-modal-header" style={{ backgroundColor: isStudent ? 'var(--library-green)' : 'var(--walnut-brown)' }}>
          <div className="flex items-center gap-3">
            {isStudent ? (
              <GraduationCap className="text-[#D4AF37] w-7 h-7 filter drop-shadow-md" />
            ) : (
              <Shield className="text-[#D4AF37] w-7 h-7 filter drop-shadow-md" />
            )}
            <div>
              <h2 className="text-lg font-bold tracking-wider uppercase font-serif text-[#D4AF37] mb-0" style={{ margin: 0 }}>
                {isStudent
                  ? (view === 'login' ? 'Student Console' : view === 'signup' ? 'Create Account' : 'Account Recovery')
                  : (view === 'login' ? 'Librarian Console' : 'Account Recovery')
                }
              </h2>
              <p className="text-[10px] uppercase tracking-widest text-[#EADBC8]/70" style={{ margin: 0 }}>
                {isStudent ? 'DeskGuard Access Portal' : 'DeskGuard Admin Console'}
              </p>
            </div>
          </div>
          
          <button 
            onClick={onClose}
            className="text-[#EADBC8] hover:text-[#D4AF37] transition-colors duration-200 p-1 hover:bg-[#143528]/50 rounded-full"
            style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body Scrollable Area */}
        <div className="auth-modal-body">
          
          {/* Alerts */}
          {error && (
            <div className="auth-alert-error">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="auth-alert-success">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
              <span>{success}</span>
            </div>
          )}

          {/* VIEW: LOGIN */}
          {view === 'login' && (
            <form onSubmit={handleLoginSubmit} className="flex flex-col gap-4">
              <div className="auth-input-group">
                <label className="auth-input-label">Username or Email</label>
                <div className="auth-input-wrapper">
                  <span className="auth-input-icon">
                    <User className="w-4 h-4" />
                  </span>
                  <input 
                    type="text" 
                    placeholder={isStudent ? "e.g., parth or alice@library.edu" : "e.g., admin or dewey@library.edu"} 
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="auth-input"
                  />
                </div>
              </div>

              <div className="auth-input-group">
                <div className="auth-input-label-row">
                  <label className="auth-input-label">Password</label>
                  <button 
                    type="button" 
                    onClick={() => handleSwitchView('forgot')} 
                    className="auth-link"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="auth-input-wrapper">
                  <span className="auth-input-icon">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input 
                    type="password" 
                    placeholder="Enter password" 
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="auth-input"
                  />
                </div>
              </div>

              <button 
                type="submit" 
                className="btn-gold font-bold w-full mt-2"
                style={{ padding: '10px 0', fontSize: '11px', textAlign: 'center' }}
              >
                {isStudent ? 'Access Student Console' : 'Access Librarian View'}
              </button>

              {isStudent && (
                <div className="auth-footer">
                  <span>Don't have an account? </span>
                  <button 
                    type="button" 
                    onClick={() => handleSwitchView('signup')} 
                    className="auth-link font-bold text-[#1F4D3A]"
                  >
                    Create Account
                  </button>
                </div>
              )}
            </form>
          )}

          {/* VIEW: SIGNUP (Student Only) */}
          {view === 'signup' && isStudent && (
            <form onSubmit={handleSignupSubmit} className="flex flex-col gap-4">
              <div className="auth-input-group">
                <label className="auth-input-label">Full Name</label>
                <div className="auth-input-wrapper">
                  <span className="auth-input-icon">
                    <User className="w-4 h-4" />
                  </span>
                  <input 
                    type="text" 
                    placeholder="e.g., Alice Smith" 
                    value={signupName}
                    onChange={(e) => setSignupName(e.target.value)}
                    className="auth-input"
                  />
                </div>
              </div>

              <div className="auth-input-group">
                <label className="auth-input-label">Email Address</label>
                <div className="auth-input-wrapper">
                  <span className="auth-input-icon">
                    <Mail className="w-4 h-4" />
                  </span>
                  <input 
                    type="email" 
                    placeholder="e.g., alice@library.edu" 
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                    className="auth-input"
                  />
                </div>
              </div>

              <div className="auth-input-group">
                <label className="auth-input-label">Department / Major</label>
                <div className="auth-input-wrapper">
                  <span className="auth-input-icon">
                    <GraduationCap className="w-4 h-4" />
                  </span>
                  <select 
                    value={signupDept}
                    onChange={(e) => setSignupDept(e.target.value)}
                    className="auth-select"
                  >
                    <option value="Computer Science">Computer Science</option>
                    <option value="Biology">Biology</option>
                    <option value="Economics">Economics</option>
                    <option value="Mechanical Eng">Mechanical Eng</option>
                    <option value="Literature">Literature</option>
                    <option value="Mathematics">Mathematics</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="auth-input-group">
                  <label className="auth-input-label">Password</label>
                  <input 
                    type="password" 
                    placeholder="Min 6 chars" 
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    className="auth-input"
                    style={{ paddingLeft: '12px' }}
                  />
                </div>
                
                <div className="auth-input-group">
                  <label className="auth-input-label">Confirm Password</label>
                  <input 
                    type="password" 
                    placeholder="Repeat password" 
                    value={signupConfirmPassword}
                    onChange={(e) => setSignupConfirmPassword(e.target.value)}
                    className="auth-input"
                    style={{ paddingLeft: '12px' }}
                  />
                </div>
              </div>

              <button 
                type="submit" 
                className="btn-gold font-bold w-full mt-2"
                style={{ padding: '10px 0', fontSize: '11px', textAlign: 'center' }}
              >
                Register & Check In
              </button>

              <div className="auth-footer text-center">
                <button 
                  type="button" 
                  onClick={() => handleSwitchView('login')} 
                  className="auth-link font-bold inline-flex items-center gap-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to Log In
                </button>
              </div>
            </form>
          )}

          {/* VIEW: FORGOT PASSWORD */}
          {view === 'forgot' && (
            <form onSubmit={handleForgotSubmit} className="flex flex-col gap-4">
              <div style={{ textAlign: 'center', marginBottom: '8px' }}>
                <p className="text-xs text-[#5D4037]" style={{ lineHeight: '1.45', margin: 0 }}>
                  Enter your registered {portalRole} email address, and we will send you simulated instructions to reset your password.
                </p>
              </div>

              <div className="auth-input-group">
                <label className="auth-input-label">Registered Email</label>
                <div className="auth-input-wrapper">
                  <span className="auth-input-icon">
                    <Mail className="w-4 h-4" />
                  </span>
                  <input 
                    type="email" 
                    placeholder={isStudent ? "e.g., alice@library.edu" : "e.g., dewey@library.edu"} 
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    className="auth-input"
                  />
                </div>
              </div>

              <button 
                type="submit" 
                className="btn-gold font-bold w-full mt-2"
                style={{ padding: '10px 0', fontSize: '11px', textAlign: 'center' }}
              >
                Send Recovery Email
              </button>

              <div className="auth-footer text-center">
                <button 
                  type="button" 
                  onClick={() => handleSwitchView('login')} 
                  className="auth-link font-bold inline-flex items-center gap-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to Log In
                </button>
              </div>
            </form>
          )}

        </div>
      </div>
    </div>
  );
}
