import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Bell, ArrowRight, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getAnnouncementDismissKey, isAnnouncementActiveNow } from '../utils/promoHelpers';

export function StorefrontAnnouncements() {
  const { announcements } = useStore();
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [dismissedKeys, setDismissedKeys] = useState<string[]>(() => {
    try {
      const saved = sessionStorage.getItem('solemate_dismissed_announcement_keys');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return [];
  });

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const dismissAnnouncement = (key: string) => {
    setDismissedKeys(prev => {
      const next = prev.includes(key) ? prev : [...prev, key];
      try {
        sessionStorage.setItem('solemate_dismissed_announcement_keys', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const activePopup = announcements.find(
    ann =>
      ann.type === 'popup' &&
      isAnnouncementActiveNow(ann, isMobile) &&
      !dismissedKeys.includes(getAnnouncementDismissKey(ann))
  );

  const activeNotice = announcements.find(
    ann =>
      ann.type === 'notice' &&
      isAnnouncementActiveNow(ann, isMobile) &&
      !dismissedKeys.includes(getAnnouncementDismissKey(ann))
  );

  const renderCtaLink = (link?: string, onNavigate?: () => void) => {
    if (!link) return null;
    const isExternal = /^https?:\/\//i.test(link);
    if (isExternal) {
      return (
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onNavigate}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-bold transition-colors"
        >
          <span>Learn More</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </a>
      );
    }
    return (
      <Link
        to={link}
        onClick={onNavigate}
        className="inline-flex items-center gap-2 px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-bold transition-colors"
      >
        <span>Shop Offer</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    );
  };

  return (
    <>
      <AnimatePresence>
        {activePopup && (
          <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => dismissAnnouncement(getAnnouncementDismissKey(activePopup))}
              className="absolute inset-0 bg-zinc-950/60 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              className="relative w-full max-w-md bg-white rounded-3xl border border-zinc-200 shadow-2xl p-6 sm:p-7"
            >
              <button
                type="button"
                onClick={() => dismissAnnouncement(getAnnouncementDismissKey(activePopup))}
                aria-label="Close announcement"
                className="absolute top-4 right-4 p-2 rounded-full text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2.5 text-orange-600 mb-3">
                <div className="p-2 bg-orange-50 rounded-xl">
                  <Bell className="w-4 h-4" />
                </div>
                <span className="text-[11px] font-black uppercase tracking-widest">Store Announcement</span>
              </div>

              <h3 className="text-xl font-black text-zinc-900 tracking-tight mb-2">
                {activePopup.title}
              </h3>
              {activePopup.message && (
                <p className="text-sm text-zinc-600 leading-relaxed mb-5">
                  {activePopup.message}
                </p>
              )}

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => dismissAnnouncement(getAnnouncementDismissKey(activePopup))}
                  className="px-4 py-2.5 text-xs font-bold text-zinc-500 hover:text-zinc-900 rounded-xl hover:bg-zinc-100 transition-colors cursor-pointer"
                >
                  Dismiss
                </button>
                {renderCtaLink(activePopup.link, () =>
                  dismissAnnouncement(getAnnouncementDismissKey(activePopup))
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {activeNotice && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-4 left-4 sm:bottom-6 sm:left-6 z-[80] max-w-sm w-[calc(100%-2rem)] bg-zinc-950 text-white rounded-2xl border border-zinc-800 shadow-2xl p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-black text-orange-400 uppercase tracking-wider mb-1">
                  {activeNotice.title}
                </p>
                {activeNotice.message && (
                  <p className="text-xs text-zinc-300 leading-relaxed mb-2.5">
                    {activeNotice.message}
                  </p>
                )}
                {activeNotice.link && (
                  <div className="pt-0.5">
                    {/^https?:\/\//i.test(activeNotice.link) ? (
                      <a
                        href={activeNotice.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-bold text-orange-400 hover:underline"
                      >
                        <span>View details</span>
                        <ArrowRight className="w-3 h-3" />
                      </a>
                    ) : (
                      <Link
                        to={activeNotice.link}
                        className="inline-flex items-center gap-1 text-xs font-bold text-orange-400 hover:underline"
                      >
                        <span>View offer</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    )}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissAnnouncement(getAnnouncementDismissKey(activeNotice))}
                aria-label="Close floating notice"
                className="p-1 text-zinc-400 hover:text-white rounded-lg cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
