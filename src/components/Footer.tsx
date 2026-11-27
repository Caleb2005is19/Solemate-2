import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Instagram, Facebook, Twitter, Clock } from 'lucide-react';
import { Logo } from './Logo';
import { useStore } from '../context/StoreContext';
import { formatDisplayPhone } from '../utils/contactHelpers';

export function Footer() {
  const { siteSettings } = useStore();

  const businessName = siteSettings?.businessName || 'Solemate Kenya';
  const location = siteSettings?.location || 'Nairobi, Kenya';
  const rawPhone = siteSettings?.phoneNumbers?.[0] || siteSettings?.whatsappNumber;
  const hasRealPhone = Boolean(rawPhone && !rawPhone.includes('700 000') && !rawPhone.includes('700000000'));
  const cleanPhone = rawPhone ? rawPhone.replace(/[^\d+]/g, '') : '';
  const email = siteSettings?.contactEmail || 'hello@solemate.co.ke';
  const openingHours = siteSettings?.openingHours;

  const instagram = siteSettings?.socialMedia?.instagram;
  const facebook = siteSettings?.socialMedia?.facebook;
  const twitter = siteSettings?.socialMedia?.twitter;

  const getSocialUrl = (input?: string, base?: string) => {
    if (!input || !input.trim()) return null;
    if (input.startsWith('http')) return input;
    const clean = input.replace(/^@/, '');
    return `${base}${clean}`;
  };

  const instagramUrl = getSocialUrl(instagram, 'https://instagram.com/');
  const facebookUrl = getSocialUrl(facebook, 'https://facebook.com/');
  const twitterUrl = getSocialUrl(twitter, 'https://twitter.com/');

  return (
    <footer className="bg-zinc-900 text-white pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2.5 group" aria-label="Solemate Home">
              <Logo variant="icon" size={34} color="#f97316" />
              <div className="flex flex-col leading-none">
                <span className="font-black text-xl tracking-tight text-white">
                  Solemate<span className="text-orange-500">.co.ke</span>
                </span>
                <span className="text-[9px] font-bold tracking-[0.25em] text-zinc-400 uppercase -mt-0.5">
                  SOLEMATE KENYA
                </span>
              </div>
            </Link>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Online sneaker and footwear store serving shoppers across Nairobi and Kenya with M-Pesa checkout and courier delivery.
            </p>
            {(instagramUrl || facebookUrl || twitterUrl) && (
              <div className="flex gap-4">
                {instagramUrl && (
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Solemate Instagram page"
                    className="p-2 bg-white/5 rounded-full hover:bg-orange-500 transition-colors"
                  >
                    <Instagram className="w-5 h-5" />
                  </a>
                )}
                {facebookUrl && (
                  <a
                    href={facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Solemate Facebook page"
                    className="p-2 bg-white/5 rounded-full hover:bg-orange-500 transition-colors"
                  >
                    <Facebook className="w-5 h-5" />
                  </a>
                )}
                {twitterUrl && (
                  <a
                    href={twitterUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Solemate Twitter page"
                    className="p-2 bg-white/5 rounded-full hover:bg-orange-500 transition-colors"
                  >
                    <Twitter className="w-5 h-5" />
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Shop Collections */}
          <div>
            <p className="font-bold text-lg mb-6 text-white">Shop Collections</p>
            <ul className="space-y-4 text-zinc-400 text-sm">
              <li><Link to="/shop" className="hover:text-orange-500 transition-colors">Shop All Footwear</Link></li>
              <li><Link to="/shop/men" className="hover:text-orange-500 transition-colors">Men&apos;s Sneakers &amp; Shoes</Link></li>
              <li><Link to="/shop/women" className="hover:text-orange-500 transition-colors">Women&apos;s Sneakers &amp; Shoes</Link></li>
              <li><Link to="/shop/sneakers" className="hover:text-orange-500 transition-colors">Sneakers</Link></li>
              <li><Link to="/shop/running" className="hover:text-orange-500 transition-colors">Running &amp; Sports Shoes</Link></li>
              <li><Link to="/shop/boots" className="hover:text-orange-500 transition-colors">Boots</Link></li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <p className="font-bold text-lg mb-6 text-white">Customer Service</p>
            <ul className="space-y-4 text-zinc-400 text-sm">
              <li><Link to="/delivery-returns" className="hover:text-orange-500 transition-colors">Delivery &amp; Returns</Link></li>
              <li><Link to="/size-guide" className="hover:text-orange-500 transition-colors">Shoe Size Guide</Link></li>
              <li><Link to="/faq" className="hover:text-orange-500 transition-colors">FAQs</Link></li>
              <li><Link to="/my-orders" className="hover:text-orange-500 transition-colors">Track Order</Link></li>
              <li><Link to="/privacy-policy" className="hover:text-orange-500 transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms-of-service" className="hover:text-orange-500 transition-colors">Terms of Service</Link></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <p className="font-bold text-lg mb-6 text-white">Contact Us</p>
            <ul className="space-y-4 text-zinc-400 text-sm">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
                <span>{location}</span>
              </li>
              {hasRealPhone && rawPhone && (
                <li className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-orange-500 shrink-0" />
                  <a href={`tel:${cleanPhone}`} className="hover:text-orange-400 transition-colors">
                    {formatDisplayPhone(rawPhone)}
                  </a>
                </li>
              )}
              <li className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-orange-500 shrink-0" />
                <a href={`mailto:${email}`} className="hover:text-orange-400 transition-colors">
                  {email}
                </a>
              </li>
              {openingHours && (
                <li className="flex items-center gap-3 text-xs text-zinc-400 pt-1">
                  <Clock className="w-4 h-4 text-zinc-500 shrink-0" />
                  <span>{openingHours}</span>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4 text-center text-zinc-500 text-xs">
          <p>&copy; {new Date().getFullYear()} {businessName}. All rights reserved.</p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/delivery-returns" className="hover:text-zinc-300 transition-colors">Delivery &amp; Returns</Link>
            <span>&bull;</span>
            <Link to="/size-guide" className="hover:text-zinc-300 transition-colors">Size Guide</Link>
            <span>&bull;</span>
            <Link to="/privacy-policy" className="hover:text-zinc-300 transition-colors">Privacy Policy</Link>
            <span>&bull;</span>
            <Link to="/terms-of-service" className="hover:text-zinc-300 transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
export default Footer;
