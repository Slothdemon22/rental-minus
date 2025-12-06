'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';

interface Property {
  id: string;
  title: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  price: number;
  bedrooms: number;
  bathrooms: number;
  squareFeet?: number;
  propertyType: string;
  status: 'available' | 'rented' | 'pending' | 'inactive';
  images: string[];
  description: string;
  manager: {
    name: string;
    email: string;
    phone: string;
  } | null;
  agency: string | null;
  createdAt: string;
  petFriendly?: boolean;
}

export default function PropertiesPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'AVAILABLE' | 'RENTED' | 'PENDING'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [propertyTypeFilter, setPropertyTypeFilter] = useState<string>('all');

  // Fetch properties from API
  useEffect(() => {
    const fetchProperties = async () => {
      try {
        setLoading(true);
        const params = new URLSearchParams();
        if (filter !== 'all') {
          params.append('status', filter);
        }
        if (propertyTypeFilter !== 'all') {
          params.append('propertyType', propertyTypeFilter);
        }
        if (searchQuery) {
          params.append('search', searchQuery);
        }

        const response = await fetch(`/api/properties?${params.toString()}`);
        const data = await response.json();

        if (response.ok) {
          setProperties(data.properties || []);
        } else {
          console.error('Error fetching properties:', data.error);
        }
      } catch (error) {
        console.error('Error fetching properties:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProperties();
  }, [filter, propertyTypeFilter, searchQuery]);

  const filteredProperties = properties.filter((property) => {
    const matchesStatus = filter === 'all' || property.status.toUpperCase() === filter;
    const matchesType = propertyTypeFilter === 'all' || property.propertyType.toLowerCase() === propertyTypeFilter.toLowerCase();
    const matchesSearch = searchQuery === '' || 
      property.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      property.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
      property.city.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesStatus && matchesType && matchesSearch;
  });

  const getStatusBadge = (status: string) => {
    const statusLower = status.toLowerCase();
    const styles: { [key: string]: string } = {
      available: 'bg-green-100 text-green-800 border-green-200',
      rented: 'bg-blue-100 text-blue-800 border-blue-200',
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      inactive: 'bg-gray-100 text-gray-800 border-gray-200',
      inspection_pending: 'bg-orange-100 text-orange-800 border-orange-200',
      maintenance: 'bg-purple-100 text-purple-800 border-purple-200',
      reserved: 'bg-pink-100 text-pink-800 border-pink-200',
    };
    const labels: { [key: string]: string } = {
      available: '✓ Available',
      rented: '🔒 Rented',
      pending: '⏳ Pending',
      inactive: 'Inactive',
      inspection_pending: '🔍 Inspection',
      maintenance: '🔧 Maintenance',
      reserved: '📌 Reserved',
    };
    return (
      <span
        className={`px-2 py-1 rounded-full text-xs font-medium border ${
          styles[statusLower] || styles.inactive
        }`}
      >
        {labels[statusLower] || status}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-semibold text-[#1a1a1a] mb-2">
            Browse Properties
          </h1>
          <p className="text-[#64748b]">
            Find your perfect rental property from our curated selection
          </p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg border border-[#e2e8f0] p-4 sm:p-6 mb-6 shadow-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Search */}
            <div>
              <input
                type="text"
                placeholder="Search properties..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2 border border-[#e2e8f0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:border-transparent text-sm"
              />
            </div>

            {/* Status Filter */}
            <div>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value as any)}
                className="w-full px-4 py-2 border border-[#e2e8f0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:border-transparent text-sm"
              >
                <option value="all">All Status</option>
                <option value="AVAILABLE">Available for Rent</option>
                <option value="RENTED">Currently Rented</option>
                <option value="PENDING">Pending</option>
                <option value="INSPECTION_PENDING">Inspection Pending</option>
                <option value="MAINTENANCE">Under Maintenance</option>
              </select>
            </div>

            {/* Type Filter */}
            <div>
              <select
                value={propertyTypeFilter}
                onChange={(e) => setPropertyTypeFilter(e.target.value)}
                className="w-full px-4 py-2 border border-[#e2e8f0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:border-transparent text-sm"
              >
                <option value="all">All Types</option>
                <option value="apartment">Apartment</option>
                <option value="house">House</option>
                <option value="condo">Condo</option>
                <option value="studio">Studio</option>
                <option value="townhouse">Townhouse</option>
              </select>
            </div>
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-4 text-sm text-[#64748b]">
          {loading ? (
            'Loading properties...'
          ) : (
            `Showing ${filteredProperties.length} of ${properties.length} properties`
          )}
        </div>

        {/* Property Cards Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-lg border border-[#e2e8f0] overflow-hidden animate-pulse">
                <div className="h-48 bg-gray-200" />
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-gray-200 rounded w-3/4" />
                  <div className="h-3 bg-gray-200 rounded w-1/2" />
                  <div className="h-3 bg-gray-200 rounded w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {filteredProperties.map((property) => (
              <Link
                key={property.id}
                href={`/properties/${property.id}`}
                className="bg-white rounded-lg border border-[#e2e8f0] overflow-hidden hover:shadow-xl transition-all duration-300 hover:border-[#2563eb] hover:-translate-y-1 group"
              >
                {/* Image */}
                <div className="relative h-48 sm:h-56 w-full bg-gray-100 overflow-hidden group-hover:scale-105 transition-transform duration-300">
                  {property.images && property.images.length > 0 ? (
                    <Image
                      src={property.images[0]}
                      alt={property.title}
                      width={400}
                      height={300}
                      className="w-full h-full object-cover"
                      unoptimized
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                  )}
                  <div className="absolute top-3 right-3">
                    {getStatusBadge(property.status)}
                  </div>
                </div>

                {/* Content */}
                <div className="p-4">
                  <h3 className="text-lg font-semibold text-[#1a1a1a] mb-1 line-clamp-1">
                    {property.title}
                  </h3>
                  <p className="text-sm text-[#64748b] mb-3 line-clamp-1">
                    {property.address}, {property.city}, {property.state}
                  </p>

                  {/* Property Details */}
                  <div className="flex items-center gap-4 mb-3 text-sm text-[#64748b]">
                    <div className="flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                      </svg>
                      <span>{property.bedrooms} bed</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
                      </svg>
                      <span>{property.bathrooms} bath</span>
                    </div>
                    {property.squareFeet && (
                      <div className="flex items-center gap-1">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 4v4m0-4h-4m4 0l-5 5" />
                        </svg>
                        <span>{property.squareFeet.toLocaleString()} sqft</span>
                      </div>
                    )}
                  </div>

                  {/* Property Type */}
                  <div className="mb-3">
                    <span className="px-2 py-0.5 bg-[#eff6ff] text-[#2563eb] rounded text-xs capitalize">
                      {property.propertyType}
                    </span>
                    {property.petFriendly && (
                      <span className="ml-2 px-2 py-0.5 bg-green-100 text-green-700 rounded text-xs">
                        Pet Friendly
                      </span>
                    )}
                  </div>

                  {/* Price */}
                  <div className="flex items-center justify-between pt-3 border-t border-[#e2e8f0]">
                    <div>
                      <span className="text-2xl font-semibold text-[#2563eb]">${property.price.toLocaleString()}</span>
                      <span className="text-sm text-[#64748b]">/mo</span>
                    </div>
                    <span className="text-sm text-[#2563eb] font-medium">
                      View Details →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Empty State */}
        {filteredProperties.length === 0 && (
          <div className="bg-white rounded-lg border border-[#e2e8f0] p-12 text-center">
            <p className="text-[#64748b]">No properties found matching your criteria.</p>
          </div>
        )}
      </main>
    </div>
  );
}

