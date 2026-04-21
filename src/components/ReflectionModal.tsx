/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, AlertCircle } from 'lucide-react';

interface ReflectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (reflection: string) => void;
  taskName: string;
}

export const ReflectionModal: React.FC<ReflectionModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  taskName,
}) => {
  const [reflection, setReflection] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (reflection.trim()) {
      onSubmit(reflection);
      setReflection('');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-ink/60 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            className="relative w-full max-w-md overflow-hidden bg-bg border border-white/10 p-10 rounded-2xl shadow-[0_30px_100px_rgba(0,0,0,0.8)]"
          >
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3 text-error">
                <span className="material-symbols-outlined">priority_high</span>
                <h2 className="text-sm font-bold uppercase tracking-[0.2em] leading-none">Protocol Deviation</h2>
              </div>
              <button 
                onClick={onClose} 
                className="text-muted hover:text-white transition-colors bg-white/5 p-2 rounded-lg border border-white/5 flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-sm">close</span>
              </button>
            </div>

            <p className="text-muted text-sm mb-10 leading-relaxed font-medium">
              Objective deviation recorded for <span className="text-white font-extrabold tracking-tight">"{taskName}"</span>. 
              Discipline requires cold analysis. Specify the failure mode.
            </p>

            <form onSubmit={handleSubmit} className="space-y-10">
              <textarea
                autoFocus
                className="w-full h-32 p-5 bg-black border border-white/10 rounded-xl focus:border-error/50 focus:ring-1 focus:ring-error/30 outline-none text-sm text-white resize-none font-mono placeholder:text-muted/20 transition-all font-['Inter']"
                placeholder="Ex: Prioritized immediate comfort over long-term utility. Environmental preparation failure..."
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
                required
              />
              <div className="flex justify-end gap-6 items-center">
                <button
                  type="button"
                  onClick={onClose}
                  className="text-xs font-bold uppercase tracking-widest text-muted hover:text-white transition-colors"
                >
                  Bypass
                </button>
                <button
                  type="submit"
                  disabled={!reflection.trim()}
                  className="px-8 py-3 bg-white text-black rounded-xl text-xs font-extrabold uppercase tracking-widest hover:bg-zinc-200 active:scale-95 transition-all disabled:opacity-10 shadow-[0_10px_30px_rgba(255,255,255,0.05)]"
                >
                  Commit Log
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
