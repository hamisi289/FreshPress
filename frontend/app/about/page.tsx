'use client';

import Link from 'next/link';
import { 
  Users, 
  Package, 
  Calendar, 
  Star, 
  Award,
  Heart,
  Truck,
  Clock,
  Shield,
  ThumbsUp
} from 'lucide-react';

export default function AboutPage() {
  const stats = [
    { value: '500+', label: 'Happy Customers', icon: Users, color: 'from-blue-500 to-blue-600' },
    { value: '3,500+', label: 'Orders Delivered', icon: Package, color: 'from-green-500 to-green-600' },
    { value: '2', label: 'Years of Service', icon: Calendar, color: 'from-purple-500 to-purple-600' },
    { value: '4.9', label: 'Average Rating', icon: Star, color: 'from-yellow-500 to-yellow-600' },
  ];

  const team = [
    { name: 'Khalid Hamisi', role: 'Founder & CEO', emoji: '👨‍💼', bio: '10+ years in laundry industry', experience: 'Expert in quality control' },
    { name: 'Vincent Omwami', role: 'Operations Manager', emoji: '👨‍💼', bio: 'Logistics specialist', experience: 'Ensures timely delivery' },
    { name: 'Mary Akinyi', role: 'Customer Care Lead', emoji: '👩‍💬', bio: 'Customer satisfaction expert', experience: 'Always here to help' },
    { name: 'John Otieno', role: 'Delivery Lead', emoji: '🚚', bio: 'Fleet management pro', experience: 'Free pickup & delivery' },
  ];

  const values = [
    { icon: Heart, title: 'Customer First', desc: 'Your satisfaction is our top priority', color: 'text-red-500' },
    { icon: Shield, title: 'Quality Guaranteed', desc: 'Professional cleaning standards', color: 'text-green-500' },
    { icon: Clock, title: 'On-Time Delivery', desc: 'Never miss a deadline', color: 'text-blue-500' },
    { icon: ThumbsUp, title: 'Eco-Friendly', desc: 'Safe for you and the environment', color: 'text-purple-500' },
  ];

  return (
    <div>
      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-green-600 to-emerald-700 text-white py-16 mb-12 overflow-hidden">
        <div className="absolute inset-0 bg-black/20" />
        <div className="relative container mx-auto px-4 text-center">
          <h1 className="text-4xl lg:text-5xl font-bold mb-4">About FreshPress Kisii</h1>
          <p className="text-xl max-w-2xl mx-auto opacity-95">
            Kisii&apos;s most trusted laundry service, delivering spotless clothes 
            with unmatched convenience since 2024.
          </p>
        </div>
      </div>

      {/* Our Story */}
      <div className="container mx-auto px-4 mb-16">
        <div className="bg-white rounded-2xl shadow-lg p-8 md:p-12">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-green-100 to-green-200 rounded-full flex items-center justify-center">
              <Heart className="w-6 h-6 text-green-600" />
            </div>
            <h2 className="text-3xl font-bold text-gray-800">Our Story</h2>
          </div>
          <div className="space-y-4 text-gray-600 leading-relaxed">
            <p>
              FreshPress Kisii was born from a simple observation: busy professionals, students, 
              and families in Kisii were struggling to find time for laundry. We started with a 
              single goal — to make laundry day effortless, affordable, and reliable.
            </p>
            <p>
              Today, we&apos;ve grown into Kisii&apos;s most trusted laundry service, serving over 
              500 happy customers across Daraja Mbili, Nyanchwa, Getembe, and surrounding estates. 
              Every item is handled with care by our trained professionals using premium 
              eco-friendly detergents.
            </p>
            <p>
              We&apos;re committed to quality, convenience, and customer satisfaction. Our free 
              pickup and delivery service means you never have to leave your home or office 
              to get fresh, clean laundry.
            </p>
          </div>
        </div>
      </div>

      {/* Our Mission */}
      <div className="container mx-auto px-4 mb-16">
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-8 md:p-12 border border-green-100">
          <div className="text-center max-w-3xl mx-auto">
            <Award className="w-12 h-12 text-green-600 mx-auto mb-4" />
            <h2 className="text-2xl lg:text-3xl font-bold text-gray-800 mb-4">Our Mission</h2>
            <p className="text-gray-700 text-lg">
              To provide premium laundry services that save time, deliver quality, 
              and bring peace of mind to every household and business in Kisii.
            </p>
            <div className="mt-6 flex justify-center gap-2">
              <span className="inline-flex items-center gap-1 text-green-700 text-sm">✨ Premium Quality</span>
              <span className="text-gray-400">•</span>
              <span className="inline-flex items-center gap-1 text-green-700 text-sm">🚀 Fast Delivery</span>
              <span className="text-gray-400">•</span>
              <span className="inline-flex items-center gap-1 text-green-700 text-sm">💚 Eco-Friendly</span>
            </div>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="container mx-auto px-4 mb-16">
        <h2 className="text-3xl font-bold mb-8 text-center text-gray-800">Our Impact in Kisii</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div 
                key={stat.label} 
                className="bg-white rounded-2xl shadow-md p-6 text-center hover:shadow-xl transition-all hover:-translate-y-1 group cursor-pointer border border-gray-100"
              >
                <div className={`w-16 h-16 bg-gradient-to-br ${stat.color} rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform`}>
                  <Icon className="w-8 h-8 text-white" />
                </div>
                <div className="text-3xl font-bold text-gray-800">{stat.value}</div>
                <div className="text-gray-600 text-sm mt-1">{stat.label}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Our Values */}
      <div className="container mx-auto px-4 mb-16">
        <h2 className="text-3xl font-bold mb-8 text-center text-gray-800">Our Core Values</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {values.map((value) => {
            const Icon = value.icon;
            return (
              <div 
                key={value.title} 
                className="bg-white rounded-2xl p-6 text-center hover:shadow-xl transition-all hover:-translate-y-1 border border-gray-100"
              >
                <Icon className={`w-12 h-12 ${value.color} mx-auto mb-3`} />
                <h3 className="font-bold text-lg mb-2 text-gray-800">{value.title}</h3>
                <p className="text-gray-600 text-sm">{value.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Meet the Team */}
      <div className="container mx-auto px-4 mb-16">
        <h2 className="text-3xl font-bold mb-4 text-center text-gray-800">Meet the Team</h2>
        <p className="text-center text-gray-600 mb-8 max-w-2xl mx-auto">
          Dedicated professionals committed to delivering the best laundry service in Kisii
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {team.map((member) => (
            <div 
              key={member.name} 
              className="bg-white rounded-2xl shadow-md p-6 text-center hover:shadow-xl transition-all hover:-translate-y-1 group border border-gray-100"
            >
              <div className="text-6xl mb-3 group-hover:scale-110 transition-transform inline-block">
                {member.emoji}
              </div>
              <h3 className="font-bold text-lg text-gray-800">{member.name}</h3>
              <p className="text-green-600 text-sm font-semibold mt-1">{member.role}</p>
              <p className="text-gray-500 text-xs mt-2">{member.bio}</p>
              <p className="text-gray-400 text-xs mt-1">{member.experience}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Why Choose Us */}
      <div className="container mx-auto px-4 mb-16">
        <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-8 md:p-12 text-white">
          <div className="text-center max-w-3xl mx-auto">
            <Truck className="w-12 h-12 text-green-400 mx-auto mb-4" />
            <h2 className="text-2xl lg:text-3xl font-bold mb-4">Why Choose FreshPress Kisii?</h2>
            <div className="grid sm:grid-cols-2 gap-4 mt-6">
              <div className="flex items-center gap-2 bg-white/10 rounded-lg p-3">
                <Shield className="w-5 h-5 text-green-400" />
                <span className="text-sm">Quality guaranteed</span>
              </div>
              <div className="flex items-center gap-2 bg-white/10 rounded-lg p-3">
                <Clock className="w-5 h-5 text-green-400" />
                <span className="text-sm">Same-day service</span>
              </div>
              <div className="flex items-center gap-2 bg-white/10 rounded-lg p-3">
                <Truck className="w-5 h-5 text-green-400" />
                <span className="text-sm">Free pickup & delivery</span>
              </div>
              <div className="flex items-center gap-2 bg-white/10 rounded-lg p-3">
                <Star className="w-5 h-5 text-yellow-400" />
                <span className="text-sm">4.9⭐ from 500+ customers</span>
              </div>
            </div>
            <Link
              href="/order"
              className="inline-block mt-8 bg-green-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-green-700 transition-all hover:shadow-lg"
            >
              Get Started Today
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}