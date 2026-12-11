"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Package,
  Search,
  CheckCircle,
  Clock,
  Truck,
  WashingMachine,
  Shield,
  AlertCircle,
  ArrowRight,
  MapPin,
  Phone,
} from "lucide-react";

interface OrderStatus {
  status: string;
  date: string;
  time: string;
  completed: boolean;
  current: boolean;
}

export default function TrackPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [trackedOrder, setTrackedOrder] = useState<any>(null);
  const [error, setError] = useState("");

  const statusSteps: OrderStatus[] = [
    { status: "Order Placed", date: "Mon, 06 Jul", time: "10:30 AM", completed: true, current: false },
    { status: "Picked Up", date: "Mon, 06 Jul", time: "02:00 PM", completed: true, current: false },
    { status: "Washing", date: "Mon, 06 Jul", time: "04:00 PM", completed: false, current: true },
    { status: "Ready for Delivery", date: "Tue, 07 Jul", time: "Pending", completed: false, current: false },
    { status: "Delivered", date: "Pending", time: "Pending", completed: false, current: false },
  ];

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderNumber.trim()) {
      setError("Please enter your order number");
      return;
    }
    setError("");
    setTrackedOrder({
      order_number: orderNumber.toUpperCase(),
      customer_name: "John Doe",
      service: "Wash & Fold",
      total_amount: 350,
      status: "washing",
      created_at: new Date().toISOString(),
      pickup_date: "2026-07-07",
      delivery_date: "2026-07-08",
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-4xl mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Package className="w-8 h-8 text-green-600" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-3">Track Your Order</h1>
          <p className="text-gray-600 max-w-xl mx-auto">
            Enter your order number to check the current status of your laundry
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8 mb-8">
          <form onSubmit={handleTrack} className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                placeholder="Enter order number (e.g., FP-2024-001)"
                className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
              />
            </div>
            <button
              type="submit"
              className="px-8 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl font-semibold hover:shadow-lg transition flex items-center justify-center gap-2"
            >
              Track Order
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
          {error && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-sm text-red-600">
              <AlertCircle className="w-4 h-4" />
              {error}
            </div>
          )}
        </div>

        {trackedOrder && (
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-green-600 to-emerald-600 px-8 py-6 text-white">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-green-100 text-sm">Order Number</p>
                  <p className="text-2xl font-bold tracking-wide">{trackedOrder.order_number}</p>
                </div>
                <div className="text-left sm:text-right">
                  <p className="text-green-100 text-sm">Status</p>
                  <p className="text-lg font-semibold capitalize flex items-center gap-2 sm:justify-end">
                    <Clock className="w-5 h-5" />
                    {trackedOrder.status.replace("_", " ")}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-8">
              <div className="grid md:grid-cols-3 gap-6 mb-8">
                <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
                  <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                    <Package className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Service</p>
                    <p className="font-semibold text-gray-900">{trackedOrder.service}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
                  <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                    <MapPin className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Total Amount</p>
                    <p className="font-semibold text-gray-900">KES {trackedOrder.total_amount}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
                  <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                    <Phone className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Customer</p>
                    <p className="font-semibold text-gray-900">{trackedOrder.customer_name}</p>
                  </div>
                </div>
              </div>

              <div className="relative">
                <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200"></div>
                <div className="space-y-6">
                  {statusSteps.map((step, idx) => (
                    <div key={idx} className="flex gap-4">
                      <div
                        className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                          step.current
                            ? "bg-green-600 text-white shadow-md"
                            : step.completed
                            ? "bg-green-100 text-green-600"
                            : "bg-gray-100 text-gray-400"
                        }`}
                      >
                        {step.completed || step.current ? (
                          <CheckCircle className="w-4 h-4" />
                        ) : (
                          <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
                        )}
                      </div>
                      <div className="flex-1 pb-6">
                        <div className="flex items-center justify-between">
                          <h3
                            className={`font-semibold ${
                              step.current ? "text-green-600" : "text-gray-900"
                            }`}
                          >
                            {step.status}
                          </h3>
                          {step.completed && (
                            <span className="text-xs text-green-600 font-medium bg-green-50 px-2 py-1 rounded-full">
                              Done
                            </span>
                          )}
                          {step.current && (
                            <span className="text-xs text-white font-medium bg-green-600 px-2 py-1 rounded-full animate-pulse">
                              In Progress
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-500 mt-1">
                          {step.date} at {step.time}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="text-center mt-12">
          <p className="text-gray-600 mb-4">Need help with your order?</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/order"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl font-semibold hover:shadow-lg transition"
            >
              <Package className="w-4 h-4" />
              Place New Order
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 border-2 border-gray-200 text-gray-700 rounded-xl font-semibold hover:border-green-600 hover:text-green-600 transition"
            >
              <Phone className="w-4 h-4" />
              Contact Support
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
