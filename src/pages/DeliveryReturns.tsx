import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Truck, RotateCcw, MapPin, ShieldCheck, ArrowRight } from 'lucide-react';
import { SEO } from '../components/SEO';
import { DELIVERY_AREAS } from '../constants';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../utils';
import { buildCanonicalUrl } from '../utils/seoConfig';
import { formatDisplayPhone } from '../utils/contactHelpers';

export function DeliveryReturns() {
  const { siteSettings } = useStore();
  const email = siteSettings?.contactEmail || 'hello@solemate.co.ke';
  const rawPhone = siteSettings?.phoneNumbers?.[0] || siteSettings?.whatsappNumber;
  const hasRealPhone = Boolean(rawPhone && !rawPhone.includes('700 000') && !rawPhone.includes('700000000'));

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: buildCanonicalUrl('/') },
      { '@type': 'ListItem', position: 2, name: 'Delivery & Returns', item: buildCanonicalUrl('/delivery-returns') },
    ],
  };

  return (
    <div className="bg-zinc-50 min-h-screen py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
      <SEO
        title="Delivery Fees Across Kenya & Returns Policy"
        description="Check Solemate Kenya delivery fees in KES across Nairobi estates, Mombasa, Kisumu, Nakuru, Eldoret, and Fargo Courier regions, plus our returns and exchange terms."
        canonicalPath="/delivery-returns"
        schemaData={breadcrumbSchema}
      />

      <div className="max-w-4xl mx-auto">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm font-medium text-zinc-500 mb-6">
          <Link to="/" className="hover:text-orange-500 transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4 text-zinc-300" />
          <span className="text-zinc-900">Delivery &amp; Returns</span>
        </nav>

        <div className="bg-white rounded-3xl shadow-sm border border-zinc-100 p-6 sm:p-12 space-y-10">
          <header className="border-b border-zinc-100 pb-8">
            <h1 className="text-3xl sm:text-4xl font-black text-zinc-900 tracking-tight mb-4">
              Delivery Across Kenya &amp; Returns Policy
            </h1>
            <p className="text-zinc-600 leading-relaxed text-base sm:text-lg">
              Solemate dispatches orders across Nairobi and wider Kenya following payment or order confirmation at checkout. Review exact zone fees in Kenyan Shillings (KES) and our return conditions below.
            </p>
          </header>

          {/* Delivery Fee Table */}
          <section className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-orange-50 text-orange-500">
                <Truck className="w-5 h-5" />
              </div>
              <h2 className="text-2xl font-bold text-zinc-900">Kenya Delivery Zones &amp; Rates</h2>
            </div>
            <p className="text-zinc-600 text-sm sm:text-base">
              Select your delivery zone directly during checkout to calculate your exact total before paying via M-Pesa STK Push or card.
            </p>

            <div className="overflow-hidden rounded-2xl border border-zinc-200">
              <table className="w-full text-left border-collapse">
                <thead className="bg-zinc-900 text-white text-xs uppercase tracking-wider">
                  <tr>
                    <th className="py-3.5 px-5 font-bold">Delivery Area / Town</th>
                    <th className="py-3.5 px-5 font-bold text-right">Delivery Fee (KES)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 text-sm">
                  {DELIVERY_AREAS.map((area) => (
                    <tr key={area.name} className="hover:bg-zinc-50 transition-colors">
                      <td className="py-3.5 px-5 font-medium text-zinc-900 flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-zinc-400 shrink-0" />
                        <span>{area.name}</span>
                      </td>
                      <td className="py-3.5 px-5 text-right font-bold text-zinc-900 tabular-nums">
                        {area.fee === 0 ? 'KES 0 (Free)' : formatPrice(area.fee)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-5 rounded-2xl bg-zinc-50 border border-zinc-100">
                <h3 className="font-bold text-zinc-900 text-sm mb-1.5">Nairobi Orders</h3>
                <p className="text-sm text-zinc-600 leading-relaxed">
                  Deliveries within Nairobi CBD and surrounding zones are scheduled promptly after transaction confirmation. You can also choose pickup options when enabled at checkout.
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-zinc-50 border border-zinc-100">
                <h3 className="font-bold text-zinc-900 text-sm mb-1.5">Outside Nairobi (Upcountry)</h3>
                <p className="text-sm text-zinc-600 leading-relaxed">
                  Orders bound for Mombasa, Kisumu, Nakuru, Eldoret, and other towns across Kenya are dispatched via courier partners including Fargo Courier.
                </p>
              </div>
            </div>
          </section>

          {/* Returns & Exchanges */}
          <section className="space-y-4 pt-4 border-t border-zinc-100">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-orange-50 text-orange-500">
                <RotateCcw className="w-5 h-5" />
              </div>
              <h2 className="text-2xl font-bold text-zinc-900">Returns &amp; Exchanges</h2>
            </div>
            <div className="space-y-3 text-zinc-600 leading-relaxed text-sm sm:text-base">
              <p>
                Under our <Link to="/terms-of-service" className="text-orange-600 underline hover:text-orange-700">Terms of Service</Link>, return or exchange claims can be raised if an item arrives with a verified factory defect or does not match the product or size specified in your original order.
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Footwear must be unworn outdoors and returned with all original tags, branded boxes, and seals intact.</li>
                <li>Please inspect your pair carefully upon delivery and double-check our <Link to="/size-guide" className="text-orange-600 underline hover:text-orange-700">Shoe Size Guide</Link> before confirming your order.</li>
                <li>Have your order ID ready from <Link to="/my-orders" className="text-orange-600 underline hover:text-orange-700">My Orders</Link> when reaching out to customer support.</li>
              </ul>
            </div>
          </section>

          {/* Support Contact */}
          <section className="p-6 rounded-2xl bg-zinc-900 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-orange-400 text-xs font-bold uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4" />
                <span>Order Support</span>
              </div>
              <p className="text-sm text-zinc-300">
                Questions about delivery timing or an existing order? Email{' '}
                <a href={`mailto:${email}`} className="text-white underline">{email}</a>
                {hasRealPhone ? ` or call ${formatDisplayPhone(rawPhone)}` : ''}.
              </p>
            </div>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-5 py-3 bg-orange-500 text-white rounded-xl font-bold text-sm hover:bg-orange-600 transition-colors shrink-0"
            >
              Browse Footwear
              <ArrowRight className="w-4 h-4" />
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}
