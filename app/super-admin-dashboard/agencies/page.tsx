'use client';

import { useState } from 'react';

interface Agency {
  id: string;
  name: string;
  email: string;
  phone: string;
  licenseNumber: string;
  description: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  propertiesCount: number;
}

const dummyAgencies: Agency[] = [
  {
    id: '1',
    name: 'Prime Real Estate',
    email: 'contact@primerealestate.com',
    phone: '+1 (555) 123-4567',
    licenseNumber: 'RE-2024-001',
    description: 'Prime Real Estate is a leading property management company with over 15 years of experience. We specialize in luxury apartments and commercial properties. Our team of 25 professionals ensures top-notch service for both property owners and tenants.',
    status: 'pending',
    createdAt: '2024-01-15',
    propertiesCount: 0,
  },
  {
    id: '2',
    name: 'Urban Properties Group',
    email: 'info@urbanproperties.com',
    phone: '+1 (555) 234-5678',
    licenseNumber: 'RE-2024-002',
    description: 'Urban Properties Group focuses on modern urban living spaces. We manage over 200 properties across the metropolitan area, offering affordable and mid-range rental options.',
    status: 'pending',
    createdAt: '2024-01-18',
    propertiesCount: 0,
  },
  {
    id: '3',
    name: 'Coastal Living Realty',
    email: 'hello@coastalliving.com',
    phone: '+1 (555) 345-6789',
    licenseNumber: 'RE-2024-003',
    description: 'Specializing in beachfront and coastal properties, Coastal Living Realty provides premium rental experiences. We offer vacation rentals, long-term leases, and property management services.',
    status: 'approved',
    createdAt: '2024-01-10',
    propertiesCount: 12,
  },
  {
    id: '4',
    name: 'Metro Housing Solutions',
    email: 'contact@metrohousing.com',
    phone: '+1 (555) 456-7890',
    licenseNumber: 'RE-2024-004',
    description: 'Metro Housing Solutions is committed to providing quality housing options for families and professionals. We manage residential properties ranging from studios to 4-bedroom homes.',
    status: 'rejected',
    createdAt: '2024-01-12',
    propertiesCount: 0,
  },
  {
    id: '5',
    name: 'Elite Property Management',
    email: 'info@elitepm.com',
    phone: '+1 (555) 567-8901',
    licenseNumber: 'RE-2024-005',
    description: 'Elite Property Management handles high-end residential and commercial properties. Our portfolio includes luxury condos, penthouses, and premium office spaces.',
    status: 'pending',
    createdAt: '2024-01-20',
    propertiesCount: 0,
  },
];

