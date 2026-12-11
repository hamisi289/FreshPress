import Link from "next/link";
import { ArrowLeft, Shield, Lock, Eye, Database, UserCheck } from "lucide-react";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-4xl mx-auto px-6 py-16">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-green-600 transition mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>

        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8 md:p-12">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <Shield className="w-6 h-6 text-green-600" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900">Privacy Policy</h1>
          </div>
          <p className="text-sm text-gray-500 mb-8">Last updated: July 6, 2026</p>

          <div className="prose prose-gray max-w-none space-y-8">
            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-3 flex items-center gap-2">
                <Eye className="w-5 h-5 text-green-600" />
                1. Information We Collect
              </h2>
              <p className="text-gray-600 leading-relaxed mb-3">
                We collect information you provide directly to us when using FreshPress Kisii services:
              </p>
              <ul className="list-disc pl-6 text-gray-600 space-y-2">
                <li>
                  <strong>Personal Information:</strong> Name, email address, phone number, and delivery
                  address
                </li>
                <li>
                  <strong>Order Information:</strong> Services requested, pickup/delivery schedules,
                  payment details, and order history
                </li>
                <li>
                  <strong>Communications:</strong> Messages sent through our contact forms, customer
                  support inquiries, and feedback
                </li>
                <li>
                  <strong>Usage Data:</strong> How you interact with our website and services
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-3 flex items-center gap-2">
                <Database className="w-5 h-5 text-green-600" />
                2. How We Use Your Information
              </h2>
              <p className="text-gray-600 leading-relaxed mb-3">
                We use the information we collect to:
              </p>
              <ul className="list-disc pl-6 text-gray-600 space-y-2">
                <li>Process and fulfill your laundry orders</li>
                <li>Schedule pickups and deliveries</li>
                <li>Send order confirmations, status updates, and delivery notifications</li>
                <li>Respond to your inquiries and provide customer support</li>
                <li>Improve our services and develop new offerings</li>
                <li>Send promotional offers (only with your consent)</li>
                <li>Comply with legal obligations</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-3 flex items-center gap-2">
                <Lock className="w-5 h-5 text-green-600" />
                3. Data Security
              </h2>
              <p className="text-gray-600 leading-relaxed">
                We implement industry-standard security measures to protect your personal information.
                This includes encryption of sensitive data, secure servers, and restricted access to
                personal information. However, no method of transmission over the internet is 100%
                secure, and we cannot guarantee absolute security.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-3">4. Data Sharing and Disclosure</h2>
              <p className="text-gray-600 leading-relaxed">
                We do not sell, trade, or rent your personal information to third parties. We may
                share your information with trusted service providers who assist us in operating our
                business (delivery partners, payment processors), but only to the extent necessary to
                provide our services. We may also disclose information when required by law or to
                protect our rights and safety.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-3">5. Cookies and Tracking</h2>
              <p className="text-gray-600 leading-relaxed">
                Our website may use cookies and similar tracking technologies to enhance your browsing
                experience, analyze site traffic, and personalize content. You can choose to disable
                cookies through your browser settings, though some features of our site may not
                function properly.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-3">6. Your Rights</h2>
              <p className="text-gray-600 leading-relaxed mb-3">
                You have the right to:
              </p>
              <ul className="list-disc pl-6 text-gray-600 space-y-2">
                <li>Access and review your personal information</li>
                <li>Request corrections to inaccurate data</li>
                <li>Request deletion of your account and data</li>
                <li>Opt out of promotional communications at any time</li>
                <li>Withdraw consent for data processing where applicable</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-3 flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-green-600" />
                7. Children&apos;s Privacy
              </h2>
              <p className="text-gray-600 leading-relaxed">
                Our services are not intended for children under 13. We do not knowingly collect
                personal information from children under 13. If we become aware of such collection,
                we will delete the information immediately.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-3">8. Changes to This Policy</h2>
              <p className="text-gray-600 leading-relaxed">
                We may update this Privacy Policy from time to time. We will notify you of any
                material changes by posting the new policy on this page with an updated effective
                date. Your continued use of our services after any changes constitutes acceptance of
                the updated policy.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-3">9. Contact Us</h2>
              <p className="text-gray-600 leading-relaxed">
                If you have any questions about this Privacy Policy, please contact us at{" "}
                <a href="mailto:info@freshpresskisii.com" className="text-green-600 hover:underline">
                  info@freshpresskisii.com
                </a>{" "}
                or call 0742 000 000.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
