import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Ruler, ArrowRight, CheckCircle2 } from 'lucide-react';
import { SEO } from '../components/SEO';
import { buildCanonicalUrl } from '../utils/seoConfig';

export const SHOE_SIZE_CHART = [
  { eu: '36', us: '4.5', uk: '3.5', cm: '22.5' },
  { eu: '37', us: '5.0', uk: '4.0', cm: '23.0' },
  { eu: '38', us: '5.5', uk: '4.5', cm: '23.5' },
  { eu: '39', us: '6.5', uk: '5.5', cm: '24.5' },
  { eu: '40', us: '7.0', uk: '6.0', cm: '25.0' },
  { eu: '41', us: '8.0', uk: '7.0', cm: '26.0' },
  { eu: '42', us: '8.5', uk: '7.5', cm: '26.5' },
  { eu: '43', us: '9.5', uk: '8.5', cm: '27.5' },
  { eu: '44', us: '10.0', uk: '9.0', cm: '28.0' },
  { eu: '45', us: '11.0', uk: '10.0', cm: '29.0' },
  { eu: '46', us: '12.0', uk: '11.0', cm: '30.0' },
  { eu: '47', us: '13.0', uk: '12.0', cm: '31.0' },
];

export function SizeGuide() {
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: buildCanonicalUrl('/') },
      { '@type': 'ListItem', position: 2, name: 'Shoe Size Guide', item: buildCanonicalUrl('/size-guide') },
    ],
  };

  return (
    <div className="bg-zinc-50 min-h-screen py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
      <SEO
        title="Shoe Size Guide (EU, US, UK & CM)"
        description="Convert US, EU, UK, and centimeter shoe sizes before ordering sneakers and footwear online at Solemate Kenya. Includes foot measuring tips."
        canonicalPath="/size-guide"
        schemaData={breadcrumbSchema}
      />

      <div className="max-w-4xl mx-auto">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm font-medium text-zinc-500 mb-6">
          <Link to="/" className="hover:text-orange-500 transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4 text-zinc-300" />
          <span className="text-zinc-900">Shoe Size Guide</span>
        </nav>

        <div className="bg-white rounded-3xl shadow-sm border border-zinc-100 p-6 sm:p-12 space-y-10">
          <header className="border-b border-zinc-100 pb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 text-orange-600 text-xs font-bold uppercase tracking-wider mb-4">
              <Ruler className="w-3.5 h-3.5" />
              <span>EU · US · UK Reference</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-zinc-900 tracking-tight mb-4">
              Sneaker &amp; Footwear Size Guide
            </h1>
            <p className="text-zinc-600 leading-relaxed text-base sm:text-lg">
              Product pages on Solemate list sizes in US format while many shoppers in Kenya are familiar with EU or UK sizing. Use this conversion chart to select the right US size at checkout.
            </p>
          </header>

          {/* Conversion Table */}
          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-zinc-900">EU to US &amp; UK Size Chart</h2>
            <div className="overflow-x-auto rounded-2xl border border-zinc-200">
              <table className="w-full text-left border-collapse">
                <thead className="bg-zinc-900 text-white text-xs uppercase tracking-wider">
                  <tr>
                    <th className="py-3.5 px-5 font-bold">EU Size (Kenya Common)</th>
                    <th className="py-3.5 px-5 font-bold">US Size (Store Selector)</th>
                    <th className="py-3.5 px-5 font-bold">UK Size</th>
                    <th className="py-3.5 px-5 font-bold">Approx. Foot Length (cm)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 text-sm">
                  {SHOE_SIZE_CHART.map((row) => (
                    <tr key={row.eu} className="hover:bg-zinc-50 transition-colors tabular-nums">
                      <td className="py-3 px-5 font-bold text-zinc-900">EU {row.eu}</td>
                      <td className="py-3 px-5 font-semibold text-orange-600">US {row.us}</td>
                      <td className="py-3 px-5 text-zinc-700">UK {row.uk}</td>
                      <td className="py-3 px-5 text-zinc-600">{row.cm} cm</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* How to measure */}
          <section className="space-y-4 pt-4 border-t border-zinc-100">
            <h2 className="text-2xl font-bold text-zinc-900">How to Measure Your Foot Length</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl bg-zinc-50 border border-zinc-100 space-y-2">
                <span className="text-xs font-black text-orange-500 uppercase tracking-wider">Step 01</span>
                <h3 className="font-bold text-zinc-900">Stand on Paper</h3>
                <p className="text-sm text-zinc-600">
                  Place a sheet of paper flat on a hard floor with the short edge touching a wall. Stand with your heel lightly touching the wall while wearing the socks you plan to wear.
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-zinc-50 border border-zinc-100 space-y-2">
                <span className="text-xs font-black text-orange-500 uppercase tracking-wider">Step 02</span>
                <h3 className="font-bold text-zinc-900">Mark Longest Toe</h3>
                <p className="text-sm text-zinc-600">
                  Mark the tip of your longest toe on the paper with a pen held vertically, then measure both feet in centimeters and use the larger measurement.
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-zinc-50 border border-zinc-100 space-y-2">
                <span className="text-xs font-black text-orange-500 uppercase tracking-wider">Step 03</span>
                <h3 className="font-bold text-zinc-900">Allow Fit Room</h3>
                <p className="text-sm text-zinc-600">
                  If your measurement falls between two sizes, or if you have wide feet or are picking running shoes, consider sizing up half a size for toe comfort.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-orange-50/70 border border-orange-100 flex items-start gap-3 text-sm text-zinc-700">
              <CheckCircle2 className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
              <p>
                Signed-in customers can save their preferred EU/US shoe size inside{' '}
                <Link to="/profile" className="font-semibold text-orange-600 underline">My Profile</Link> for faster future checkouts.
              </p>
            </div>
          </section>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-zinc-900 text-white rounded-xl font-bold text-sm hover:bg-orange-500 transition-colors"
            >
              Shop All Footwear
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/shop/sneakers"
              className="inline-flex items-center gap-2 px-5 py-3.5 bg-zinc-100 text-zinc-800 rounded-xl font-bold text-sm hover:bg-zinc-200 transition-colors"
            >
              Browse Sneakers
            </Link>
            <Link
              to="/shop/running"
              className="inline-flex items-center gap-2 px-5 py-3.5 bg-zinc-100 text-zinc-800 rounded-xl font-bold text-sm hover:bg-zinc-200 transition-colors"
            >
              Browse Running Shoes
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
