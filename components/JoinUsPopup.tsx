import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Facebook, Instagram, Youtube, X, UserPlus } from 'lucide-react';
import { useAuth } from '../AuthContext';

export const JoinUsPopup: React.FC = () => {
  const { user, login, loading } = useAuth();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const hasDismissed = sessionStorage.getItem('join_us_popup_dismissed');

    if (!loading && !user && !hasDismissed) {
      const timer = setTimeout(() => setIsVisible(true), 12000);
      return () => clearTimeout(timer);
    }
  }, [user, loading]);

  const handleDismiss = () => {
    setIsVisible(false);
    sessionStorage.setItem('join_us_popup_dismissed', 'true');
  };

  const handleRegister = async () => {
    await login();
    handleDismiss();
  };

  if (loading || user) return null;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.aside
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          role="dialog"
          aria-label="Stay updated with WCI Simbock"
          className="fixed bottom-24 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-auto z-[60] sm:w-[360px] bg-white rounded-2xl shadow-2xl border border-stone-200/80 p-5"
        >
          <button
            onClick={handleDismiss}
            className="absolute top-3 right-3 p-1.5 rounded-lg text-stone-400 hover:text-stone-800 hover:bg-stone-100 transition-colors"
            aria-label="Dismiss"
          >
            <X size={16} />
          </button>

          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-nobel-gold mb-1.5">WCI Simbock</p>
          <h2 className="font-serif text-xl font-bold text-stone-900 pr-6">Stay in the loop</h2>
          <p className="text-sm text-stone-500 mt-1.5 mb-4 leading-relaxed">
            Sign in to get events and testimonies from the church. You can keep browsing.
          </p>

          <button
            onClick={handleRegister}
            className="w-full flex items-center justify-center gap-2 bg-nobel-gold text-white py-2.5 px-4 rounded-xl text-sm font-semibold hover:bg-red-700 transition-colors"
          >
            <UserPlus size={16} />
            Sign in with Google
          </button>

          <div className="flex items-center justify-between mt-4 pt-3 border-t border-stone-100">
            <span className="text-xs text-stone-400">Or follow us</span>
            <div className="flex gap-1.5">
              <a
                href="https://www.facebook.com/profile.php?id=61574795353364"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="p-2 rounded-full text-stone-500 hover:text-[#1877F2] hover:bg-stone-50 transition-colors"
              >
                <Facebook size={16} />
              </a>
              <a
                href="https://www.instagram.com/winners_chapel_intl_simbock?igsh=eWtqZzRybjJpeGF2"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="p-2 rounded-full text-stone-500 hover:text-[#E4405F] hover:bg-stone-50 transition-colors"
              >
                <Instagram size={16} />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="p-2 rounded-full text-stone-500 hover:text-red-600 hover:bg-stone-50 transition-colors"
              >
                <Youtube size={16} />
              </a>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
};
