'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { User, Mail, ArrowRight, CheckCircle2, Shield, Sparkles, Lock, Eye, EyeOff, KeyRound } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export default function CustomerLoginPage() {
  const router = useRouter();
  const { loginCustomer, loginDemoCustomer, loginWithGoogleFirebase } = useApp();

  const [loginMethod, setLoginMethod] = useState<'PASSWORD' | 'OTP'>('PASSWORD');
  const [email, setEmail] = useState('demo@rohitroyal.com');
  const [password, setPassword] = useState('Password@123');
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('Demo VIP Guest');
  const [isOtpMode, setIsOtpMode] = useState(false);
  const [otp, setOtp] = useState('8899');
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    try {
      const ok = await loginWithGoogleFirebase();
      if (ok) {
        router.push('/');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleDemoSignIn = () => {
    loginDemoCustomer();
    router.push('/');
  };

  const handlePasswordSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setIsLoading(true);
    setTimeout(() => {
      loginCustomer(email);
      router.push('/');
    }, 400);
  };

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setIsOtpMode(true);
    }, 500);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      loginCustomer(email);
      router.push('/');
    }, 500);
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full space-y-7">
        
        {/* Brand Header */}
        <div className="text-center space-y-3">
          <div className="relative w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-[#00D2FF] to-[#0055FF] p-0.5 shadow-2xl shadow-[#0066FF]/30 flex items-center justify-center">
            <div className="w-full h-full bg-[#050B14] light:bg-white rounded-[14px] flex items-center justify-center p-2">
              <Image
                src="/logo.png"
                alt="RohitRoyal Saloon Crest"
                width={48}
                height={48}
                className="object-contain drop-shadow-[0_4px_12px_rgba(0,210,255,0.4)]"
                priority
              />
            </div>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white light:text-slate-900 tracking-tight">
            Privilege Club Access
          </h1>
          <p className="text-xs text-gray-400 light:text-slate-500">
            Sign in to manage appointments, private suites, and verified payments
          </p>
        </div>

        {/* Card */}
        <div className="biz-glass-panel rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl border border-[#00D2FF]/20 light:border-slate-200">
          
          {/* ⚡ Instant 1-Click Demo Login Banner */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-[#C2185B]/25 via-pink-900/20 to-amber-500/20 border border-[#C2185B]/50 text-left space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-black tracking-wider uppercase text-amber-300">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                1-Click Demo Testing ID
              </span>
              <span className="text-[10px] bg-amber-400/20 text-amber-300 border border-amber-400/30 font-bold px-2 py-0.5 rounded-full">
                Public Test
              </span>
            </div>
            <div className="text-[11px] text-gray-200 space-y-0.5">
              <p>• <strong>User ID:</strong> demo@rohitroyal.com</p>
              <p>• <strong>Password:</strong> Password@123</p>
            </div>
            <button
              type="button"
              onClick={handleDemoSignIn}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#E91E63] via-[#C2185B] to-[#880E4F] hover:from-[#C2185B] hover:to-[#880E4F] text-white font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-[#C2185B]/30 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              <User className="w-3.5 h-3.5 text-[#E0F2FE]" />
              <span>Instant 1-Click Demo Login</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Primary Action: Firebase Google Sign-In */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={isGoogleLoading}
            className="w-full py-3 px-4 rounded-2xl bg-[#0B172B] light:bg-white border border-[#183159] light:border-slate-300 text-white light:text-slate-800 text-xs font-bold hover:border-[#00D2FF] light:hover:border-blue-500 transition-all flex items-center justify-center gap-3 shadow-md hover:scale-[1.01] active:scale-[0.99] group"
          >
            {/* Google Colorful G Icon */}
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>{isGoogleLoading ? 'Connecting to Firebase Google Auth...' : 'Continue with Google'}</span>
          </button>

          {/* Login Method Toggle: Password vs OTP */}
          <div className="grid grid-cols-2 p-1 bg-[#09121F] light:bg-slate-100 rounded-xl border border-white/10 light:border-slate-300 text-xs font-bold">
            <button
              type="button"
              onClick={() => setLoginMethod('PASSWORD')}
              className={`py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                loginMethod === 'PASSWORD'
                  ? 'bg-gradient-to-r from-[#00D2FF] to-[#0066FF] text-white shadow-md'
                  : 'text-gray-400 light:text-slate-600 hover:text-white'
              }`}
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Password Login</span>
            </button>
            <button
              type="button"
              onClick={() => setLoginMethod('OTP')}
              className={`py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                loginMethod === 'OTP'
                  ? 'bg-gradient-to-r from-[#00D2FF] to-[#0066FF] text-white shadow-md'
                  : 'text-gray-400 light:text-slate-600 hover:text-white'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span>OTP Verification</span>
            </button>
          </div>

          {/* Form 1: Password Login */}
          {loginMethod === 'PASSWORD' && (
            <form onSubmit={handlePasswordSignIn} className="space-y-4 text-xs">
              <div>
                <label className="block text-gray-300 light:text-slate-700 font-semibold mb-1.5">
                  Email Address / User ID
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="demo@rohitroyal.com"
                    className="w-full pl-10 pr-4 py-2.5 bg-[#0A1322] light:bg-slate-50 border border-[#162744] light:border-slate-300 rounded-xl text-white light:text-slate-900 focus:outline-none focus:border-[#00D2FF] transition-all"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-gray-300 light:text-slate-700 font-semibold">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setEmail('demo@rohitroyal.com');
                      setPassword('Password@123');
                    }}
                    className="text-[10px] text-amber-400 hover:underline font-bold"
                  >
                    Auto-Fill Test Creds
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="Password@123"
                    className="w-full pl-10 pr-10 py-2.5 bg-[#0A1322] light:bg-slate-50 border border-[#162744] light:border-slate-300 rounded-xl text-white light:text-slate-900 focus:outline-none focus:border-[#00D2FF] transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3 text-gray-400 hover:text-white"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 rounded-full bg-gradient-to-r from-[#00D2FF] via-[#0088FF] to-[#0055FF] text-white font-extrabold text-xs uppercase tracking-wider hover:opacity-95 shadow-lg shadow-[#0066FF]/40 transition-all flex items-center justify-center gap-2 mt-2"
              >
                {isLoading ? (
                  <span>Signing In...</span>
                ) : (
                  <>
                    <span>Sign In to VIP Account</span>
                    <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* Form 2: OTP Login */}
          {loginMethod === 'OTP' && (
            <>
              {!isOtpMode ? (
                <form onSubmit={handleSendOtp} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-gray-300 light:text-slate-700 font-semibold mb-1.5">
                      Your Full Name
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        placeholder="e.g. Demo VIP Guest"
                        className="w-full pl-10 pr-4 py-2.5 bg-[#0A1322] light:bg-slate-50 border border-[#162744] light:border-slate-300 rounded-xl text-white light:text-slate-900 focus:outline-none focus:border-[#00D2FF] transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-gray-300 light:text-slate-700 font-semibold mb-1.5">
                      Email Address / Mobile Number
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        placeholder="demo@rohitroyal.com"
                        className="w-full pl-10 pr-4 py-2.5 bg-[#0A1322] light:bg-slate-50 border border-[#162744] light:border-slate-300 rounded-xl text-white light:text-slate-900 focus:outline-none focus:border-[#00D2FF] transition-all"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-3.5 rounded-full bg-gradient-to-r from-[#00D2FF] via-[#0088FF] to-[#0055FF] text-white font-extrabold text-xs uppercase tracking-wider hover:opacity-95 shadow-lg shadow-[#0066FF]/40 transition-all flex items-center justify-center gap-2 mt-2"
                  >
                    {isLoading ? (
                      <span>Sending Verification Code...</span>
                    ) : (
                      <>
                        <span>Proceed with OTP Verification</span>
                        <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                      </>
                    )}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-4 text-xs">
                  <div className="p-3 bg-[#0066FF]/15 light:bg-blue-50 border border-[#00D2FF]/40 light:border-blue-200 rounded-xl text-[#00D2FF] light:text-blue-700 text-[11px] flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#00D2FF] shrink-0" />
                    <span>Verification code sent to <strong>{email}</strong> (Demo OTP: 8899)</span>
                  </div>

                  <div>
                    <label className="block text-gray-300 light:text-slate-700 font-semibold mb-1.5">
                      Enter 4-Digit OTP
                    </label>
                    <input
                      type="text"
                      maxLength={4}
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      required
                      placeholder="8899"
                      className="w-full text-center tracking-[0.5em] text-lg font-bold py-2.5 bg-[#0A1322] light:bg-slate-50 border border-[#162744] light:border-slate-300 rounded-xl text-white light:text-slate-900 focus:outline-none focus:border-[#00D2FF]"
                    />
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="flex-1 py-3 rounded-full bg-gradient-to-r from-[#00D2FF] via-[#0088FF] to-[#0055FF] text-white font-extrabold text-xs uppercase tracking-wider hover:opacity-95 shadow-lg transition-all"
                    >
                      {isLoading ? 'Confirming...' : 'Verify & Enter Profile'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsOtpMode(false)}
                      className="px-5 py-3 rounded-full bg-[#0A1322] light:bg-slate-100 border border-[#162744] light:border-slate-300 text-gray-300 light:text-slate-700 text-xs font-semibold"
                    >
                      Back
                    </button>
                  </div>
                </form>
              )}
            </>
          )}

          <div className="pt-2 text-center text-[11px] text-gray-400 light:text-slate-500">
            <span>By proceeding, you agree to RohitRoyal</span>{' '}
            <Link href="/about" className="text-[#00D2FF] light:text-blue-600 underline">Terms & Privacy</Link>
          </div>
        </div>

      </div>
    </div>
  );
}