'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Shield, Lock, Mail, Eye, EyeOff, AlertCircle, CheckCircle2, ArrowRight } from 'lucide-react';

export default function CMSLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLocked) {
      setError('Too many failed attempts. Login temporarily rate-limited for 30 seconds.');
      return;
    }

    setIsLoading(true);
    setError('');

    setTimeout(() => {
      // Default master credentials requested by owner
      const defaultEmail = 'rrbrohitroyalbridge@gmail.com';
      const defaultPass = 'Admin@123';

      const inputEmail = email.trim().toLowerCase();

      // Check stored custom password if admin updated it in settings
      const storedAdminCreds = typeof window !== 'undefined' ? localStorage.getItem('rr_admin_custom_creds') : null;
      let isAuthorized = false;

      if (storedAdminCreds) {
        try {
          const parsed = JSON.parse(storedAdminCreds);
          if (inputEmail === parsed.email.toLowerCase() && password === parsed.password) {
            isAuthorized = true;
          }
        } catch (e) {}
      }

      if (!isAuthorized && inputEmail === defaultEmail.toLowerCase() && password === defaultPass) {
        isAuthorized = true;
      }

      if (isAuthorized) {
        // Issue CMS session
        localStorage.setItem('rr_cms_token', `cms_token_${Date.now()}`);
        localStorage.setItem('rr_cms_user', JSON.stringify({
          name: 'Platform Administrator',
          email: inputEmail,
          role: 'SUPER_ADMIN',
        }));
        router.push('/cms/dashboard');
      } else {
        const nextAttempts = attempts + 1;
        setAttempts(nextAttempts);
        setIsLoading(false);

        if (nextAttempts >= 5) {
          setIsLocked(true);
          setError('Rate limit triggered: 5 failed attempts. Please wait 30 seconds.');
          setTimeout(() => {
            setIsLocked(false);
            setAttempts(0);
          }, 30000);
        } else {
          setError(`Invalid administrator credentials. Attempt ${nextAttempts} of 5.`);
        }
      }
    }, 600);
  };

  return (
    <div className="min-h-screen bg-[#070A0B] flex items-center justify-center p-4">
      <div className="max-w-md w-full space-y-6">
        
        {/* Brand Header */}
        <div className="text-center space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#00D2FF] to-[#0066FF] p-0.5 mx-auto shadow-2xl shadow-[#0066FF]/30 flex items-center justify-center">
            <div className="w-full h-full bg-[#050B14] rounded-[14px] flex items-center justify-center p-2">
              <Image src="/logo.png" alt="RRB" width={48} height={48} className="object-contain" priority />
            </div>
          </div>
          <div>
            <h1 className="text-2xl font-serif font-black text-white">Central CMS Command</h1>
            <p className="text-xs text-gray-400 mt-1">Enterprise Platform Administration & Management</p>
          </div>
        </div>

        {/* Login Card */}
        <div className="bg-[#0D1214] border border-[#1A2426] rounded-3xl p-8 shadow-2xl space-y-6">
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4 text-xs" autoComplete="off">
            <div>
              <label className="block text-gray-400 mb-1.5 font-semibold">Administrator Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-500 absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="Enter administrator email"
                  required
                  autoComplete="off"
                  className="w-full pl-10 pr-4 py-3 bg-[#12181A] border border-[#202E33] rounded-xl text-sm text-white focus:outline-none focus:border-[#0066FF] placeholder:text-gray-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-gray-400 mb-1.5 font-semibold">Master Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-500 absolute left-3.5 top-3.5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Enter master password"
                  required
                  autoComplete="new-password"
                  className="w-full pl-10 pr-10 py-3 bg-[#12181A] border border-[#202E33] rounded-xl text-sm text-white focus:outline-none focus:border-[#0066FF] placeholder:text-gray-600"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-3.5 text-gray-500 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading || isLocked}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#0066FF] to-[#00D2FF] text-white font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-[#0066FF]/30 transition-all disabled:opacity-50"
            >
              <span>{isLoading ? 'Verifying Credentials...' : 'Authenticate to CMS'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}
