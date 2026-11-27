'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { 
  User, Mail, Phone, Calendar, Shield, Sparkles, 
  LogOut, CheckCircle2, LogIn, Camera, Edit3, Trash2, 
  AlertTriangle, Save, X, ArrowRight, Clock
} from 'lucide-react';

export default function ProfilePage() {
  const router = useRouter();
  const { currentUser, appointments, complaints, logoutCustomer, updateCurrentUser, deleteCurrentUser } = useApp();

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [avatar, setAvatar] = useState(currentUser?.avatar || '');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const myAppointments = currentUser ? appointments.filter(a => a.userId === currentUser.id) : [];
  const myComplaints = currentUser ? complaints.filter(c => c.userId === currentUser.id) : [];

  const handleLogout = () => {
    logoutCustomer();
    router.push('/');
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setAvatar(result);
        if (currentUser) {
          updateCurrentUser({ avatar: result });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    updateCurrentUser({
      name: name.trim(),
      phone: phone.trim(),
      avatar
    });

    setIsEditing(false);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleConfirmDelete = () => {
    deleteCurrentUser();
    setShowDeleteModal(false);
    router.push('/');
  };

  if (!currentUser) {
    return (
      <div className="max-w-md mx-auto px-4 py-28 text-center space-y-5">
        <div className="w-16 h-16 rounded-2xl bg-[#0066FF]/15 border border-[#0066FF]/30 flex items-center justify-center mx-auto text-[#00D2FF]">
          <User className="w-8 h-8 text-[#0066FF]" />
        </div>
        <h2 className="text-2xl font-serif font-bold text-white light:text-slate-900">Sign In Required</h2>
        <p className="text-xs text-gray-400 light:text-slate-600">
          Please log in to access your luxury grooming profile, live booking timing, and account settings.
        </p>
        <Link
          href="/login"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#0066FF] to-[#00D2FF] text-white font-extrabold text-xs uppercase tracking-wider shadow-lg"
        >
          <LogIn className="w-4 h-4" />
          <span>Sign In To Profile</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[#00D2FF] light:text-blue-600 text-xs font-bold uppercase tracking-wider">
            Privilege Membership
          </span>
          <h1 className="text-3xl font-serif font-bold text-white light:text-slate-900 mt-1">
            Client Account & Settings
          </h1>
          <p className="text-xs text-gray-400 light:text-slate-600 mt-1">
            Manage your personal profile, update contact information, change avatar, or review your bookings.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="px-4 py-2 rounded-xl bg-[#0066FF]/20 light:bg-blue-50 border border-[#0066FF]/40 text-[#00D2FF] light:text-blue-600 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all"
          >
            {isEditing ? <X className="w-3.5 h-3.5" /> : <Edit3 className="w-3.5 h-3.5" />}
            <span>{isEditing ? 'Cancel Edit' : 'Edit Profile'}</span>
          </button>

          <button
            onClick={handleLogout}
            className="px-4 py-2 rounded-xl bg-rose-950/60 light:bg-rose-100 border border-rose-600/50 text-rose-300 light:text-rose-800 hover:bg-rose-900/60 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all shadow-md"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Log Out</span>
          </button>
        </div>
      </div>

      {saveSuccess && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4" />
          <span>Profile updated successfully in real time!</span>
        </div>
      )}

      {/* Profile Card */}
      <div className="glass-card border border-[#162744] light:border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 border-b border-[#162744] light:border-slate-200 pb-6">
          
          {/* Avatar with Camera Upload Picker */}
          <div className="relative group">
            <div className="relative w-24 h-24 rounded-2xl bg-gradient-to-br from-[#0066FF] to-[#00D2FF] p-0.5 shadow-xl flex items-center justify-center overflow-hidden">
              {currentUser.avatar || avatar ? (
                <img
                  src={avatar || currentUser.avatar}
                  alt={currentUser.name}
                  className="w-full h-full object-cover rounded-[14px]"
                />
              ) : (
                <div className="w-full h-full bg-[#0E1E36] light:bg-slate-100 rounded-[14px] flex items-center justify-center text-3xl font-serif font-bold text-[#00D2FF] light:text-blue-600">
                  {currentUser.name.charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            {/* Upload Overlay */}
            <label className="absolute inset-0 bg-black/60 rounded-2xl flex flex-col items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
              <Camera className="w-6 h-6 mb-1 text-[#00D2FF]" />
              <span className="text-[10px] font-bold uppercase tracking-wider">Change</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                className="hidden"
              />
            </label>
          </div>

          <div className="space-y-1 text-center sm:text-left flex-1">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <h2 className="text-xl font-serif font-bold text-white light:text-slate-900">{currentUser.name}</h2>
              <span className="self-center sm:self-auto text-[11px] px-2.5 py-0.5 rounded-full bg-[#0066FF]/20 light:bg-blue-50 border border-[#0066FF]/40 text-[#00D2FF] light:text-blue-700 font-semibold flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-[#00D2FF] light:text-blue-600" />
                <span>Verified Client</span>
              </span>
            </div>
            <p className="text-xs text-gray-400 light:text-slate-500">
              RohitRoyal Privilege Member • Registered since {new Date(currentUser.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>

        {/* Edit Form OR View Details */}
        {isEditing ? (
          <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-400 light:text-slate-600 mb-1 font-semibold">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 bg-[#0E1E36] light:bg-slate-50 border border-[#1A335C] light:border-slate-300 rounded-xl text-white light:text-slate-900 focus:outline-none focus:border-[#00D2FF]"
                />
              </div>

              <div>
                <label className="block text-gray-400 light:text-slate-600 mb-1 font-semibold">Phone Number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-3.5 py-2.5 bg-[#0E1E36] light:bg-slate-50 border border-[#1A335C] light:border-slate-300 rounded-xl text-white light:text-slate-900 focus:outline-none focus:border-[#00D2FF]"
                />
              </div>
            </div>

            <div>
              <label className="block text-gray-400 light:text-slate-600 mb-1 font-semibold">Email (Fixed Account ID)</label>
              <input
                type="email"
                value={currentUser.email}
                disabled
                className="w-full px-3.5 py-2.5 bg-[#081220] light:bg-slate-100 border border-[#162744] light:border-slate-300 rounded-xl text-gray-400 text-xs cursor-not-allowed"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#0066FF] to-[#00D2FF] text-white font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-md"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Profile Changes</span>
              </button>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-4 py-2.5 rounded-xl bg-[#0E1E36] light:bg-slate-100 text-gray-300 light:text-slate-700 text-xs font-semibold"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 bg-[#0E1E36] light:bg-slate-50 rounded-2xl border border-[#1A335C] light:border-slate-200 space-y-1">
              <span className="text-gray-400 light:text-slate-500 uppercase text-[10px] tracking-wider font-semibold">Registered Email</span>
              <div className="flex items-center gap-2 text-white light:text-slate-800 font-medium">
                <Mail className="w-3.5 h-3.5 text-[#00D2FF] light:text-blue-600" />
                <span>{currentUser.email}</span>
              </div>
            </div>

            <div className="p-4 bg-[#0E1E36] light:bg-slate-50 rounded-2xl border border-[#1A335C] light:border-slate-200 space-y-1">
              <span className="text-gray-400 light:text-slate-500 uppercase text-[10px] tracking-wider font-semibold">Verified Contact Phone</span>
              <div className="flex items-center gap-2 text-white light:text-slate-800 font-medium">
                <Phone className="w-3.5 h-3.5 text-[#00D2FF] light:text-blue-600" />
                <span>{currentUser.phone || '+91 98765 43210'}</span>
              </div>
            </div>
          </div>
        )}

        {/* Quick Nav for Client */}
        <div className="pt-4 border-t border-[#162744] light:border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-3">
            <Link
              href="/appointments"
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0066FF] to-[#00D2FF] text-white font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-md hover:opacity-90 transition-all"
            >
              <Calendar className="w-4 h-4 stroke-[2.5]" />
              <span>Live Timing & Bookings ({myAppointments.length})</span>
            </Link>

            <Link
              href="/complaints"
              className="px-5 py-2.5 rounded-xl bg-[#0E1E36] light:bg-slate-100 border border-[#1A335C] light:border-slate-300 hover:border-[#00D2FF] text-gray-300 light:text-slate-700 hover:text-white text-xs font-semibold flex items-center gap-2 transition-all"
            >
              <Shield className="w-4 h-4 text-[#00D2FF] light:text-blue-600" />
              <span>Concierge Tickets ({myComplaints.length})</span>
            </Link>
          </div>

          {/* Delete Account Button */}
          <button
            onClick={() => setShowDeleteModal(true)}
            className="text-xs text-rose-400 hover:text-rose-300 underline font-semibold flex items-center gap-1"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete Account</span>
          </button>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="bg-[#0B1525] border border-rose-500/40 rounded-3xl p-6 sm:p-8 max-w-md w-full space-y-4 shadow-2xl">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="text-lg font-serif font-bold text-white">Permanently Delete Account?</h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                This action is irreversible. All your profile credentials and past records will be completely removed from the RohitRoyal platform.
              </p>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={handleConfirmDelete}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs uppercase tracking-wider transition-all"
              >
                Yes, Delete My Account
              </button>
              <button
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2.5 rounded-xl bg-[#12233F] text-gray-300 text-xs font-semibold hover:text-white"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
