"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  HelpCircle,
  MessageCircle,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Search,
  Phone,
} from "lucide-react";

interface FAQItem {
  question: string;
  answer: string;
  category: string;
}

const faqs: FAQItem[] = [
  {
    category: "Getting Started",
    question: "How do I place my first laundry order?",
    answer:
      "Simply click the 'Schedule Pickup' button on our homepage or visit the Order page. Fill in your details, select services, choose a pickup time, and confirm. We'll come to your door!",
  },
  {
    category: "Getting Started",
    question: "Do I need an account to use your services?",
    answer:
      "Yes, creating an account helps us save your preferences, addresses, and order history. Registration is quick and free - just provide your name, email, and phone number.",
  },
  {
    category: "Services",
    question: "What laundry services do you offer?",
    answer:
      "We offer Wash & Fold, Ironing Only, Dry Cleaning, and Stain Removal services. Each service is priced per kg or per item, with special handling for delicate fabrics and bulky items.",
  },
  {
    category: "Services",
    question: "Do you handle delicate fabrics and special items?",
    answer:
      "Absolutely! We specialize in delicate fabrics including silk, wool, andBusiness suits. For special items like wedding dresses, leather jackets, and carpets, please let us know during checkout.",
  },
  {
    category: "Pickup & Delivery",
    question: "What areas do you serve in Kisii?",
    answer:
      "We currently serve Kisii Town, Daraja Mbili, Nyanchwa, Getembe, and surrounding estates. Contact us if you're unsure about your location.",
  },
  {
    category: "Pickup & Delivery",
    question: "How much does pickup and delivery cost?",
    answer:
      "Pickup and delivery are completely FREE for all orders over KES 500. For smaller orders, a small delivery fee of KES 100 applies.",
  },
  {
    category: "Pricing & Payment",
    question: "How do I pay for the service?",
    answer:
      "We accept M-Pesa, cash on delivery, and bank transfers. Payment is collected when we deliver your clean laundry. No upfront payment required!",
  },
  {
    category: "Pricing & Payment",
    question: "Are there any hidden fees?",
    answer:
      "No hidden fees, ever. The price you see at checkout is exactly what you pay. Discounts for bulk orders and membership plans are applied automatically.",
  },
  {
    category: "Turnaround",
    question: "How long does laundry take?",
    answer:
      "Standard turnaround is 24-48 hours depending on the service. Express same-day service is available for orders placed before 10 AM (additional fees may apply).",
  },
  {
    category: "Turnaround",
    question: "What if my laundry is not ready on time?",
    answer:
      "We guarantee our turnaround times. If there's any delay, we'll notify you immediately and offer a discount on your next order as compensation.",
  },
  {
    category: "Quality",
    question: "What detergents and products do you use?",
    answer:
      "We use premium eco-friendly detergents that are safe for your family and the environment. We separate colors and fabric types to ensure the best results for every item.",
  },
  {
    category: "Quality",
    question: "What if my clothes get damaged or lost?",
    answer:
      "We take full responsibility for your laundry. In the rare event of damage or loss, we offer compensation or replacement. Please report any issues within 48 hours of delivery.",
  },
];

export default function FAQPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const filteredFAQs = faqs.filter(
    (faq) =>
      faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchTerm.toLowerCase()) ||
      faq.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const categories = Array.from(new Set(faqs.map((f) => f.category)));
  const [activeCategory, setActiveCategory] = useState("All");

  const displayFAQs =
    activeCategory === "All"
      ? filteredFAQs
      : filteredFAQs.filter((f) => f.category === activeCategory);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-4xl mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <HelpCircle className="w-8 h-8 text-green-600" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-3">Frequently Asked Questions</h1>
          <p className="text-gray-600 max-w-xl mx-auto">
            Everything you need to know about our laundry services. Can&apos;t find the answer?{" "}
            <Link href="/contact" className="text-green-600 font-semibold hover:underline">
              Contact us
            </Link>
            .
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 mb-8">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search questions..."
              className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          <button
            onClick={() => setActiveCategory("All")}
            className={`px-4 py-2 rounded-full text-sm font-medium transition ${
              activeCategory === "All"
                ? "bg-green-600 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                activeCategory === cat
                  ? "bg-green-600 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          {displayFAQs.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">No questions match your search.</p>
            </div>
          ) : (
            displayFAQs.map((faq, idx) => {
              const originalIdx = faqs.indexOf(faq);
              const isOpen = openIndex === originalIdx;
              return (
                <div
                  key={idx}
                  className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition"
                >
                  <button
                    onClick={() => setOpenIndex(isOpen ? null : originalIdx)}
                    className="w-full flex items-center justify-between p-6 text-left"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                        <HelpCircle className="w-4 h-4 text-green-600" />
                      </div>
                      <div>
                        <span className="text-xs text-green-600 font-medium uppercase tracking-wider">
                          {faq.category}
                        </span>
                        <h3 className="font-semibold text-gray-900 mt-1">{faq.question}</h3>
                      </div>
                    </div>
                    {isOpen ? (
                      <ChevronUp className="w-5 h-5 text-gray-400 flex-shrink-0" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-gray-400 flex-shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-6 pl-16">
                      <p className="text-gray-600 leading-relaxed">{faq.answer}</p>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        <div className="mt-16 bg-gradient-to-r from-green-600 to-emerald-700 rounded-2xl p-8 text-white text-center">
          <MessageCircle className="w-12 h-12 mx-auto mb-4 opacity-90" />
          <h2 className="text-2xl font-bold mb-2">Still have questions?</h2>
          <p className="text-green-100 mb-6 max-w-xl mx-auto">
            Can&apos;t find what you&apos;re looking for? Our support team is here to help.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/contact"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white text-green-700 rounded-xl font-semibold hover:shadow-xl transition"
            >
              <MessageCircle className="w-4 h-4" />
              Send Message
            </Link>
            <a
              href="tel:0742000000"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 border-2 border-white/30 text-white rounded-xl font-semibold hover:bg-white/10 transition"
            >
              <Phone className="w-4 h-4" />
              Call 0742 000 000
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
