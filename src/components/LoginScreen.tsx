import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, X, Lock, Mail, Eye, EyeOff, AlertCircle, Key, ArrowRight, Sparkles } from 'lucide-react';

import { CurrentUser } from '../types';

interface LoginScreenProps {
  isDarkMode: boolean;
  onLoginSuccess: (user: CurrentUser) => void;
}

interface UserRecord {
  email: string;
  passwordHash: string;
  isTemporary: boolean;
}

// SHA-256 Hashing helper
async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  return hashHex;
}

export default function LoginScreen({ isDarkMode, onLoginSuccess }: LoginScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Password reset state
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Initialize simulated user database in localStorage
  useEffect(() => {
    const initializeDatabase = async () => {
      const dbStr = localStorage.getItem('weave_user_database');
      if (!dbStr) {
        // Pre-create some test accounts with encrypted password hashes
        const demoUsers: UserRecord[] = [
          {
            email: 'admin@example.com',
            passwordHash: await hashPassword('Temp123!'),
            isTemporary: true,
          },
          {
            email: 'user@example.com',
            passwordHash: await hashPassword('Temp123!'),
            isTemporary: true,
          },
          {
            email: 'tester@example.com',
            passwordHash: await hashPassword('WeaveRules2026!'),
            isTemporary: false,
          }
        ];
        localStorage.setItem('weave_user_database', JSON.stringify(demoUsers));
      }
    };
    initializeDatabase();
  }, []);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      // 1. Attempt Live API Login
      let apiUserPayload: any = null;
      let apiNetworkError: string | null = null;
      try {
        const response = await fetch('https://admin.weave.cleveradventure.com/api/desktop/authorize', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: email.trim(), password })
        });
        
        if (response.ok) {
          const data = await response.json();
          console.log('[DEBUG] Authentication response payload:', data);
          if (data.status === 'Authorized') {
            apiUserPayload = data;
          } else {
             // If the API explicitly returns a non-authorized status with a message
             if (data.message) {
               setError(data.message);
               setIsSubmitting(false);
               return;
             }
          }
        } else if (response.status === 401) {
          setError('Incorrect email or password.');
          setIsSubmitting(false);
          return;
        } else {
          apiNetworkError = `Server connection issue (${response.status}: ${response.statusText}).`;
        }
      } catch (apiErr: any) {
        console.warn("API login unavailable, processing via local simulator...", apiErr);
        apiNetworkError = "Network error. The authentication server is unreachable.";
      }

      const cleanEmail = email.toLowerCase().trim();

      if (apiUserPayload) {
         // API Login Succeeded
         const orgStatus = apiUserPayload.organization?.status;
         if (orgStatus === 'Suspended') {
           setError('Your organization account has been suspended.');
           setIsSubmitting(false);
           return;
         }

         if (apiUserPayload.user?.isPasswordTemporary) {
           setError(null);
           setResetEmail(cleanEmail);
           setShowResetModal(true);
           setIsSubmitting(false);
           return;
         }

         const finalUser: CurrentUser = {
           email: apiUserPayload.user?.email || cleanEmail,
           firstName: apiUserPayload.user?.firstName || '',
           lastName: apiUserPayload.user?.lastName || '',
           role: apiUserPayload.user?.role || 'Designer',
           apiKey: apiUserPayload.apiKey || apiUserPayload.token || apiUserPayload.user?.apiKey || apiUserPayload.user?.token || '',
           avatarUrl: apiUserPayload.user?.avatarUrl || undefined,
           organization: apiUserPayload.organization,
           license: apiUserPayload.license
         };

         localStorage.setItem('weave_user_session', JSON.stringify(finalUser));
         onLoginSuccess(finalUser);
         return;
      }

      // 2. Fallback to simulated db for UI testing (including temporary password flow)
      const dbStr = localStorage.getItem('weave_user_database');
      const users: UserRecord[] = dbStr ? JSON.parse(dbStr) : [];
      
      const user = users.find(u => u.email.toLowerCase() === cleanEmail);
      if (!user) {
        if (apiNetworkError) {
          setError(`Authentication failed: ${apiNetworkError}`);
        } else {
          setError('Incorrect email or password.');
        }
        setIsSubmitting(false);
        return;
      }

      // Hash entered password to compare
      const enteredHash = await hashPassword(password);
      if (enteredHash !== user.passwordHash) {
        setError('Incorrect email or password.');
        setIsSubmitting(false);
        return;
      }

      // Credentials are correct!
      // Check if temporary password needs to be changed
      if (user.isTemporary) {
        setError(null);
        setResetEmail(user.email);
        setShowResetModal(true);
        setIsSubmitting(false);
      } else {
        // Success
        const mockUser: CurrentUser = {
           email: user.email,
           firstName: 'Test',
           lastName: 'User',
           role: 'Owner',
           apiKey: 'WEAVE-MOCK-TOKEN',
           organization: { id: 'org_mock', name: 'Mock Org', domain: 'mock.com', status: 'Active' }
        };
        localStorage.setItem('weave_user_session', JSON.stringify(mockUser));
        onLoginSuccess(mockUser);
      }
    } catch (err) {
      console.error(err);
      setError('An error occurred during authentication.');
      setIsSubmitting(false);
    }
  };

  const handlePasswordResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!allRequirementsMet) return;
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      // 1. Attempt Live API Password Reset
      let apiSuccess = false;
      let apiNetworkError: string | null = null;
      try {
        const response = await fetch('https://admin.weave.cleveradventure.com/api/users/change-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: resetEmail, password, newPassword, oldPassword: password })
        });
        
        if (response.ok) {
          apiSuccess = true;
        } else {
           const data = await response.json().catch(() => null);
           if (data && data.message) {
             setError(data.message);
             return;
           } else {
             apiNetworkError = `Server connection issue (${response.status}: ${response.statusText}).`;
           }
        }
      } catch (apiErr: any) {
        console.warn("API password reset unavailable, processing via local simulator...", apiErr);
        apiNetworkError = "Network error. The authentication server is unreachable.";
      }

      if (apiSuccess) {
          setShowResetModal(false);
          setPassword('');
          setNewPassword('');
          setConfirmPassword('');
          setError(null);
          setSuccessMessage('Password changed successfully! Please log in with your new password.');
          return;
      }

      // 2. Fallback to simulated db
      const dbStr = localStorage.getItem('weave_user_database');
      const users: UserRecord[] = dbStr ? JSON.parse(dbStr) : [];
      
      const userIndex = users.findIndex(u => u.email.toLowerCase() === resetEmail.toLowerCase());
      if (userIndex === -1) {
        if (apiNetworkError) {
          setError(`Action failed: ${apiNetworkError}`);
        } else {
          setError('User not found.');
        }
        return;
      }

      const newHash = await hashPassword(newPassword);
      users[userIndex].passwordHash = newHash;
      users[userIndex].isTemporary = false;

      // Save encrypted update to the simulated db
      localStorage.setItem('weave_user_database', JSON.stringify(users));

      // Reset states and force user to log in again
      setShowResetModal(false);
      setPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setError(null);
      setSuccessMessage('Password changed successfully! Please log in with your new password.');
    } catch (err) {
      console.error(err);
      setError('Unable to securely update your password.');
    }
  };

  // Password Requirements list & tests
  const requirements = [
    { id: 'length', text: 'At least 8 characters long', met: newPassword.length >= 8 },
    { id: 'upper', text: 'At least one uppercase letter (A-Z)', met: /[A-Z]/.test(newPassword) },
    { id: 'lower', text: 'At least one lowercase letter (a-z)', met: /[a-z]/.test(newPassword) },
    { id: 'number', text: 'At least one number (0-9)', met: /\d/.test(newPassword) },
    { id: 'special', text: 'At least one special symbol (!@#$%^&*, etc.)', met: /[^A-Za-z0-9]/.test(newPassword) }
  ];

  const allRequirementsMet = requirements.every(req => req.met);

  return (
    <div className={`fixed inset-0 z-[250] flex items-center justify-center p-6 overflow-y-auto ${
      isDarkMode 
        ? 'bg-gradient-to-br from-[#0F1015] via-[#151622] to-[#1C162E]' 
        : 'bg-gradient-to-br from-[#F5F6FC] via-[#EFF1FB] to-[#E6E8F5]'
    }`}>
      {/* Decorative Fireflies background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-40">
        <div className="absolute top-[20%] left-[10%] w-72 h-72 rounded-full bg-[#8039FA]/10 blur-[120px] animate-pulse" />
        <div className="absolute bottom-[30%] right-[10%] w-96 h-96 rounded-full bg-[#18A6D4]/10 blur-[150px] animate-pulse" />
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 15 }} 
        animate={{ opacity: 1, scale: 1, y: 0 }} 
        transition={{ duration: 0.5, ease: 'easeOut' }} 
        className={`relative z-10 w-full max-w-[480px] p-8 md:p-10 rounded-2xl shadow-2xl border flex flex-col items-center ${
          isDarkMode ? 'bg-[#1C1C1E] border-[#2C2C2E]' : 'bg-white border-slate-100'
        }`}
      >
        <img 
          src={isDarkMode ? "/weave-full-logo-dark-theme.png" : "/weave-full-logo-light-theme.png"} 
          alt="Weave Logo" 
          className="w-full h-auto max-w-[260px] object-contain mb-8" 
          referrerPolicy="no-referrer" 
        />

        <div className="text-center w-full mb-6">
          <h1 className={`text-2xl font-black tracking-tight mb-2 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
            Secure Login
          </h1>
          <p className={`text-sm leading-relaxed ${isDarkMode ? 'text-[#AAA]' : 'text-slate-500'}`}>
            Please authenticate to access the Weave Editor.
          </p>
        </div>

        {/* Top Notification Banner */}
        <AnimatePresence mode="wait">
          {error && !showResetModal && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -10 }} 
              className="w-full p-4 mb-4 rounded-xl flex items-start gap-3 bg-[#FF5252]/10 border border-[#FF5252]/30 text-[#FF5252]"
            >
              <AlertCircle className="size-5 shrink-0 mt-0.5" />
              <span className="text-xs font-semibold leading-relaxed">{error}</span>
            </motion.div>
          )}

          {successMessage && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -10 }} 
              className="w-full p-4 mb-4 rounded-xl flex items-start gap-3 bg-[#4CAF50]/10 border border-[#4CAF50]/30 text-[#4CAF50]"
            >
              <Check className="size-5 shrink-0 mt-0.5" />
              <span className="text-xs font-semibold leading-relaxed">{successMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Login Form */}
        <form onSubmit={handleLoginSubmit} className="w-full space-y-5">
          <div className="space-y-2 text-start">
            <label className={`text-[10px] font-black uppercase tracking-wider ${isDarkMode ? 'text-gray-400' : 'text-slate-500'}`}>
              Email Address
            </label>
            <div className="relative">
              <Mail className={`absolute left-4 top-3.5 size-4 ${isDarkMode ? 'text-gray-500' : 'text-slate-400'}`} />
              <input 
                type="email" 
                autoComplete="email"
                required
                placeholder="you@company.com" 
                value={email}
                onChange={e => { setEmail(e.target.value); setError(null); setSuccessMessage(null); }}
                className={`w-full py-3.5 pl-12 pr-4 rounded-xl border text-sm transition-all outline-none ${
                  isDarkMode 
                    ? 'bg-[#121215] border-[#2C2C2E] text-white focus:border-[#8039FA]' 
                    : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-[#18A6D4]'
                }`}
              />
            </div>
          </div>

          <div className="space-y-2 text-start">
            <label className={`text-[10px] font-black uppercase tracking-wider ${isDarkMode ? 'text-gray-400' : 'text-slate-500'}`}>
              Password
            </label>
            <div className="relative">
              <Lock className={`absolute left-4 top-3.5 size-4 ${isDarkMode ? 'text-gray-500' : 'text-slate-400'}`} />
              <input 
                type={showPassword ? 'text' : 'password'} 
                required
                placeholder="••••••••••••" 
                value={password}
                onChange={e => { setPassword(e.target.value); setError(null); }}
                className={`w-full py-3.5 pl-12 pr-12 rounded-xl border text-sm transition-all outline-none ${
                  isDarkMode 
                    ? 'bg-[#121215] border-[#2C2C2E] text-white focus:border-[#8039FA]' 
                    : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-[#18A6D4]'
                }`}
              />
              <button 
                type="button" 
                onClick={() => setShowPassword(!showPassword)}
                className={`absolute right-4 top-3.5 transition-colors ${
                  isDarkMode ? 'text-gray-500 hover:text-white' : 'text-slate-400 hover:text-slate-800'
                }`}
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </div>

          {/* Secure interactive button - white text on purple as explicitly requested */}
          <button 
            type="submit" 
            disabled={isSubmitting}
            className="w-full py-3.5 px-6 rounded-xl bg-[#8039FA] text-white font-bold text-xs uppercase tracking-wider hover:bg-[#9049FF] hover:brightness-110 active:scale-[0.98] transition-all shadow-lg flex items-center justify-center gap-2"
          >
            {isSubmitting ? 'Authenticating...' : <>Sign In <ArrowRight className="size-4" /></>}
          </button>
        </form>

        {/* Hint Badge for Evaluation / Demonstration */}
        <div className={`mt-8 p-4 rounded-xl border text-start w-full leading-relaxed ${
          isDarkMode ? 'bg-[#121215] border-[#2C2C2E]' : 'bg-slate-50 border-slate-200'
        }`}>
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="size-4 text-[#8039FA]" />
            <h4 className={`text-[10px] font-black uppercase tracking-wider ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
              DEMO CREDENTIALS Flow
            </h4>
          </div>
          <p className={`text-[11px] mb-2 ${isDarkMode ? 'text-[#AAA]' : 'text-slate-600'}`}>
            Use one of these options to test the experience:
          </p>
          <div className="space-y-1 text-[11px] font-mono leading-tight">
            <div>
              <span className="font-bold text-[#8039FA]">Temporary (Triggers Reset):</span>
              <br />
              <span className={isDarkMode ? 'text-gray-400' : 'text-slate-600'}>Email:</span> admin@example.com
              <br />
              <span className={isDarkMode ? 'text-gray-400' : 'text-slate-600'}>Pass:</span> Temp123!
            </div>
            <div className="pt-1.5">
              <span className="font-bold text-[#18A6D4]">Permanent (Bypasses Reset):</span>
              <br />
              <span className={isDarkMode ? 'text-gray-400' : 'text-slate-600'}>Email:</span> tester@example.com
              <br />
              <span className={isDarkMode ? 'text-gray-400' : 'text-slate-600'}>Pass:</span> WeaveRules2026!
            </div>
          </div>
        </div>
      </motion.div>

      {/* Change Password Modal (Shown over Login) */}
      <AnimatePresence>
        {showResetModal && (
          <div className={`fixed inset-0 z-[300] backdrop-blur-xl flex items-center justify-center p-4 ${
            isDarkMode ? 'bg-black/80' : 'bg-[#E6E7EB]/80'
          }`}>
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }} 
              animate={{ opacity: 1, scale: 1, y: 0 }} 
              exit={{ opacity: 0, scale: 0.95, y: 20 }} 
              transition={{ duration: 0.25 }} 
              className={`relative z-[2] w-full max-w-[540px] p-8 md:p-10 rounded-2xl shadow-2xl border flex flex-col ${
                isDarkMode ? 'bg-[#1C1C1E] border-[#2C2C2E]' : 'bg-white border-gray-100 text-gray-900'
              }`}
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className={`p-2.5 rounded-xl ${isDarkMode ? 'bg-[#2C2C2E] text-[#8039FA]' : 'bg-[#E6E7EB] text-[#18A6D4]'}`}>
                  <Key className="size-6" />
                </div>
                <div>
                  <h1 className={`text-xl font-black tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                    Setup Permanent Password
                  </h1>
                  <p className={`text-xs ${isDarkMode ? 'text-[#AAA]' : 'text-slate-500'}`}>
                    Account: {resetEmail}
                  </p>
                </div>
              </div>

              <p className={`text-xs leading-relaxed mb-6 ${isDarkMode ? 'text-gray-400' : 'text-slate-600'}`}>
                You are currently using a temporary password. For security reasons, you must set a permanent password before continuing.
              </p>

              {error && (
                <div className="w-full p-4 mb-4 rounded-xl flex items-start gap-3 bg-[#FF5252]/10 border border-[#FF5252]/30 text-[#FF5252]">
                  <AlertCircle className="size-5 shrink-0 mt-0.5" />
                  <span className="text-xs font-semibold leading-relaxed">{error}</span>
                </div>
              )}

              <form onSubmit={handlePasswordResetSubmit} className="space-y-4">
                <div className="space-y-1.5 text-start">
                  <label className={`text-[10px] font-black uppercase tracking-wider ${isDarkMode ? 'text-gray-400' : 'text-slate-500'}`}>
                    New Permanent Password
                  </label>
                  <div className="relative">
                    <Lock className={`absolute left-4 top-3 size-4 ${isDarkMode ? 'text-gray-500' : 'text-slate-400'}`} />
                    <input 
                      type={showNewPassword ? 'text' : 'password'} 
                      required
                      placeholder="••••••••••••" 
                      value={newPassword}
                      onChange={e => setNewPassword(e.target.value)}
                      className={`w-full py-2.5 pl-11 pr-11 rounded-xl border text-sm transition-all outline-none ${
                        isDarkMode 
                          ? 'bg-[#121215] border-[#2C2C2E] text-white focus:border-[#8039FA]' 
                          : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-[#18A6D4]'
                      }`}
                    />
                    <button 
                      type="button" 
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-4 top-3 test-gray-400 hover:text-white"
                    >
                      {showNewPassword ? <EyeOff className="size-4 text-gray-500" /> : <Eye className="size-4 text-gray-500" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5 text-start">
                  <label className={`text-[10px] font-black uppercase tracking-wider ${isDarkMode ? 'text-gray-400' : 'text-slate-500'}`}>
                    Confirm Permanent Password
                  </label>
                  <div className="relative">
                    <Lock className={`absolute left-4 top-3 size-4 ${isDarkMode ? 'text-gray-500' : 'text-slate-400'}`} />
                    <input 
                      type={showConfirmPassword ? 'text' : 'password'} 
                      required
                      placeholder="••••••••••••" 
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
                      className={`w-full py-2.5 pl-11 pr-11 rounded-xl border text-sm transition-all outline-none ${
                        isDarkMode 
                          ? 'bg-[#121215] border-[#2C2C2E] text-white focus:border-[#8039FA]' 
                          : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-[#18A6D4]'
                      }`}
                    />
                    <button 
                      type="button" 
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-4 top-3 text-gray-400 hover:text-white"
                    >
                      {showConfirmPassword ? <EyeOff className="size-4 text-gray-500" /> : <Eye className="size-4 text-gray-500" />}
                    </button>
                  </div>
                </div>

                {/* Requirements Checklist with red Xs and green checkmarks */}
                <div className={`p-4 rounded-xl border ${isDarkMode ? 'bg-[#121215] border-[#2C2C2E]' : 'bg-slate-50 border-slate-200'}`}>
                  <h4 className={`text-[10px] font-black uppercase tracking-wider mb-3 ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                    Password Requirements
                  </h4>
                  <ul className="space-y-2">
                    {requirements.map(req => (
                      <li key={req.id} className="flex items-center gap-2 text-xs">
                        {req.met ? (
                          <div className="p-0.5 rounded-full bg-[#4CAF50]/15 text-[#4CAF50]">
                            <Check className="size-3.5 stroke-[3]" />
                          </div>
                        ) : (
                          <div className="p-0.5 rounded-full bg-[#FF5252]/15 text-[#FF5252]">
                            <X className="size-3.5 stroke-[3]" />
                          </div>
                        )}
                        <span className={`${
                          req.met 
                            ? (isDarkMode ? 'text-gray-300' : 'text-slate-800') 
                            : (isDarkMode ? 'text-gray-500' : 'text-slate-400')
                        } font-medium`}>
                          {req.text}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex gap-3 pt-2">
                  <button 
                    type="button"
                    onClick={() => {
                      setShowResetModal(false);
                      setError(null);
                    }}
                    className={`flex-1 py-3 px-4 rounded-xl text-xs font-bold uppercase tracking-wider transition-all border ${
                      isDarkMode 
                        ? 'border-[#2C2C2E] text-gray-300 hover:bg-white/5 hover:text-white' 
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    Cancel
                  </button>
                  
                  {/* Save Password button - white text on purple as requested */}
                  <button 
                    type="submit" 
                    disabled={!allRequirementsMet || newPassword !== confirmPassword}
                    className={`flex-1 py-3 px-4 rounded-xl font-bold text-xs uppercase tracking-wider transition-all shadow-md ${
                      allRequirementsMet && newPassword === confirmPassword
                        ? 'bg-[#8039FA] text-white hover:bg-[#9049FF] hover:brightness-110 active:scale-[0.98]' 
                        : 'bg-zinc-700 text-zinc-400 cursor-not-allowed opacity-50'
                    }`}
                  >
                    Save Password
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
