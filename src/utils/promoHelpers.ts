import { Announcement, PromoCampaign } from '../types';

export function isPromoActiveNow(promo: PromoCampaign, now = Date.now()): boolean {
  if (!promo.active) return false;
  if (promo.startDate) {
    const startMs = new Date(promo.startDate).getTime();
    if (!Number.isNaN(startMs) && startMs > now) return false;
  }
  if (promo.endDate) {
    const endMs = new Date(promo.endDate).getTime();
    if (!Number.isNaN(endMs) && endMs < now) return false;
  }
  return true;
}

export function isAnnouncementActiveNow(
  ann: Announcement,
  isMobileViewport?: boolean,
  now = Date.now()
): boolean {
  if (!ann.active) return false;
  if (ann.startDate) {
    const startMs = new Date(ann.startDate).getTime();
    if (!Number.isNaN(startMs) && startMs > now) return false;
  }
  if (ann.endDate) {
    const endMs = new Date(ann.endDate).getTime();
    if (!Number.isNaN(endMs) && endMs < now) return false;
  }
  if (typeof isMobileViewport === 'boolean') {
    if (ann.mobileOnly && !isMobileViewport) return false;
    if (ann.desktopOnly && isMobileViewport) return false;
  }
  return true;
}

export function getPromoDismissKey(promo: PromoCampaign): string {
  return `${promo.id}:${promo.title}:${promo.subtitle || ''}:${promo.couponCode || ''}:${promo.endDate || ''}`;
}

export function getAnnouncementDismissKey(ann: Announcement): string {
  return `${ann.id}:${ann.type}:${ann.title}:${ann.message}:${ann.link || ''}`;
}