export default function AgenciesPage() {
  const [agencies, setAgencies] = useState<Agency[]>(dummyAgencies);
  const [selectedAgency, setSelectedAgency] = useState<Agency | null>(null);
  const [showDescription, setShowDescription] = useState(false);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');

  const filteredAgencies = agencies.filter(
    (agency) => filter === 'all' || agency.status === filter
  );

  const handleStatusChange = (id: string, newStatus: 'approved' | 'rejected') => {
    setAgencies(
      agencies.map((agency) =>
        agency.id === id ? { ...agency, status: newStatus } : agency
      )
    );
  };

  const handleViewDescription = (agency: Agency) => {
    setSelectedAgency(agency);
    setShowDescription(true);
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      approved: 'bg-green-100 text-green-800 border-green-200',
      rejected: 'bg-red-100 text-red-800 border-red-200',
    };
    return (
      <span
        className={`px-3 py-1 rounded-full text-xs font-medium border ${
          styles[status as keyof typeof styles]
        }`}
      >
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const pendingCount = agencies.filter((a) => a.status === 'pending').length;
  const approvedCount = agencies.filter((a) => a.status === 'approved').length;
  const rejectedCount = agencies.filter((a) => a.status === 'rejected').length;

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-[#1a1a1a] mb-2">
          Agencies Management
        </h1>
        <p className="text-[#64748b] text-sm">
          Review and manage agency registrations
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg border border-[#e2e8f0]">
          <div className="text-sm text-[#64748b] mb-1">Total Agencies</div>
          <div className="text-2xl font-semibold text-[#1a1a1a]">{agencies.length}</div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-[#e2e8f0]">
          <div className="text-sm text-[#64748b] mb-1">Pending</div>
          <div className="text-2xl font-semibold text-yellow-600">{pendingCount}</div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-[#e2e8f0]">
          <div className="text-sm text-[#64748b] mb-1">Approved</div>
          <div className="text-2xl font-semibold text-green-600">{approvedCount}</div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-[#e2e8f0]">
          <div className="text-sm text-[#64748b] mb-1">Rejected</div>
          <div className="text-2xl font-semibold text-red-600">{rejectedCount}</div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg border border-[#e2e8f0] mb-6">
        <div className="flex gap-2">
          {(['all', 'pending', 'approved', 'rejected'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filter === status
                  ? 'bg-[#2563eb] text-white'
                  : 'bg-[#f8fafc] text-[#64748b] hover:bg-[#e2e8f0]'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Agencies Table */}
      <div className="bg-white rounded-lg border border-[#e2e8f0] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-[#f8fafc] border-b border-[#e2e8f0]">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-[#64748b] uppercase tracking-wider">
                  Agency Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-[#64748b] uppercase tracking-wider">
                  Contact
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-[#64748b] uppercase tracking-wider">
                  License
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-[#64748b] uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-[#64748b] uppercase tracking-wider">
                  Properties
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-[#64748b] uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2e8f0]">
              {filteredAgencies.map((agency) => (
                <tr key={agency.id} className="hover:bg-[#f8fafc]">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-[#1a1a1a]">{agency.name}</div>
                    <div className="text-xs text-[#64748b]">{agency.email}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-[#1a1a1a]">{agency.phone}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-[#1a1a1a]">{agency.licenseNumber}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getStatusBadge(agency.status)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-[#1a1a1a]">{agency.propertiesCount}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleViewDescription(agency)}
                        className="text-[#2563eb] hover:text-[#1e40af] text-sm font-medium"
                      >
                        View
                      </button>
                      {agency.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleStatusChange(agency.id, 'approved')}
                            className="px-3 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200 text-sm font-medium transition-colors"
                          >
                            Accept
                          </button>
                          <button
                            onClick={() => handleStatusChange(agency.id, 'rejected')}
                            className="px-3 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200 text-sm font-medium transition-colors"
                          >
                            Reject
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Description Modal */}
      {showDescription && selectedAgency && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-[#e2e8f0] flex items-center justify-between">
              <h2 className="text-xl font-semibold text-[#1a1a1a]">
                {selectedAgency.name} - Description
              </h2>
              <button
                onClick={() => setShowDescription(false)}
                className="text-[#64748b] hover:text-[#1a1a1a] transition-colors"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <h3 className="text-sm font-medium text-[#64748b] mb-1">Agency Name</h3>
                <p className="text-[#1a1a1a]">{selectedAgency.name}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-[#64748b] mb-1">Email</h3>
                <p className="text-[#1a1a1a]">{selectedAgency.email}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-[#64748b] mb-1">Phone</h3>
                <p className="text-[#1a1a1a]">{selectedAgency.phone}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-[#64748b] mb-1">License Number</h3>
                <p className="text-[#1a1a1a]">{selectedAgency.licenseNumber}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-[#64748b] mb-1">Description</h3>
                <p className="text-[#1a1a1a] leading-relaxed">{selectedAgency.description}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-[#64748b] mb-1">Status</h3>
                {getStatusBadge(selectedAgency.status)}
              </div>
              <div>
                <h3 className="text-sm font-medium text-[#64748b] mb-1">Registered</h3>
                <p className="text-[#1a1a1a]">{selectedAgency.createdAt}</p>
              </div>
            </div>
            <div className="p-6 border-t border-[#e2e8f0] flex justify-end gap-3">
              {selectedAgency.status === 'pending' && (
                <>
                  <button
                    onClick={() => {
                      handleStatusChange(selectedAgency.id, 'approved');
                      setShowDescription(false);
                    }}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
                  >
                    Accept Agency
                  </button>
                  <button
                    onClick={() => {
                      handleStatusChange(selectedAgency.id, 'rejected');
                      setShowDescription(false);
                    }}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
                  >
                    Reject Agency
                  </button>
                </>
              )}
              <button
                onClick={() => setShowDescription(false)}
                className="px-4 py-2 border border-[#e2e8f0] text-[#1a1a1a] rounded-lg hover:bg-[#f8fafc] transition-colors font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}



