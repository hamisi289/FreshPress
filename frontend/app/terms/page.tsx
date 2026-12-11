import Link from "next/link";
import { ArrowLeft, Shield, FileText, Mail, Phone } from "lucide-react";

export default function TermsPage() {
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
              <FileText className="w-6 h-6 text-green-600" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900">Terms of Service</h1>
          </div>
          <p className="text-sm text-gray-500 mb-8">Last updated: July 6, 2026</p>

          <div className="prose prose-gray max-w-none space-y-8">
            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-3 flex items-center gap-2">
                <Shield className="w-5 h-5 text-green-600" />
                1. Acceptance of Terms
              </h2>
              <p className="text-gray-600 leading-relaxed">
                By accessing or using FreshPress Kisii&apos;s laundry services, you agree to be bound by these
                Terms of Service. If you do not agree to these terms, please do not use our services.
                We reserve the right to modify these terms at any time, and your continued use of the
                service constitutes acceptance of any changes.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-3">2. Services Provided</h2>
              <p className="text-gray-600 leading-relaxed mb-3">
                FreshPress Kisii provides professional laundry and dry cleaning services including but
                not limited to:
              </p>
              <ul className="list-disc pl-6 text-gray-600 space-y-2">
                <li>Wash &amp; Fold - Professional washing, drying, and folding</li>
                <li>Ironing Only - Expert pressing for all fabric types</li>
                <li>Dry Cleaning - Specialized chemical cleaning for delicate items</li>
                <li>Stain Removal - Expert treatment for tough stains</li>
                <li>Free pickup and delivery within Kisii Town and surrounding areas</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-3">3. Pricing and Payment</h2>
              <p className="text-gray-600 leading-relaxed">
                All prices are listed on our Pricing page and are subject to change without notice.
                Payment is due upon delivery unless otherwise arranged. We accept M-Pesa, cash on
                delivery, and bank transfers. Bulk discounts and membership plans are available for
                qualifying customers.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-3">4. Pickup and Delivery</h2>
              <p className="text-gray-600 leading-relaxed">
                Free pickup and delivery is provided for orders over KES 500. Standard delivery
                windows are scheduled at the time of order placement. Customers are responsible for
                providing accurate pickup and delivery addresses and ensuring someone is available to
                hand over or receive laundry at the scheduled time.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-3">5. Customer Responsibilities</h2>
              <p className="text-gray-600 leading-relaxed mb-3">
                Customers agree to:
              </p>
              <ul className="list-disc pl-6 text-gray-600 space-y-2">
                <li>Provide accurate contact and address information</li>
                <li>Remove items from pockets before pickup</li>
                <li>Inform us of any special care instructions or delicate items</li>
                <li>Inspect laundry upon delivery and report issues within 48 hours</li>
                <li>Make payment upon delivery unless pre-arranged</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-3">6. Liability and Damages</h2>
              <p className="text-gray-600 leading-relaxed">
                FreshPress Kisii takes full responsibility for your laundry while in our care. In the
                unlikely event of damage, loss, or unsatisfactory cleaning, please notify us within
                48 hours of delivery. We offer compensation, re-cleaning, or replacement depending on
                the situation. We are not liable for pre-existing damage, color fading due to normal
                wear, or items left in pockets.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-3">7. Cancellations and Refunds</h2>
              <p className="text-gray-600 leading-relaxed">
                Orders may be cancelled before pickup without penalty. Once pickup has occurred,
                cancellation may incur a partial charge. Refunds for unsatisfactory service are
                handled on a case-by-case basis and issued within 7 business days of approval.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-3">8. Contact Information</h2>
              <p className="text-gray-600 leading-relaxed">
                For questions about these Terms of Service, please contact us:
              </p>
              <div className="mt-4 space-y-2 text-gray-600">
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-green-600" />
                  <span>info@freshpresskisii.com</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-green-600" />
                  <span>0742 000 000</span>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
