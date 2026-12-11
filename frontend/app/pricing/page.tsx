"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Calculator,
  Truck,
  Shield,
  CheckCircle,
  Clock,
  ArrowRight,
  WashingMachine,
  Sparkles,
  Droplets,
  Star,
  Phone,
} from "lucide-react";

export default function PricingPage() {
  const [weight, setWeight] = useState(5);
  const [serviceType, setServiceType] = useState("regular");
  const [isAnnual, setIsAnnual] = useState(false);

  // Updated pricing tiers
  const pricing = [
    { range: "0 - 1kg", regular: 100, premium: 200, express: 300 },
    { range: "1.1 - 2kg", regular: 200, premium: 350, express: 450 },
    { range: "2.1 - 3kg", regular: 280, premium: 420, express: 550 },
    { range: "3.1 - 4.9kg", regular: 350, premium: 500, express: 650 },
    { range: "5 - 9.9kg", regular: 500, premium: 650, express: 850 },
    { range: "10kg+", regular: 900, premium: 1200, express: 1600 },
  ];

  const getPrice = () => {
    let basePrice = 0;
    if (weight <= 1) basePrice = serviceType === "regular" ? 100 : serviceType === "premium" ? 200 : 300;
    else if (weight <= 2) basePrice = serviceType === "regular" ? 200 : serviceType === "premium" ? 350 : 450;
    else if (weight <= 3) basePrice = serviceType === "regular" ? 280 : serviceType === "premium" ? 420 : 550;
    else if (weight <= 4.9) basePrice = serviceType === "regular" ? 350 : serviceType === "premium" ? 500 : 650;
    else if (weight <= 9.9) basePrice = serviceType === "regular" ? 500 : serviceType === "premium" ? 650 : 850;
    else basePrice = serviceType === "regular" ? 900 : serviceType === "premium" ? 1200 : 1600;
    
    // Apply 15% discount for annual subscription
    if (isAnnual) return Math.round(basePrice * 0.85);
    return basePrice;
  };

  const specialItems = [
    { item: "Duvet / Comforter", price: "KES 500", time: "2-3 days" },
    { item: "Carpet / Rug (small)", price: "KES 500", time: "2-3 days" },
    { item: "Leather Jacket", price: "KES 300", time: "2 days" },
    { item: "Curtains (per pair)", price: "KES 400", time: "2-3 days" },
    { item: "Wedding Dress", price: "KES 1,500", time: "3-5 days" },
    { item: "Suit (2-piece)", price: "KES 600", time: "2 days" },
  ];

  const bulkDiscounts = [
    { kg: "20kg+", price: "KES 1,600", saving: "Save 20%" },
    { kg: "50kg+", price: "KES 3,750", saving: "Save 25%" },
    { kg: "100kg+", price: "KES 7,000", saving: "Save 30%" },
  ];

  const membershipPlans = [
    { name: "Basic", price: "1,500", features: ["5kg free monthly", "10% off all services", "Free pickup"], popular: false },
    { name: "Premium", price: "3,500", features: ["15kg free monthly", "20% off all services", "Free pickup & delivery", "Priority support"], popular: true },
    { name: "Family", price: "6,000", features: ["30kg free monthly", "25% off all services", "Free pickup & delivery", "24/7 support", "Free stain removal"], popular: false },
  ];

  return (
    <div className="bg-gradient-to-b from-white to-gray-50">
      {/* Hero Section - Clean & Simple */}
      <section className="py-16 md:py-20">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 bg-green-50 rounded-full px-4 py-2 mb-6">
            <Sparkles className="w-4 h-4 text-green-600" />
            <span className="text-sm text-green-700 font-medium">No Hidden Fees</span>
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900">
            Simple & Transparent
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-500 block mt-2">
              Pricing
            </span>
          </h1>
          <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">
            Choose the perfect plan for your laundry needs. Pay only for what you need.
          </p>
        </div>
      </section>

      {/* Price Calculator - Enhanced */}
      <section className="py-10">
        <div className="max-w-5xl mx-auto px-6">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-green-600 to-emerald-600 px-8 py-6">
              <div className="flex items-center gap-3">
                <div className="bg-white/20 rounded-xl p-2">
                  <Calculator className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">Price Calculator</h2>
                  <p className="text-green-100 text-sm">Get an instant estimate</p>
                </div>
              </div>
            </div>
            
            <div className="p-8">
              <div className="grid md:grid-cols-2 gap-8 mb-8">
                <div>
                  <label className="block font-semibold text-gray-700 mb-3">
                    Service Type
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {["regular", "premium", "express"].map((type) => (
                      <button
                        key={type}
                        onClick={() => setServiceType(type)}
                        className={`py-2.5 rounded-lg font-medium text-sm transition-all capitalize ${
                          serviceType === type
                            ? "bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-md"
                            : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    {serviceType === "regular" && "⭐ Standard washing & folding"}
                    {serviceType === "premium" && "✨ Eco-friendly detergents & softeners"}
                    {serviceType === "express" && "⚡ Same-day service (additional fee)"}
                  </p>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-3">
                    Weight: {weight}kg
                  </label>
                  <input
                    type="range"
                    min="0.5"
                    max="30"
                    step="0.5"
                    value={weight}
                    onChange={(e) => setWeight(Number(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-green-600"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-2">
                    <span>0.5kg</span>
                    <span>10kg</span>
                    <span>20kg</span>
                    <span>30kg</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl mb-6">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="annual"
                    checked={isAnnual}
                    onChange={(e) => setIsAnnual(e.target.checked)}
                    className="w-4 h-4 text-green-600 rounded focus:ring-green-500"
                  />
                  <label htmlFor="annual" className="text-sm text-gray-700">
                    Annual subscription (15% off)
                  </label>
                </div>
                {isAnnual && (
                  <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                    Save 15%
                  </span>
                )}
              </div>

              <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 text-center border border-green-100">
                <p className="text-gray-600 text-sm mb-2">Estimated Total</p>
                <h3 className="text-5xl font-bold text-green-600">
                  KES {getPrice().toLocaleString()}
                </h3>
                <p className="text-xs text-gray-500 mt-2">
                  *Includes free pickup & delivery
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Table - Main */}
      <section className="py-16">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-gray-900">Wash & Fold Pricing</h2>
            <p className="text-gray-600 mt-2">Choose the service that fits your needs</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full bg-white rounded-2xl overflow-hidden shadow-lg">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left px-6 py-4 font-semibold text-gray-900">Weight</th>
                  <th className="text-left px-6 py-4 font-semibold text-gray-900">Regular</th>
                  <th className="text-left px-6 py-4 font-semibold text-gray-900">Premium</th>
                  <th className="text-left px-6 py-4 font-semibold text-gray-900">Express</th>
                </tr>
              </thead>
              <tbody>
                {pricing.map((row, idx) => (
                  <tr key={idx} className="border-t border-gray-100 hover:bg-gray-50 transition">
                    <td className="px-6 py-4 font-medium text-gray-900">{row.range}</td>
                    <td className="px-6 py-4 text-gray-700">KES {row.regular}</td>
                    <td className="px-6 py-4 text-gray-700">KES {row.premium}</td>
                    <td className="px-6 py-4">
                      <span className="text-green-600 font-semibold">KES {row.express}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Special Items */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-gray-900">Special Items</h2>
            <p className="text-gray-600 mt-2">Expert care for delicate and oversized items</p>
          </div>

          <div className="bg-gray-50 rounded-2xl overflow-hidden border border-gray-200">
            <table className="w-full">
              <thead className="bg-gray-100">
                <tr>
                  <th className="text-left px-6 py-4 font-semibold text-gray-900">Item</th>
                  <th className="text-left px-6 py-4 font-semibold text-gray-900">Price</th>
                  <th className="text-left px-6 py-4 font-semibold text-gray-900">Turnaround</th>
                </tr>
              </thead>
              <tbody>
                {specialItems.map((item, idx) => (
                  <tr key={idx} className="border-t border-gray-200">
                    <td className="px-6 py-4 text-gray-900">{item.item}</td>
                    <td className="px-6 py-4 font-medium text-green-600">{item.price}</td>
                    <td className="px-6 py-4 text-gray-500 text-sm">{item.time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Bulk Discounts */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-gray-900">Bulk Discounts</h2>
            <p className="text-gray-600 mt-2">Perfect for businesses and large households</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {bulkDiscounts.map((discount, idx) => (
              <div key={idx} className="bg-white rounded-xl p-6 text-center shadow-md border border-gray-100">
                <div className="text-3xl font-bold text-gray-900 mb-2">{discount.kg}</div>
                <div className="text-2xl font-bold text-green-600 mb-2">{discount.price}</div>
                <span className="inline-block bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full">
                  {discount.saving}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Membership Plans */}
      <section className="py-16">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-gray-900">Membership Plans</h2>
            <p className="text-gray-600 mt-2">Best value for regular customers</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {membershipPlans.map((plan, idx) => (
              <div
                key={idx}
                className={`relative bg-white rounded-2xl p-6 shadow-lg transition-all hover:shadow-xl ${
                  plan.popular ? "ring-2 ring-green-500" : ""
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-green-600 to-emerald-600 text-white text-xs px-3 py-1 rounded-full">
                    Most Popular
                  </div>
                )}
                <div className="text-center">
                  <h3 className="text-xl font-bold text-gray-900">{plan.name}</h3>
                  <div className="mt-4">
                    <span className="text-3xl font-bold text-gray-900">KES {plan.price}</span>
                    <span className="text-gray-500">/month</span>
                  </div>
                  <ul className="mt-6 space-y-3 text-left">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm text-gray-600">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <button className="mt-6 w-full py-2.5 rounded-lg font-semibold bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:shadow-lg transition">
                    Subscribe Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Summary - Minimal */}
      <section className="py-16 bg-white border-t border-gray-100">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: Truck, title: "Free Pickup & Delivery", desc: "We come to your door" },
              { icon: Clock, title: "24-Hour Service", desc: "Fast turnaround time" },
              { icon: Shield, title: "Quality Guaranteed", desc: "100% satisfaction" },
            ].map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <div key={idx} className="flex items-center gap-4 p-4 rounded-xl hover:bg-gray-50 transition">
                  <div className="bg-green-100 rounded-xl p-3">
                    <Icon className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{feature.title}</h3>
                    <p className="text-sm text-gray-500">{feature.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-green-600 to-emerald-700">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Ready to Schedule a Pickup?
          </h2>
          <p className="text-green-100 mb-8">
            Join thousands of happy customers who trust us with their laundry
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/order"
              className="inline-flex items-center gap-2 px-8 py-3 bg-white text-green-700 rounded-xl font-semibold hover:shadow-xl transition"
            >
              Book Pickup Now
              <ArrowRight size={18} />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-8 py-3 border-2 border-white/30 text-white rounded-xl font-semibold hover:bg-white/10 transition"
            >
              <Phone size={18} />
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}