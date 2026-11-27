import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, HelpCircle, ArrowRight } from 'lucide-react';
import { SEO } from '../components/SEO';
import { buildCanonicalUrl } from '../utils/seoConfig';

const FAQ_ITEMS = [
  {
    question: 'How do I pay for shoes on Solemate Kenya?',
    answer:
      'At checkout, you can pay using M-Pesa STK Push (powered by IntaSend) directly to your Safaricom phone, or select card payment where enabled. Enter your M-Pesa PIN on the mobile prompt to authorize the order.',
  },
  {
    question: 'What are the delivery fees within Nairobi and other towns in Kenya?',
    answer:
      'Delivery fees depend on your zone selected at checkout: Nairobi CBD is KES 0, Westlands and Kilimani/Lavington are KES 200, South C/South B are KES 250, Eastlands and Thika Road are KES 300, Karen/Langata and Kiambu Road are KES 350, Nakuru is KES 400, Mombasa/Kisumu/Eldoret are KES 500, and other courier destinations via Fargo Courier are KES 600.',
  },
  {
    question: 'How do I pick the right sneaker size if I normally buy EU sizes?',
    answer:
      'Product pages use US sizing (for example, US 8 corresponds to EU 41 and UK 7, while US 9.5 corresponds to EU 43 and UK 8.5). Visit our Shoe Size Guide page to match your EU, UK, or foot length in centimeters before adding a pair to your cart.',
  },
  {
    question: 'How can I track my order after paying?',
    answer:
      'Sign in with the Google account used at checkout and visit the My Orders page to view live order status updates (Pending, Processing, Shipped, or Delivered) and download your order receipt.',
  },
  {
    question: 'What is your return and exchange policy?',
    answer:
      'Under our Terms of Service, refund or exchange requests apply when an item has a verified factory defect or does not match the shoe or size ordered. Returned pairs must include all original tags, branded boxes, and seals intact.',
  },
  {
    question: 'Can I ask about a shoe before placing an order?',
    answer:
      'Yes. Each product page includes a direct Order via WhatsApp button that pre-fills the shoe name, selected color, US size, and KES price so you can confirm availability with our support desk.',
  },
];

export function Faq() {
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ_ITEMS.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: buildCanonicalUrl('/') },
      { '@type': 'ListItem', position: 2, name: 'FAQs', item: buildCanonicalUrl('/faq') },
    ],
  };

  return (
    <div className="bg-zinc-50 min-h-screen py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
      <SEO
        title="Frequently Asked Questions (FAQs)"
        description="Answers to common questions about ordering sneakers on Solemate Kenya, M-Pesa checkout, Nairobi and countrywide delivery fees, US/EU sizing, and returns."
        canonicalPath="/faq"
        schemaData={[breadcrumbSchema, faqSchema]}
      />

      <div className="max-w-4xl mx-auto">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm font-medium text-zinc-500 mb-6">
          <Link to="/" className="hover:text-orange-500 transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4 text-zinc-300" />
          <span className="text-zinc-900">FAQs</span>
        </nav>

        <div className="bg-white rounded-3xl shadow-sm border border-zinc-100 p-6 sm:p-12 space-y-8">
          <header className="border-b border-zinc-100 pb-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 text-orange-600 text-xs font-bold uppercase tracking-wider mb-4">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Customer Help</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-zinc-900 tracking-tight mb-3">
              Frequently Asked Questions
            </h1>
            <p className="text-zinc-600 leading-relaxed">
              Clear answers based on Solemate&apos;s checkout, delivery zones across Kenya, shoe sizing, and return terms.
            </p>
          </header>

          <div className="divide-y divide-zinc-100">
            {FAQ_ITEMS.map((item) => (
              <article key={item.question} className="py-6 first:pt-0 last:pb-0">
                <h2 className="text-lg font-bold text-zinc-900 mb-2">{item.question}</h2>
                <p className="text-zinc-600 leading-relaxed text-sm sm:text-base">{item.answer}</p>
              </article>
            ))}
          </div>

          <div className="pt-4 border-t border-zinc-100 flex flex-wrap gap-3">
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-6 py-3 bg-zinc-900 text-white rounded-xl font-bold text-sm hover:bg-orange-500 transition-colors"
            >
              Shop Footwear
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/delivery-returns"
              className="inline-flex items-center gap-2 px-5 py-3 bg-zinc-100 text-zinc-800 rounded-xl font-bold text-sm hover:bg-zinc-200 transition-colors"
            >
              Delivery &amp; Returns
            </Link>
            <Link
              to="/size-guide"
              className="inline-flex items-center gap-2 px-5 py-3 bg-zinc-100 text-zinc-800 rounded-xl font-bold text-sm hover:bg-zinc-200 transition-colors"
            >
              Shoe Size Guide
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
