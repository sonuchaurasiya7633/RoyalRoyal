'use client';

import React from 'react';
import { Save, RefreshCw, Check, AlertCircle } from 'lucide-react';

export type SaveButtonState = 'idle' | 'saving' | 'saved' | 'error' | 'disabled';

interface CMSSaveButtonProps {
  state: SaveButtonState;
  onClick?: (e?: React.MouseEvent) => void;
  idleText?: string;
  savingText?: string;
  savedText?: string;
  errorText?: string;
  disabled?: boolean;
  className?: string;
  type?: 'button' | 'submit';
}

export default function CMSSaveButton({
  state,
  onClick,
  idleText = 'Save Changes',
  savingText = 'Saving Changes...',
  savedText = 'Changes Saved!',
  errorText = 'Retry Saving',
  disabled = false,
  className = '',
  type = 'submit',
}: CMSSaveButtonProps) {
  const isSaving = state === 'saving';
  const isSaved = state === 'saved';
  const isError = state === 'error';
  const isDisabled = disabled || state === 'disabled' || isSaving;

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={isDisabled}
      className={`px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all duration-300 shadow-md flex items-center justify-center gap-2 select-none ${
        isSaved
          ? 'bg-emerald-500 text-white shadow-emerald-500/20'
          : isError
          ? 'bg-rose-500 hover:bg-rose-600 text-white shadow-rose-500/20'
          : isDisabled
          ? 'bg-neutral-800 text-neutral-500 cursor-not-allowed opacity-60'
          : 'bg-gradient-to-r from-amber-500 via-amber-600 to-[#C2185B] hover:brightness-110 text-black font-extrabold shadow-amber-500/20 hover:scale-[1.02]'
      } ${className}`}
    >
      {isSaving ? (
        <RefreshCw className="w-4 h-4 animate-spin shrink-0 text-current" />
      ) : isSaved ? (
        <Check className="w-4 h-4 shrink-0 text-current" />
      ) : isError ? (
        <AlertCircle className="w-4 h-4 shrink-0 text-current" />
      ) : (
        <Save className="w-4 h-4 shrink-0 text-current" />
      )}
      <span>
        {isSaving ? savingText : isSaved ? savedText : isError ? errorText : idleText}
      </span>
    </button>
  );
}
