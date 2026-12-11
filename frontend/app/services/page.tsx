'use client';

import Link from 'next/link';
import { useState } from 'react';
import { 
  Shirt, 
  Sparkles, 
  Droplets, 
  Wind, 
  Clock, 
  Shield, 
  CheckCircle,
  ArrowRight,
  Truck
} from 'lucide-react';

export default function ServicesPage() {
  const [selectedService, setSelectedService] = useState<string | null>(null);

  const services = [
    {
      id: 'wash-fold',
      icon: Shirt,
      name: 'Wash & Fold',
      description: 'Thorough washing, drying, and neat folding of all your laundry items.',
      detailedDesc: 'We use premium eco-friendly detergents, separate colors by fabric type, and ensure each item is carefully washed, dried, and folded with precision. Perfect for everyday laundry including shirts, trousers, jeans, towels, and bed sheets.',
      turnaround: '24-48 hours',
      popular: true,
      features: [
        'Color separation',
        'Eco-friendly detergents',
        'Professional folding',
        'Fresh scent guaranteed',
        'Stain pre-treatment',
      ],
      color: 'from-blue-500 to-blue-600',
      suitable: ['Everyday clothes', 'Bed sheets', 'Towels', 'Jeans'],
    },
    {
      id: 'ironing',
      icon: Sparkles,
      name: 'Ironing Only',
      description: 'Professional pressing for all fabric types to give a crisp, fresh look.',
      detailedDesc: 'Expert ironing service using professional-grade equipment. We carefully press each item to remove wrinkles and give your clothes a crisp, professional finish. Perfect for shirts, trousers, dresses, and school uniforms.',
      turnaround: '24 hours',
      popular: false,
      features: [
        'Professional equipment',
        'Crisp finish guaranteed',
        'All fabric types',
        'Same-day available',
        'Fabric protection',
      ],
      color: 'from-green-500 to-green-600',
      suitable: ['Shirts', 'Trousers', 'Dresses', 'School uniforms'],
    },
    {
      id: 'dry-cleaning',
      icon: Droplets,
      name: 'Dry Cleaning',
      description: 'Specialized chemical cleaning for delicate and formal wear.',
      detailedDesc: 'Professional dry cleaning using gentle solvents that protect fabric integrity while removing tough stains. Ideal for suits, dresses, jackets, and other delicate items that cannot be machine washed.',
      turnaround: '48-72 hours',
      popular: false,
      features: [
        'Delicate care',
        'Stain protection',
        'Fabric preservation',
        'Professional finish',
        'Odor removal',
      ],
      color: 'from-purple-500 to-purple-600',
      suitable: ['Suits', 'Dresses', 'Jackets', 'Traditional wear'],
    },
    {
      id: 'stain-removal',
      icon: Wind,
      name: 'Stain Removal',
      description: 'Expert treatment for tough stains like oil, wine, coffee, and blood.',
      detailedDesc: 'Specialized stain treatment using professional-grade products. Our experts analyze each stain type and use the safest method to remove it without damaging your fabric.',
      turnaround: '24-48 hours',
      popular: false,
      features: [
        'Tough stain treatment',
        'Safe on all fabrics',
        'Professional products',
        'Money-back guarantee',
        'Color-safe process',
      ],
      color: 'from-orange-500 to-orange-600',
      suitable: ['Oil stains', 'Wine spills', 'Coffee marks', 'Blood stains'],
    },
  ];

  return (
    <div>
      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-green-600 to-emerald-700 text-white py-16 mb-12 overflow-hidden">
        <div className="absolute inset-0 bg-black/20" />
        <div className="relative container mx-auto px-4 text-center">
          <h1 className="text-4xl lg:text-5xl font-bold mb-4">Our Services</h1>
          <p className="text-xl max-w-2xl mx-auto opacity-95">
            Professional laundry solutions tailored to your needs
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <div className="bg-white/20 backdrop-blur-sm rounded-full px-4 py-2 text-sm">
              🚚 Free pickup & delivery
            </div>
            <div className="bg-white/20 backdrop-blur-sm rounded-full px-4 py-2 text-sm">
              ✅ Quality guaranteed
            </div>
            <div className="bg-white/20 backdrop-blur-sm rounded-full px-4 py-2 text-sm">
              💳 Pay after delivery
            </div>
          </div>
        </div>
      </div>

      {/* Services Grid */}
      <div className="container mx-auto px-4 mb-16">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold mb-4 text-gray-800">What We Offer</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Choose from our range of professional laundry services
          </p>
        </div>
        <div className="grid lg:grid-cols-2 gap-8">
          {services.map((service) => {
            const Icon = service.icon;
            const isSelected = selectedService === service.id;
            return (
              <div
                key={service.id}
                className={`bg-white rounded-2xl shadow-lg overflow-hidden transition-all duration-300 hover:shadow-2xl cursor-pointer ${
                  isSelected ? 'ring-2 ring-green-500 scale-[1.02]' : ''
                }`}
                onClick={() => setSelectedService(isSelected ? null : service.id)}
              >
                <div className={`bg-gradient-to-r ${service.color} p-6 text-white`}>
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center mb-3">
                        <Icon className="w-7 h-7 text-white" />
                      </div>
                      <h2 className="text-2xl font-bold">{service.name}</h2>
                      <p className="text-white/90 text-sm mt-1">{service.description}</p>
                    </div>
                    {service.popular && (
                      <div className="bg-yellow-400 text-gray-800 text-xs font-bold px-3 py-1 rounded-full">
                        Most Popular
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="p-6">
                  <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-1 text-gray-600">
                      <Clock className="w-4 h-4" />
                      <span className="text-sm">Turnaround: {service.turnaround}</span>
                    </div>
                  </div>

                  <div className="border-t pt-4 mb-4">
                    <h3 className="font-semibold text-gray-800 mb-2">Features:</h3>
                    <div className="grid grid-cols-2 gap-2">
                      {service.features.map((feature, idx) => (
                        <div key={idx} className="flex items-center gap-1 text-sm text-gray-600">
                          <CheckCircle className="w-4 h-4 text-green-500" />
                          <span>{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="border-t pt-4 mb-4">
                    <h3 className="font-semibold text-gray-800 mb-2">Best For:</h3>
                    <div className="flex flex-wrap gap-2">
                      {service.suitable.map((item, idx) => (
                        <span key={idx} className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded-full">
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>

                  {isSelected && (
                    <div className="border-t pt-4 mt-2 animate-slideDown">
                      <p className="text-gray-600 text-sm mb-4">{service.detailedDesc}</p>
                      <Link
                        href="/pricing"
                        className="inline-flex items-center gap-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-2.5 rounded-lg text-sm font-semibold hover:shadow-lg transition"
                      >
                        View Pricing
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  )}

                  {!isSelected && (
                    <button className="text-green-600 text-sm font-semibold flex items-center gap-1 hover:gap-2 transition-all">
                      Click for more details
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Service Process */}
      <div className="container mx-auto px-4 mb-16">
        <div className="bg-gray-50 rounded-2xl p-8">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-gray-800">Our Service Process</h2>
            <p className="text-gray-600">Simple, transparent, and hassle-free</p>
          </div>
          <div className="grid md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-2xl font-bold text-green-600">1</span>
              </div>
              <h3 className="font-semibold text-gray-800">Place Order</h3>
              <p className="text-sm text-gray-600">Online or phone call</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Truck className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="font-semibold text-gray-800">Free Pickup</h3>
              <p className="text-sm text-gray-600">From your doorstep</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Shield className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="font-semibold text-gray-800">Professional Clean</h3>
              <p className="text-sm text-gray-600">Expert care for fabrics</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Sparkles className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="font-semibold text-gray-800">Fresh Delivery</h3>
              <p className="text-sm text-gray-600">Returned clean & folded</p>
            </div>
          </div>
        </div>
      </div>

      {/* FAQ Section */}
      <div className="container mx-auto px-4 mb-16">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-gray-800">Common Questions</h2>
          <p className="text-gray-600">Everything you need to know about our services</p>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl p-6 shadow-md">
            <h3 className="font-bold text-gray-800 mb-2">How do I place an order?</h3>
            <p className="text-gray-600 text-sm">You can order online through our website or call us directly. We'll schedule a free pickup at your convenience.</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-md">
            <h3 className="font-bold text-gray-800 mb-2">Do you handle delicate fabrics?</h3>
            <p className="text-gray-600 text-sm">Yes! We offer specialized dry cleaning for delicate items like suits, dresses, and traditional wear.</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-md">
            <h3 className="font-bold text-gray-800 mb-2">What areas do you serve?</h3>
            <p className="text-gray-600 text-sm">We serve Kisii town, Daraja Mbili, Nyanchwa, Getembe, and surrounding estates.</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-md">
            <h3 className="font-bold text-gray-800 mb-2">How do I pay?</h3>
            <p className="text-gray-600 text-sm">We accept M-Pesa, cash on delivery, and bank transfers. Payment is made when we deliver your clean laundry.</p>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="container mx-auto px-4 mb-16">
        <div className="bg-gradient-to-r from-green-600 to-emerald-700 rounded-2xl p-10 text-center text-white">
          <h2 className="text-3xl font-bold mb-3">Ready for Fresh, Clean Laundry?</h2>
          <p className="text-lg mb-6 text-green-100">Check our affordable pricing and book your first order</p>
          <Link
            href="/pricing"
            className="inline-flex items-center justify-center gap-2 px-8 py-3 bg-white text-green-600 rounded-lg font-semibold hover:shadow-xl transition-all hover:scale-105"
          >
            View Pricing
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </div>
    </div>
  );
}