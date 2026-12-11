"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import {
  ArrowRight,
  Shirt,
  Truck,
  Clock,
  Shield,
  Phone,
  CheckCircle,
  Star,
  MapPin,
  ChevronRight,
  WashingMachine,
  Droplets,
  Sparkles,
  Calendar,
  MessageCircle,
  ChevronLeft,
  User,
  LogIn,
} from "lucide-react";

export default function HomePage() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Check if user is logged in
  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      try {
        setUser(JSON.parse(userData));
      } catch (e) {
        setUser(null);
      }
    }
  }, []);

  const services = [
    {
      name: "Wash & Fold",
      description: "Professional washing, gentle drying, and meticulous folding. Perfect for everyday garments.",
      price: "KES 50/kg",
      icon: WashingMachine,
      gradient: "from-blue-500 to-cyan-500",
      features: ["Eco-friendly detergents", "Temperature controlled", "Stain pre-treatment"],
    },
    {
      name: "Ironing Only",
      description: "Expert pressing that removes every wrinkle. Clothes look crisp and professionally finished.",
      price: "KES 30/kg",
      icon: Shirt,
      gradient: "from-purple-500 to-pink-500",
      features: ["Professional steam press", "Fabric protection", "Perfect creases"],
    },
    {
      name: "Dry Cleaning",
      description: "Premium care for delicate fabrics, suits, and special occasion wear.",
      price: "KES 40/item",
      icon: Droplets,
      gradient: "from-amber-500 to-orange-500",
      features: ["Gentle solvents", "Spot treatment", "Garment bag included"],
    },
  ];

  const features = [
    {
      title: "Free Pickup & Delivery",
      description: "We come to your door—no extra charges, no hassle.",
      icon: Truck,
    },
    {
      title: "24-Hour Turnaround",
      description: "Drop off today, get fresh laundry tomorrow.",
      icon: Clock,
    },
    {
      title: "Eco-Friendly Cleaning",
      description: "Safe for your family and the environment.",
      icon: Sparkles,
    },
    {
      title: "Secure M-Pesa Payments",
      description: "Fast, easy, and completely secure transactions.",
      icon: Shield,
    },
  ];

  const testimonials = [
    {
      name: "Sarah Mwangi",
      role: "Business Owner",
      content: "I've tried several laundry services in Kisii, but none compare to the quality and reliability. My clothes always come back perfectly cleaned and folded. The free delivery saves me so much time!",
      rating: 5,
      image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop",
    },
    {
      name: "James Otieno",
      role: "Medical Professional",
      content: "Working long hours means laundry is always a challenge. This service has been a lifesaver. The 24-hour turnaround is consistent, and their attention to detail on dress shirts is exceptional.",
      rating: 5,
      image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop",
    },
    {
      name: "Grace Kerubo",
      role: "University Student",
      content: "Affordable prices and great quality. The student discount makes it accessible, and the pickup/delivery is always on time. Highly recommend for anyone with a busy schedule!",
      rating: 4,
      image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop",
    },
  ];

  const stats = [
    { value: "500+", label: "Happy Customers" },
    { value: "24hr", label: "Avg. Turnaround" },
    { value: "4.9★", label: "Customer Rating" },
    { value: "100%", label: "Satisfaction" },
  ];

  const nextTestimonial = () => {
    setActiveTestimonial((prev) => (prev + 1) % testimonials.length);
  };

  const prevTestimonial = () => {
    setActiveTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  // Get dashboard link based on role
  const getDashboardLink = () => {
    if (!user) return '/auth/login';
    return user.is_admin ? '/admin/dashboard' : '/client/dashboard';
  };

  return (
    <div className="bg-white">
      {/* Sticky Navbar */}
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? "bg-white/95 backdrop-blur-md shadow-sm py-3" : "bg-transparent py-5"
      }`}>
        <div className="container mx-auto px-6 max-w-6xl flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-green-600 rounded-lg p-1.5">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl text-gray-900">FreshCare</span>
          </div>
          
          <nav className="hidden md:flex items-center gap-8">
            <Link href="#services" className="text-gray-600 hover:text-green-600 transition">Services</Link>
            <Link href="#how-it-works" className="text-gray-600 hover:text-green-600 transition">How It Works</Link>
            <Link href="#reviews" className="text-gray-600 hover:text-green-600 transition">Reviews</Link>
            <Link href="/pricing" className="text-gray-600 hover:text-green-600 transition">Pricing</Link>
          </nav>
          
          <div className="flex items-center gap-3">
            {/* Login/Sign In Button */}
            {user ? (
              <Link
                href={getDashboardLink()}
                className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-green-600 transition font-medium"
              >
                <User className="w-4 h-4" />
                <span className="hidden sm:inline">Dashboard</span>
              </Link>
            ) : (
              <>
                <Link
                  href="/register"
                  className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-green-600 transition font-medium"
                >
                  <User className="w-4 h-4" />
                  <span className="hidden sm:inline">Create Account</span>
                </Link>
                <Link
                  href="/auth/login"
                  className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-green-600 transition font-medium"
                >
                  <LogIn className="w-4 h-4" />
                  <span className="hidden sm:inline">Sign In</span>
                </Link>
              </>
            )}
            
            <Link
              href="/order"
              className="px-5 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition shadow-md hover:shadow-lg"
            >
              Book Now
            </Link>
          </div>
        </div>
      </header>

      {/* Rest of the page remains the same */}
      {/* HERO SECTION */}
      <section className="relative min-h-screen flex items-center pt-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-green-50 via-white to-blue-50" />
        <div className="absolute top-20 right-0 w-96 h-96 bg-green-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" />
        <div className="absolute bottom-20 left-0 w-96 h-96 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse delay-1000" />
        
        <div className="container mx-auto px-6 max-w-6xl relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-green-50 px-4 py-2 text-sm text-green-700 mb-6">
                <Sparkles className="w-4 h-4" />
                <span>Trusted Laundry Service in Kisii</span>
              </div>
              <h1 className="text-5xl lg:text-7xl font-bold text-gray-900 leading-tight">
                Laundry Done
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-500 block">
                  Right. Picked & Delivered.
                </span>
              </h1>
              <p className="mt-6 text-xl text-gray-600 leading-relaxed">
                Professional laundry services for homes and businesses in Kisii. 
                Fast pickup, expert cleaning, and reliable delivery—all at your doorstep.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 mt-10">
                <Link
                  href="/order"
                  className="group inline-flex items-center justify-center gap-2 px-8 py-4 bg-green-600 text-white rounded-xl font-semibold hover:bg-green-700 transition-all duration-300 shadow-lg hover:shadow-xl hover:-translate-y-0.5"
                >
                  Schedule Pickup
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition" />
                </Link>
                <Link
                  href="/pricing"
                  className="inline-flex items-center justify-center px-8 py-4 border-2 border-gray-300 rounded-xl font-semibold hover:border-green-600 hover:bg-green-50 transition-all duration-300"
                >
                  View Pricing
                </Link>
              </div>
              <div className="grid grid-cols-4 gap-6 mt-16 pt-6 border-t border-gray-100">
                {stats.map((stat, idx) => (
                  <div key={idx}>
                    <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                    <p className="text-gray-500 text-sm mt-1">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative lg:block hidden">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl">
                <img 
                  src="https://images.unsplash.com/photo-1545173168-9f1947eebb7f?w=600&h=700&fit=crop"
                  alt="Fresh laundry"
                  className="w-full h-auto object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
              </div>
              <div className="absolute -bottom-6 -left-6 bg-white rounded-xl shadow-xl p-4 flex items-center gap-3 animate-bounce">
                <div className="bg-green-100 rounded-full p-2">
                  <Truck className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="font-semibold text-sm">Free Pickup</p>
                  <p className="text-xs text-gray-500">Same-day available</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES SECTION */}
      <section id="services" className="py-24 bg-gradient-to-b from-white to-gray-50">
        <div className="container mx-auto px-6 max-w-6xl">
          <div className="text-center mb-16">
            <span className="text-green-600 font-semibold text-sm uppercase tracking-wider">Our Services</span>
            <h2 className="text-4xl font-bold text-gray-900 mt-2">
              Professional Care for Every Fabric
            </h2>
            <p className="text-gray-600 mt-4 max-w-2xl mx-auto">
              Choose from our range of premium laundry services tailored to your needs.
              Simple pricing, exceptional results.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {services.map((service, idx) => {
              const Icon = service.icon;
              return (
                <div
                  key={service.name}
                  className="group bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2"
                >
                  <div className={`h-2 bg-gradient-to-r ${service.gradient}`} />
                  <div className="p-8">
                    <div className="bg-green-50 rounded-xl w-14 h-14 flex items-center justify-center mb-6 group-hover:scale-110 transition duration-300">
                      <Icon className="w-7 h-7 text-green-600" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900">{service.name}</h3>
                    <p className="text-gray-600 mt-3 leading-relaxed">{service.description}</p>
                    <div className="mt-4 space-y-2">
                      {service.features.map((feature) => (
                        <div key={feature} className="flex items-center gap-2 text-sm text-gray-500">
                          <CheckCircle className="w-4 h-4 text-green-500" />
                          <span>{feature}</span>
                        </div>
                      ))}
                    </div>
                    <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between">
                      <p className="text-green-600 font-bold text-xl">{service.price}</p>
                      <Link href="/order" className="text-green-600 font-medium hover:gap-2 inline-flex items-center gap-1 transition-all">
                        Select <ChevronRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="py-24 bg-white">
        <div className="container mx-auto px-6 max-w-6xl">
          <div className="text-center mb-16">
            <span className="text-green-600 font-semibold text-sm uppercase tracking-wider">Simple Process</span>
            <h2 className="text-4xl font-bold text-gray-900 mt-2">
              Laundry Made Easy in 3 Steps
            </h2>
            <p className="text-gray-600 mt-4 max-w-2xl mx-auto">
              No more laundry stress. We've streamlined the process to save you time and effort.
            </p>
          </div>
          <div className="relative">
            <div className="hidden lg:block absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-green-200 via-green-400 to-green-200 -translate-y-1/2" />
            <div className="grid md:grid-cols-3 gap-8 relative">
              {[
                { step: "01", title: "Schedule Pickup", desc: "Book online or call us. Choose a time that works for you.", icon: Calendar, color: "from-green-400 to-emerald-500" },
                { step: "02", title: "Expert Cleaning", desc: "We wash, dry, and fold with professional care.", icon: WashingMachine, color: "from-blue-400 to-cyan-500" },
                { step: "03", title: "Free Delivery", desc: "Fresh laundry returned to your doorstep.", icon: Truck, color: "from-purple-400 to-pink-500" },
              ].map((step, idx) => {
                const Icon = step.icon;
                return (
                  <div key={idx} className="text-center relative group">
                    <div className="relative z-10">
                      <div className={`w-20 h-20 mx-auto bg-gradient-to-br ${step.color} rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition duration-300`}>
                        <Icon className="w-9 h-9 text-white" />
                      </div>
                      <div className="mt-4 text-sm font-mono font-bold text-green-600">{step.step}</div>
                      <h3 className="text-xl font-bold text-gray-900 mt-2">{step.title}</h3>
                      <p className="text-gray-500 mt-2">{step.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="py-24 bg-gradient-to-b from-gray-50 to-white">
        <div className="container mx-auto px-6 max-w-6xl">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <span className="text-green-600 font-semibold text-sm uppercase tracking-wider">Why Choose Us</span>
              <h2 className="text-4xl font-bold text-gray-900 mt-2">
                We Take Laundry Seriously So You Don't Have To
              </h2>
              <p className="text-gray-600 mt-4 leading-relaxed">
                With years of experience serving Kisii residents and businesses, 
                we've built a reputation for reliability, quality, and exceptional customer service.
              </p>
              <div className="grid sm:grid-cols-2 gap-6 mt-10">
                {features.map((feature) => {
                  const Icon = feature.icon;
                  return (
                    <div key={feature.title} className="flex gap-4">
                      <div className="flex-shrink-0 bg-green-100 rounded-xl w-12 h-12 flex items-center justify-center">
                        <Icon className="w-6 h-6 text-green-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{feature.title}</h3>
                        <p className="text-sm text-gray-500 mt-1">{feature.description}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-10 p-5 bg-green-50 rounded-xl border border-green-100">
                <div className="flex items-center gap-3">
                  <Phone className="w-10 h-10 text-green-600" />
                  <div>
                    <p className="text-sm text-green-700">Call us anytime</p>
                    <p className="text-xl font-bold text-green-800">0742 000 000</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="rounded-2xl overflow-hidden shadow-xl">
                <img 
                  src="https://images.unsplash.com/photo-1601924994987-69e26d50dc26?w=600&h=500&fit=crop" 
                  alt="Professional laundry service"
                  className="w-full h-auto object-cover"
                />
              </div>
              <div className="absolute -bottom-5 -left-5 bg-white rounded-xl shadow-lg p-4 flex items-center gap-3">
                <div className="bg-yellow-400 rounded-full p-2">
                  <Star className="w-5 h-5 text-white fill-white" />
                </div>
                <div>
                  <p className="font-bold">Rated 4.9/5</p>
                  <p className="text-xs text-gray-500">by 500+ customers</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section id="reviews" className="py-24 bg-gray-900 text-white">
        <div className="container mx-auto px-6 max-w-4xl">
          <div className="text-center mb-12">
            <span className="text-green-400 font-semibold text-sm uppercase tracking-wider">Testimonials</span>
            <h2 className="text-4xl font-bold mt-2">What Our Customers Say</h2>
            <p className="text-gray-400 mt-4">Real stories from satisfied clients in Kisii</p>
          </div>
          <div className="relative">
            <div className="overflow-hidden">
              <div 
                className="flex transition-transform duration-500 ease-out"
                style={{ transform: `translateX(-${activeTestimonial * 100}%)` }}
              >
                {testimonials.map((testimonial, idx) => (
                  <div key={idx} className="w-full flex-shrink-0 px-4">
                    <div className="bg-gray-800 rounded-2xl p-8 text-center">
                      <div className="w-20 h-20 mx-auto rounded-full overflow-hidden border-4 border-green-500 mb-4">
                        <img src={testimonial.image} alt={testimonial.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex justify-center gap-1 mb-4">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className={`w-5 h-5 ${i < testimonial.rating ? "text-yellow-400 fill-yellow-400" : "text-gray-600"}`} />
                        ))}
                      </div>
                      <p className="text-gray-300 italic leading-relaxed">"{testimonial.content}"</p>
                      <div className="mt-6">
                        <p className="font-semibold text-white">{testimonial.name}</p>
                        <p className="text-sm text-gray-400">{testimonial.role}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <button 
              onClick={prevTestimonial}
              className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 bg-white/10 hover:bg-white/20 rounded-full p-2 transition"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button 
              onClick={nextTestimonial}
              className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 bg-white/10 hover:bg-white/20 rounded-full p-2 transition"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
            <div className="flex justify-center gap-2 mt-8">
              {testimonials.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveTestimonial(idx)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    activeTestimonial === idx ? "w-8 bg-green-500" : "w-2 bg-gray-600"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA SECTION */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-green-600 to-emerald-700" />
        <div className="absolute top-0 left-0 w-72 h-72 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-green-400/20 rounded-full blur-3xl" />
        <div className="container mx-auto px-6 max-w-4xl text-center relative z-10">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Ready for Fresh, Clean Laundry?
          </h2>
          <p className="text-green-100 text-lg mb-8 max-w-2xl mx-auto">
            Join hundreds of happy customers in Kisii who trust us with their laundry every week.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/order"
              className="inline-flex items-center justify-center gap-2 bg-white text-green-700 px-8 py-4 rounded-xl font-semibold hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5"
            >
              Schedule Pickup
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center justify-center gap-2 border-2 border-white/30 text-white px-8 py-4 rounded-xl font-semibold hover:bg-white/10 transition-all duration-300"
            >
              <MessageCircle className="w-5 h-5" />
              Contact Us
            </Link>
          </div>
          <div className="mt-12 flex items-center justify-center gap-6 text-green-100">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5" />
              <span>No hidden fees</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5" />
              <span>Quality guaranteed</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5" />
              <span>Serving all Kisii</span>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-gray-900 text-gray-400 py-12">
        <div className="container mx-auto px-6 max-w-6xl">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="bg-green-600 rounded-lg p-1.5">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <span className="font-bold text-xl text-white">FreshCare</span>
              </div>
              <p className="text-sm">Professional laundry services in Kisii. Quality care for all your garments.</p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/order" className="hover:text-white transition">Schedule Pickup</Link></li>
                <li><Link href="/pricing" className="hover:text-white transition">Pricing</Link></li>
                <li><Link href="/track" className="hover:text-white transition">Track Order</Link></li>
                <li><Link href="/faq" className="hover:text-white transition">FAQ</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Contact</h4>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2"><Phone className="w-4 h-4" /> 0742 000 000</li>
                <li className="flex items-center gap-2"><MessageCircle className="w-4 h-4" /> hello@freshcare.co.ke</li>
                <li className="flex items-center gap-2"><MapPin className="w-4 h-4" /> Kisii Town, Kenya</li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Hours</h4>
              <ul className="space-y-2 text-sm">
                <li>Mon - Fri: 7am - 7pm</li>
                <li>Saturday: 8am - 5pm</li>
                <li>Sunday: 9am - 3pm</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-10 pt-6 text-center text-sm">
            <p>&copy; {new Date().getFullYear()} FreshCare Laundry. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}