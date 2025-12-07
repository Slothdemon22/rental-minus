'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useParams } from 'next/navigation';

interface Inspection {
  id: string;
  inspectorName: string;
  inspectorEmail: string;
  inspectorPhone: string;
  inspectionDate: string;
  inspectionTime: string;
  propertyManager: string;
  agency: string;
  agencyEmail: string;
  status: 'completed' | 'scheduled' | 'pending';
  report: string;
  images: string[];
  findings: {
    category: string;
    status: 'pass' | 'fail' | 'needs-attention';
    notes: string;
  }[];
}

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
  agency: {
    name: string;
    email: string;
  } | null;
  createdAt: string;
  yearBuilt?: number;
  parking?: string;
  petFriendly: boolean;
  inspections: Inspection[];
}

export default function PropertyDetailPage() {
  const params = useParams();
  const propertyId = params.id as string;
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedInspection, setSelectedInspection] = useState<string | null>(null);
  const [applyingForRent, setApplyingForRent] = useState(false);
  const [rentError, setRentError] = useState<string | null>(null);
  const [rentSuccess, setRentSuccess] = useState(false);

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        setLoading(true);
        console.log('Fetching property with ID:', propertyId);
        const response = await fetch(`/api/properties/${propertyId}`);
        const data = await response.json();

        console.log('Property API response:', { ok: response.ok, hasProperty: !!data.property });

        if (response.ok && data.property) {
          console.log('✅ Property fetched successfully:', data.property.title);
          setProperty(data.property);
          if (data.property.inspections && data.property.inspections.length > 0) {
            setSelectedInspection(data.property.inspections[0].id);
          }
        } else {
          console.error('❌ Error fetching property:', data.error || 'Unknown error');
          setProperty(null);
        }
      } catch (error) {
        console.error('❌ Error fetching property:', error);
        setProperty(null);
      } finally {
        setLoading(false);
      }
    };

    if (propertyId) {
      fetchProperty();
    }
  }, [propertyId]);

  const handleApplyForRent = async () => {
    // Get user from localStorage (assuming auth stores user there)
    const userStr = localStorage.getItem('user');
    if (!userStr) {
      setRentError('Please log in to apply for this property');
      return;
    }

    try {
      const user = JSON.parse(userStr);
      setApplyingForRent(true);
      setRentError(null);

      const response = await fetch(`/api/properties/${propertyId}/rent`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId: user.id }),
      });

      const data = await response.json();

      if (response.ok) {
        setRentSuccess(true);
        // Update the property status locally
        setProperty(prev => prev ? { ...prev, status: 'rented' } : null);
      } else {
        setRentError(data.error || 'Failed to apply for property');
      }
    } catch (error) {
      console.error('Error applying for rent:', error);
      setRentError('An error occurred. Please try again.');
    } finally {
      setApplyingForRent(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2563eb] mx-auto mb-4"></div>
          <p className="text-[#64748b]">Loading property...</p>
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-semibold text-[#1a1a1a] mb-2">Property Not Found</h1>
          <Link href="/properties" className="text-[#2563eb] hover:text-[#1e40af]">
            ← Back to Properties
          </Link>
        </div>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    const styles = {
      available: 'bg-green-100 text-green-800 border-green-200',
      rented: 'bg-blue-100 text-blue-800 border-blue-200',
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    };
    return (
      <span
        className={`px-3 py-1 rounded-full text-sm font-medium border ${
          styles[status as keyof typeof styles]
        }`}
      >
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-4">
          <Link
            href="/properties"
            className="text-[#2563eb] hover:text-[#1e40af] text-sm font-medium inline-flex items-center gap-1"
          >
            ← Back to Properties
          </Link>
        </div>
        {/* Property Header */}
        <div className="mb-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-3xl font-semibold text-[#1a1a1a] mb-2">
                {property.title}
              </h1>
              <p className="text-lg text-[#64748b]">
                {property.address}, {property.city}, {property.state} {property.zipCode}
              </p>
            </div>
            {getStatusBadge(property.status)}
          </div>
        </div>

            {/* Image Gallery */}
        <div className="mb-8">
          {property.images && property.images.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2 relative h-96 rounded-lg overflow-hidden border border-[#e2e8f0] bg-gray-100">
                <Image
                  src={property.images[0]}
                  alt={property.title}
                  fill
                  className="object-cover"
                  priority
                  unoptimized
                />
              </div>
              <div className="grid grid-cols-1 gap-4">
                {property.images.slice(1, 3).map((img, idx) => (
                  <div key={idx} className="relative h-44 rounded-lg overflow-hidden border border-[#e2e8f0] bg-gray-100">
                    <Image
                      src={img}
                      alt={`${property.title} ${idx + 2}`}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="relative h-96 rounded-lg overflow-hidden border border-[#e2e8f0] bg-gray-100 flex items-center justify-center">
              <div className="text-center text-gray-400">
                <svg className="w-24 h-24 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <p>No images available</p>
              </div>
            </div>
          )}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Price & Key Details */}
            <div className="bg-white rounded-lg border border-[#e2e8f0] p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <div className="text-4xl font-semibold text-[#2563eb] mb-1">
                    ${property.price.toLocaleString()}
                  </div>
                  <div className="text-sm text-[#64748b]">per month</div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-[#64748b] mb-1">Property Type</div>
                  <div className="text-lg font-semibold text-[#1a1a1a] capitalize">{property.propertyType}</div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-[#e2e8f0]">
                <div className="text-center">
                  <div className="text-2xl font-semibold text-[#1a1a1a] mb-1">{property.bedrooms}</div>
                  <div className="text-sm text-[#64748b]">Bedrooms</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-semibold text-[#1a1a1a] mb-1">{property.bathrooms}</div>
                  <div className="text-sm text-[#64748b]">Bathrooms</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-semibold text-[#1a1a1a] mb-1">
                    {property.squareFeet ? property.squareFeet.toLocaleString() : 'N/A'}
                  </div>
                  <div className="text-sm text-[#64748b]">Square Feet</div>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="bg-white rounded-lg border border-[#e2e8f0] p-6">
              <h2 className="text-xl font-semibold text-[#1a1a1a] mb-4">Description</h2>
              <p className="text-[#64748b] leading-relaxed whitespace-pre-line">
                {property.description}
              </p>
            </div>

            {/* Amenities - Show basic amenities based on property features */}
            {(property.petFriendly || property.parking) && (
              <div className="bg-white rounded-lg border border-[#e2e8f0] p-6">
                <h2 className="text-xl font-semibold text-[#1a1a1a] mb-4">Features</h2>
                <div className="grid md:grid-cols-2 gap-3">
                  {property.parking && (
                    <div className="flex items-center gap-2">
                      <svg className="w-5 h-5 text-[#2563eb]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span className="text-[#1a1a1a]">Parking: {property.parking}</span>
                    </div>
                  )}
                  {property.petFriendly && (
                    <div className="flex items-center gap-2">
                      <svg className="w-5 h-5 text-[#2563eb]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span className="text-[#1a1a1a]">Pet Friendly</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Property Details */}
            <div className="bg-white rounded-lg border border-[#e2e8f0] p-6">
              <h2 className="text-xl font-semibold text-[#1a1a1a] mb-4">Property Details</h2>
              <div className="grid md:grid-cols-2 gap-4">
                {property.yearBuilt && (
                  <div>
                    <div className="text-sm text-[#64748b] mb-1">Year Built</div>
                    <div className="text-[#1a1a1a] font-medium">{property.yearBuilt}</div>
                  </div>
                )}
                {property.parking && (
                  <div>
                    <div className="text-sm text-[#64748b] mb-1">Parking</div>
                    <div className="text-[#1a1a1a] font-medium">{property.parking}</div>
                  </div>
                )}
                <div>
                  <div className="text-sm text-[#64748b] mb-1">Pet Friendly</div>
                  <div className="text-[#1a1a1a] font-medium">{property.petFriendly ? 'Yes' : 'No'}</div>
                </div>
                <div>
                  <div className="text-sm text-[#64748b] mb-1">Listed</div>
                  <div className="text-[#1a1a1a] font-medium">{property.createdAt}</div>
                </div>
              </div>
            </div>

            {/* Inspections */}
            {property.inspections && property.inspections.length > 0 && (
              <div className="bg-white rounded-lg border border-[#e2e8f0] p-6">
                <h2 className="text-xl font-semibold text-[#1a1a1a] mb-4">Property Inspections</h2>
                
                {/* Inspection Dropdown */}
                <div className="mb-4">
                  <label htmlFor="inspection-select" className="block text-sm font-medium text-[#1a1a1a] mb-2">
                    Select Inspection
                  </label>
                  <select
                    id="inspection-select"
                    value={selectedInspection || ''}
                    onChange={(e) => setSelectedInspection(e.target.value)}
                    className="w-full px-4 py-2.5 border border-[#e2e8f0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:border-transparent"
                  >
                    {property.inspections.map((inspection) => (
                      <option key={inspection.id} value={inspection.id}>
                        {inspection.inspectionDate} at {inspection.inspectionTime} - {inspection.inspectorName} ({inspection.status.charAt(0).toUpperCase() + inspection.status.slice(1)})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Inspection Details */}
                {selectedInspection && (() => {
                  const inspection = property.inspections.find((i) => i.id === selectedInspection);
                  if (!inspection) return null;

                  const getFindingStatusBadge = (status: string) => {
                    const styles = {
                      pass: 'bg-green-100 text-green-800 border-green-200',
                      fail: 'bg-red-100 text-red-800 border-red-200',
                      'needs-attention': 'bg-yellow-100 text-yellow-800 border-yellow-200',
                      pending: 'bg-gray-100 text-gray-800 border-gray-200',
                    };
                    return (
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium border ${
                          styles[status as keyof typeof styles]
                        }`}
                      >
                        {status === 'needs-attention' ? 'Needs Attention' : status.charAt(0).toUpperCase() + status.slice(1)}
                      </span>
                    );
                  };

                  return (
                    <div className="space-y-6">
                      {/* Inspection Header Info */}
                      <div className="grid md:grid-cols-2 gap-4 p-4 bg-[#f8fafc] rounded-lg">
                        <div>
                          <div className="text-sm text-[#64748b] mb-1">Inspector</div>
                          <div className="text-[#1a1a1a] font-medium">{inspection.inspectorName}</div>
                          <div className="text-xs text-[#64748b] mt-1">{inspection.inspectorEmail}</div>
                          <div className="text-xs text-[#64748b]">{inspection.inspectorPhone}</div>
                        </div>
                        <div>
                          <div className="text-sm text-[#64748b] mb-1">Inspection Date & Time</div>
                          <div className="text-[#1a1a1a] font-medium">{inspection.inspectionDate}</div>
                          <div className="text-[#1a1a1a] font-medium">{inspection.inspectionTime}</div>
                        </div>
                        <div>
                          <div className="text-sm text-[#64748b] mb-1">Property Manager</div>
                          <div className="text-[#1a1a1a] font-medium">{inspection.propertyManager}</div>
                        </div>
                        <div>
                          <div className="text-sm text-[#64748b] mb-1">Agency</div>
                          <div className="text-[#1a1a1a] font-medium">{inspection.agency}</div>
                          <div className="text-xs text-[#64748b] mt-1">{inspection.agencyEmail}</div>
                        </div>
                      </div>

                      {/* Inspection Status */}
                      <div className="flex items-center gap-3">
                        <span className="text-sm text-[#64748b]">Status:</span>
                        {getStatusBadge(inspection.status)}
                      </div>

                      {/* Inspection Report */}
                      <div>
                        <h3 className="text-lg font-semibold text-[#1a1a1a] mb-3">Inspection Report</h3>
                        <p className="text-[#64748b] leading-relaxed bg-[#f8fafc] p-4 rounded-lg">
                          {inspection.report}
                        </p>
                      </div>

                      {/* Findings */}
                      <div>
                        <h3 className="text-lg font-semibold text-[#1a1a1a] mb-3">Inspection Findings</h3>
                        <div className="space-y-3">
                          {inspection.findings.map((finding, idx) => (
                            <div key={idx} className="p-4 border border-[#e2e8f0] rounded-lg">
                              <div className="flex items-center justify-between mb-2">
                                <span className="font-medium text-[#1a1a1a]">{finding.category}</span>
                                {getFindingStatusBadge(finding.status)}
                              </div>
                              <p className="text-sm text-[#64748b]">{finding.notes}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Inspection Images */}
                      {inspection.images && inspection.images.length > 0 && (
                        <div>
                          <h3 className="text-lg font-semibold text-[#1a1a1a] mb-3">Inspection Images</h3>
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            {inspection.images.map((img, idx) => (
                              <div key={idx} className="relative h-48 rounded-lg overflow-hidden border border-[#e2e8f0] bg-gray-100">
                                <Image
                                  src={img}
                                  alt={`Inspection image ${idx + 1}`}
                                  fill
                                  className="object-cover"
                                  unoptimized
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            {/* Contact Card */}
            <div className="bg-white rounded-lg border border-[#e2e8f0] p-6 mb-6 sticky top-24">
              <h3 className="text-lg font-semibold text-[#1a1a1a] mb-4">Property Manager</h3>
              {property.manager ? (
                <div className="space-y-3 mb-6">
                  <div>
                    <div className="text-sm text-[#64748b] mb-1">Name</div>
                    <div className="text-[#1a1a1a] font-medium">{property.manager.name}</div>
                  </div>
                  <div>
                    <div className="text-sm text-[#64748b] mb-1">Email</div>
                    <a href={`mailto:${property.manager.email}`} className="text-[#2563eb] hover:text-[#1e40af]">
                      {property.manager.email}
                    </a>
                  </div>
                  <div>
                    <div className="text-sm text-[#64748b] mb-1">Phone</div>
                    <a href={`tel:${property.manager.phone}`} className="text-[#2563eb] hover:text-[#1e40af]">
                      {property.manager.phone}
                    </a>
                  </div>
                </div>
              ) : (
                <div className="mb-6 text-sm text-[#64748b]">No property manager assigned</div>
              )}
              {rentSuccess ? (
                <div className="w-full bg-green-100 text-green-800 py-3 px-4 rounded-lg font-medium mb-3 text-center border border-green-200">
                  ✓ Application Submitted Successfully!
                </div>
              ) : (
                <button 
                  onClick={handleApplyForRent}
                  disabled={applyingForRent || property.status !== 'available'}
                  className={`w-full py-3 px-4 rounded-lg transition-colors font-medium mb-3 ${
                    property.status !== 'available'
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : applyingForRent
                      ? 'bg-[#93c5fd] text-white cursor-wait'
                      : 'bg-[#2563eb] text-white hover:bg-[#1e40af]'
                  }`}
                >
                  {applyingForRent 
                    ? 'Applying...' 
                    : property.status !== 'available'
                    ? 'Property Not Available'
                    : 'Apply for Property'
                  }
                </button>
              )}
              {rentError && (
                <div className="w-full bg-red-100 text-red-800 py-2 px-4 rounded-lg text-sm mb-3 border border-red-200">
                  {rentError}
                </div>
              )}
              <button className="w-full border border-[#e2e8f0] text-[#1a1a1a] py-3 px-4 rounded-lg hover:bg-[#f8fafc] transition-colors font-medium">
                Contact Manager
              </button>
            </div>

            {/* Quick Info */}
            <div className="bg-white rounded-lg border border-[#e2e8f0] p-6">
              <h3 className="text-lg font-semibold text-[#1a1a1a] mb-4">Quick Facts</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#64748b]">Status</span>
                  {getStatusBadge(property.status)}
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748b]">Property ID</span>
                  <span className="text-[#1a1a1a] font-medium">#{property.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748b]">Type</span>
                  <span className="text-[#1a1a1a] font-medium">{property.propertyType}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

