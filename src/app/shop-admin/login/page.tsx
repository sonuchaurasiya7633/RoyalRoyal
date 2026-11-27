'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Store, Lock, Mail, ArrowRight, ShieldCheck, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export default function ShopAdminLoginPage() {
  const router = useRouter();
  const { loginAdmin } = useApp();

  const [email, setEmail] = useState('shopadmin@rohitroyal.com');
  const [password, setPassword] = useState('Shop@1234');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    // Default credentials verification
    setTimeout(() => {
      if (email.trim().toLowerCase() === 'shopadmin@rohitroyal.com' && password === 'Shop@1234') {
        loginAdmin('SHOP_ADMIN');
        router.push('/shop-admin');
      } else {
        setError('Invalid credentials. Default: shopadmin@rohitroyal.com / Shop@1234');
        setIsLoading(false);
      }
    }, 600);
  };

  const handleFillDefaults = () => {
    setEmail('shopadmin@rohitroyal.com');
    setPassword('Shop@1234');
    setError('');
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full space-y-6">
        
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-900 mx-auto flex items-center justify-center p-0.5 shadow-xl shadow-emerald-950/50">
            <div className="w-full h-full bg-[#0B0F10] rounded-[14px] flex items-center justify-center">
              <Store className="w-8 h-8 text-emerald-400" />
            </div>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white light:text-slate-900">
            Shop Admin Portal
          </h1>
          <p className="text-xs text-gray-400 light:text-slate-500">
            Secure Salon Manager Authentication & Operations Console
          </p>
        </div>

        {/* Credentials Reminder Box */}
        <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 text-xs space-y-2">
          <div className="flex items-center justify-between text-emerald-400 font-bold">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" /> Default Shop Admin Credentials
            </span>
            <button
              type="button"
              onClick={handleFillDefaults}
              className="text-[11px] underline hover:text-emerald-300 font-semibold"
            >
              Autofill
            </button>
          </div>
          <div className="space-y-1 text-gray-300 font-mono text-[11px]">
            <div>Email: <strong className="text-white">shopadmin@rohitroyal.com</strong></div>
            <div>Password: <strong className="text-white">Shop@1234</strong></div>
          </div>
        </div>

        {/* Login Form */}
        <div className="bg-[#12181A] light:bg-white border border-[#202E33] light:border-slate-200 rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl">
          {error && (
            <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4 text-xs">
            <div>
              <label className="block text-gray-300 light:text-slate-700 font-medium mb-1.5">
                Salon Admin Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-500 absolute left-3.5 top-3" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="shopadmin@rohitroyal.com"
                  className="w-full pl-10 pr-4 py-2.5 bg-[#0B0F10] light:bg-slate-50 border border-[#202E33] light:border-slate-300 rounded-xl text-white light:text-slate-900 focus:outline-none focus:border-emerald-500 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-gray-300 light:text-slate-700 font-medium mb-1.5">
                Admin Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-500 absolute left-3.5 top-3" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 bg-[#0B0F10] light:bg-slate-50 border border-[#202E33] light:border-slate-300 rounded-xl text-white light:text-slate-900 focus:outline-none focus:border-emerald-500 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-3 text-gray-500 hover:text-gray-300"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-emerald-950/50 hover:shadow-emerald-900/40 transition-all flex items-center justify-center gap-2 mt-2"
            >
              {isLoading ? (
                <span>Authenticating Manager...</span>
              ) : (
                <>
                  <span>Sign In To Shop Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="pt-2 text-center text-xs text-gray-400 light:text-slate-500">
            <Link href="/" className="hover:text-emerald-400 underline">
              Return to Public Website
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
