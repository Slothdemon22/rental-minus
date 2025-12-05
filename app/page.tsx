'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';

export default function Home() {
  const [searchTab, setSearchTab] = useState<'sell' | 'buy'>('sell');

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#e0f2fe] to-[#f0f9ff] min-h-[600px] flex items-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-[#1a1a1a] mb-6 sm:mb-8 leading-tight">
                Find Your Best
                <span className="block text-[#2563eb]">Real Estate</span>
              </h1>

              {/* Search Card */}
              <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
                {/* Tabs */}
                <div className="flex gap-6 mb-6 border-b border-[#e2e8f0]">
                  <button
                    onClick={() => setSearchTab('sell')}
                    className={`pb-3 font-medium transition-colors ${
                      searchTab === 'sell'
                        ? 'text-[#2563eb] border-b-2 border-[#2563eb]'
                        : 'text-[#64748b] hover:text-[#1a1a1a]'
                    }`}
                  >
                    Sell
                  </button>
                  <button
                    onClick={() => setSearchTab('buy')}
                    className={`pb-3 font-medium transition-colors ${
                      searchTab === 'buy'
                        ? 'text-[#2563eb] border-b-2 border-[#2563eb]'
                        : 'text-[#64748b] hover:text-[#1a1a1a]'
                    }`}
                  >
                    Buy
                  </button>
                </div>

                {/* Search Input */}
                <div className="mb-4">
                  <div className="relative">
                    <svg
                      className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[#64748b]"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    </svg>
                    <input
                      type="text"
                      placeholder="Search Location"
                      className="w-full pl-12 pr-4 py-3 border border-[#e2e8f0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:border-transparent text-[#1a1a1a]"
                    />
                  </div>
                </div>

                {/* Buttons */}
                <div className="flex gap-3">
                  <button className="flex-1 bg-[#2563eb] text-white px-6 py-3 rounded-lg hover:bg-[#1e40af] transition-colors font-medium">
                    Search
                  </button>
                  <button className="px-6 py-3 border border-[#e2e8f0] text-[#2563eb] rounded-lg hover:bg-[#f8fafc] transition-colors font-medium">
                    Advance Search
                  </button>
                </div>
              </div>

              {/* Rating */}
              <div className="flex items-center gap-2">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <svg
                      key={i}
                      className="w-5 h-5 text-yellow-400"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <span className="text-[#1a1a1a] font-medium">4.9/5</span>
                <span className="text-[#64748b]">- from 658 reviews</span>
              </div>
            </div>

            {/* Right Image - Hero Building */}
            <div className="relative h-[500px] lg:h-[600px] flex items-center justify-end">
              <div className="relative w-full h-full">
                <Image
                  src="/hero1.png"
                  alt="Modern real estate buildings"
                  fill
                  className="object-contain object-right"
                  priority
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Modern Apartment Section (l4) */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="bg-gradient-to-b from-[#e0f2fe] to-white py-12 rounded-t-2xl mb-8">
            <div className="text-center">
              <h2 className="text-4xl lg:text-5xl font-semibold text-[#0f172a] mb-4">
                Modern Apartment
              </h2>
            </div>
          </div>

          {/* Image */}
          <div className="mb-8 flex justify-center">
            <div className="relative w-full max-w-6xl rounded-lg overflow-hidden border border-[#e2e8f0] shadow-sm bg-white">
              <Image
                src="/l4.png"
                alt="Modern apartment interior"
                width={1200}
                height={800}
                className="w-full h-auto object-contain"
              />
            </div>
          </div>

          {/* Description */}
          <div className="max-w-4xl mx-auto">
            <p className="text-lg text-[#0f172a] leading-relaxed text-center">
              Experience contemporary living in our beautifully designed modern apartments. Featuring spacious layouts, premium finishes, and thoughtfully curated interiors that blend style with functionality. Each apartment is designed to provide comfort, elegance, and a perfect living environment for today's lifestyle.
            </p>
          </div>
        </div>
      </section>

      {/* Property Showcase - Left/Right Layout */}
      <section className="py-20 bg-[#f8fafc]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Property 1 - Image Left */}
          <div className="grid lg:grid-cols-2 gap-12 items-center mb-20">
            <div className="relative h-[400px] lg:h-[500px] rounded-lg overflow-hidden border border-[#e2e8f0] shadow-sm">
              <Image
                src="/l1.png"
                alt="Luxury apartment"
                fill
                className="object-cover"
              />
            </div>
            <div>
              <h3 className="text-3xl font-semibold text-[#1a1a1a] mb-4">Luxury Apartment</h3>
              <p className="text-lg text-[#64748b] mb-6">
                Experience modern living in our premium downtown apartments. Featuring state-of-the-art amenities, spacious layouts, and stunning city views.
              </p>
              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-[#2563eb]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="text-[#1a1a1a]">2-3 Bedrooms</span>
                </div>
                <div className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-[#2563eb]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="text-[#1a1a1a]">Modern Kitchen</span>
                </div>
                <div className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-[#2563eb]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="text-[#1a1a1a]">Parking Available</span>
                </div>
              </div>
              <div className="text-3xl font-semibold text-[#2563eb] mb-4">$2,500/mo</div>
              <Link
                href="/signup"
                className="inline-block bg-[#2563eb] text-white px-6 py-3 rounded-lg hover:bg-[#1e40af] transition-colors font-medium"
              >
                View Details
              </Link>
            </div>
          </div>

          {/* Property 2 - Image Right */}
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="lg:order-2 relative h-[400px] lg:h-[500px] rounded-lg overflow-hidden border border-[#e2e8f0] shadow-sm">
              <Image
                src="/l2.png"
                alt="Modern villa"
                fill
                className="object-cover"
              />
            </div>
            <div className="lg:order-1">
              <h3 className="text-3xl font-semibold text-[#1a1a1a] mb-4">Modern Villa</h3>
              <p className="text-lg text-[#64748b] mb-6">
                Discover elegance and comfort in our suburban villas. Perfect for families seeking spacious living with premium finishes and private outdoor spaces.
              </p>
              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-[#2563eb]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="text-[#1a1a1a]">4+ Bedrooms</span>
                </div>
                <div className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-[#2563eb]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="text-[#1a1a1a]">Private Garden</span>
                </div>
                <div className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-[#2563eb]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="text-[#1a1a1a]">Garage Included</span>
                </div>
              </div>
              <div className="text-3xl font-semibold text-[#2563eb] mb-4">$3,200/mo</div>
              <Link
                href="/signup"
                className="inline-block bg-[#2563eb] text-white px-6 py-3 rounded-lg hover:bg-[#1e40af] transition-colors font-medium"
              >
                View Details
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Dashboard Section (l3) - Agency Management */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center mb-12">
            <h2 className="text-4xl font-semibold text-[#1a1a1a] mb-4">
              Manage Your Rental Properties
            </h2>
            <p className="text-xl text-[#64748b] max-w-3xl mx-auto leading-relaxed">
              Agencies can efficiently manage their rental properties with our comprehensive dashboard. Track listings, applications, and performance all in one place.
            </p>
          </div>

          {/* Dashboard Image */}
          <div className="mb-12 flex justify-center">
            <div className="relative w-full max-w-5xl h-auto rounded-lg border border-[#e2e8f0] shadow-lg overflow-hidden bg-white">
              <Image
                src="/l3.png"
                alt="Property management dashboard"
                width={1200}
                height={800}
                className="w-full h-auto object-contain"
              />
            </div>
          </div>

          {/* Features Details */}
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-[#eff6ff] rounded-lg flex items-center justify-center mb-4">
                <svg className="w-8 h-8 text-[#2563eb]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-[#1a1a1a] mb-3">Property Listings</h3>
              <p className="text-[#64748b] leading-relaxed">
                Create and manage multiple property listings with detailed information, photos, and pricing.
              </p>
            </div>

            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-[#eff6ff] rounded-lg flex items-center justify-center mb-4">
                <svg className="w-8 h-8 text-[#2563eb]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-[#1a1a1a] mb-3">Application Tracking</h3>
              <p className="text-[#64748b] leading-relaxed">
                Monitor and manage rental applications from potential tenants in real-time.
              </p>
            </div>

            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-[#eff6ff] rounded-lg flex items-center justify-center mb-4">
                <svg className="w-8 h-8 text-[#2563eb]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-[#1a1a1a] mb-3">Analytics & Insights</h3>
              <p className="text-[#64748b] leading-relaxed">
                Get detailed analytics on property views, applications, and performance metrics.
              </p>
            </div>
          </div>

          {/* CTA */}
          <div className="text-center mt-12">
            <Link
              href="/signup"
              className="inline-block bg-[#2563eb] text-white px-8 py-3 rounded-lg hover:bg-[#1e40af] transition-colors font-medium"
            >
              Register Your Agency
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-[#f8fafc]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-semibold text-[#1a1a1a] mb-4">
              Everything You Need
            </h2>
            <p className="text-xl text-[#64748b] max-w-2xl mx-auto">
              Powerful features to help you find or manage rental properties
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-lg border border-[#e2e8f0] hover:border-[#2563eb] transition-colors">
              <div className="w-14 h-14 bg-[#eff6ff] rounded-lg flex items-center justify-center mb-6">
                <svg className="w-7 h-7 text-[#2563eb]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-[#1a1a1a] mb-3">Advanced Search</h3>
              <p className="text-[#64748b] leading-relaxed">
                Search through thousands of rental properties with advanced filters, location-based search, and detailed property information.
              </p>
            </div>

            <div className="bg-white p-8 rounded-lg border border-[#e2e8f0] hover:border-[#2563eb] transition-colors">
              <div className="w-14 h-14 bg-[#eff6ff] rounded-lg flex items-center justify-center mb-6">
                <svg className="w-7 h-7 text-[#2563eb]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-[#1a1a1a] mb-3">Secure & Verified</h3>
              <p className="text-[#64748b] leading-relaxed">
                All agencies are verified and all transactions are secure. Your data and privacy are our top priorities.
              </p>
            </div>

            <div className="bg-white p-8 rounded-lg border border-[#e2e8f0] hover:border-[#2563eb] transition-colors">
              <div className="w-14 h-14 bg-[#eff6ff] rounded-lg flex items-center justify-center mb-6">
                <svg className="w-7 h-7 text-[#2563eb]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-[#1a1a1a] mb-3">24/7 Support</h3>
              <p className="text-[#64748b] leading-relaxed">
                Get help whenever you need it. Our support team is available around the clock to assist you.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-semibold text-[#1a1a1a] mb-4">
              How It Works
            </h2>
            <p className="text-xl text-[#64748b] max-w-2xl mx-auto">
              Get started in three simple steps
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-[#2563eb] text-white rounded-full flex items-center justify-center text-2xl font-semibold mx-auto mb-6">
                1
              </div>
              <h3 className="text-xl font-semibold text-[#1a1a1a] mb-3">Sign Up</h3>
              <p className="text-[#64748b]">
                Create your account as a user or agency. It only takes a few minutes to get started.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-[#2563eb] text-white rounded-full flex items-center justify-center text-2xl font-semibold mx-auto mb-6">
                2
              </div>
              <h3 className="text-xl font-semibold text-[#1a1a1a] mb-3">Browse or List</h3>
              <p className="text-[#64748b]">
                Users can browse properties with advanced filters. Agencies can list and manage their properties.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-[#2563eb] text-white rounded-full flex items-center justify-center text-2xl font-semibold mx-auto mb-6">
                3
              </div>
              <h3 className="text-xl font-semibold text-[#1a1a1a] mb-3">Connect & Rent</h3>
              <p className="text-[#64748b]">
                Apply for properties, communicate with owners, and complete your rental process seamlessly.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-[#f8fafc]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-semibold text-[#1a1a1a] mb-6">
            Ready to Get Started?
          </h2>
          <p className="text-xl text-[#64748b] mb-8 max-w-2xl mx-auto">
            Join thousands of users and agencies already using our platform to find and manage rental properties.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/signup"
              className="bg-[#2563eb] text-white px-8 py-4 rounded-lg hover:bg-[#1e40af] transition-colors font-medium"
            >
              Create Free Account
            </Link>
            <Link
              href="/login"
              className="border-2 border-[#e2e8f0] text-[#1a1a1a] px-8 py-4 rounded-lg hover:bg-white transition-colors font-medium"
            >
              Sign in to Account
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
