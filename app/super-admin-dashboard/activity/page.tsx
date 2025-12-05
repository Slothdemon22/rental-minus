'use client';

import { useState } from 'react';

interface Activity {
  id: string;
  type: 'agency_signup' | 'user_signup' | 'property_added' | 'application_submitted' | 'status_change';
  description: string;
  user: string;
  timestamp: string;
  status: 'success' | 'warning' | 'info';
}

const dummyActivities: Activity[] = [
  {
    id: '1',
    type: 'agency_signup',
    description: 'New agency registered: Prime Real Estate',
    user: 'System',
    timestamp: '2024-01-20 14:30:00',
    status: 'info',
  },
  {
    id: '2',
    type: 'user_signup',
    description: 'New user registered: John Doe',
    user: 'System',
    timestamp: '2024-01-20 13:15:00',
    status: 'success',
  },
  {
    id: '3',
    type: 'property_added',
    description: 'Property added: Luxury Apartment in Downtown',
    user: 'Coastal Living Realty',
    timestamp: '2024-01-20 12:00:00',
    status: 'success',
  },
  {
    id: '4',
    type: 'application_submitted',
    description: 'Application submitted for Property #1234',
    user: 'Jane Smith',
    timestamp: '2024-01-20 11:45:00',
    status: 'info',
  },
  {
    id: '5',
    type: 'status_change',
    description: 'Agency status changed: Urban Properties Group → Approved',
    user: 'Admin',
    timestamp: '2024-01-20 10:30:00',
    status: 'warning',
  },
  {
    id: '6',
    type: 'user_signup',
    description: 'New user registered: Emily Davis',
    user: 'System',
    timestamp: '2024-01-20 09:20:00',
    status: 'success',
  },
  {
    id: '7',
    type: 'property_added',
    description: 'Property added: Beachfront Villa',
    user: 'Coastal Living Realty',
    timestamp: '2024-01-20 08:15:00',
    status: 'success',
  },
  {
    id: '8',
    type: 'application_submitted',
    description: 'Application submitted for Property #1230',
    user: 'Michael Johnson',
    timestamp: '2024-01-19 18:45:00',
    status: 'info',
  },
  {
    id: '9',
    type: 'status_change',
    description: 'User status changed: David Brown → Suspended',
    user: 'Admin',
    timestamp: '2024-01-19 17:30:00',
    status: 'warning',
  },
  {
    id: '10',
    type: 'agency_signup',
    description: 'New agency registered: Elite Property Management',
    user: 'System',
    timestamp: '2024-01-19 16:20:00',
    status: 'info',
  },
];

export default function ActivityPage() {
  const [activities] = useState<Activity[]>(dummyActivities);
  const [filter, setFilter] = useState<'all' | Activity['type']>('all');

  const filteredActivities = activities.filter(
    (activity) => filter === 'all' || activity.type === filter
  );

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return '✓';
      case 'warning':
        return '⚠';
      case 'info':
        return 'ℹ';
      default:
        return '•';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'warning':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'info':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      agency_signup: 'Agency Signup',
      user_signup: 'User Signup',
      property_added: 'Property Added',
      application_submitted: 'Application Submitted',
      status_change: 'Status Change',
    };
    return labels[type] || type;
  };

  const activityCounts = {
    all: activities.length,
    agency_signup: activities.filter((a) => a.type === 'agency_signup').length,
    user_signup: activities.filter((a) => a.type === 'user_signup').length,
    property_added: activities.filter((a) => a.type === 'property_added').length,
    application_submitted: activities.filter((a) => a.type === 'application_submitted').length,
    status_change: activities.filter((a) => a.type === 'status_change').length,
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-[#1a1a1a] mb-2">
          Activity Log
        </h1>
        <p className="text-[#64748b] text-sm">
          Monitor all platform activities and events
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg border border-[#e2e8f0]">
          <div className="text-sm text-[#64748b] mb-1">Total</div>
          <div className="text-2xl font-semibold text-[#1a1a1a]">{activityCounts.all}</div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-[#e2e8f0]">
          <div className="text-sm text-[#64748b] mb-1">Agency Signups</div>
          <div className="text-2xl font-semibold text-blue-600">{activityCounts.agency_signup}</div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-[#e2e8f0]">
          <div className="text-sm text-[#64748b] mb-1">User Signups</div>
          <div className="text-2xl font-semibold text-green-600">{activityCounts.user_signup}</div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-[#e2e8f0]">
          <div className="text-sm text-[#64748b] mb-1">Properties</div>
          <div className="text-2xl font-semibold text-purple-600">{activityCounts.property_added}</div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-[#e2e8f0]">
          <div className="text-sm text-[#64748b] mb-1">Applications</div>
          <div className="text-2xl font-semibold text-orange-600">{activityCounts.application_submitted}</div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-[#e2e8f0]">
          <div className="text-sm text-[#64748b] mb-1">Status Changes</div>
          <div className="text-2xl font-semibold text-yellow-600">{activityCounts.status_change}</div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg border border-[#e2e8f0] mb-6">
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === 'all'
                ? 'bg-[#2563eb] text-white'
                : 'bg-[#f8fafc] text-[#64748b] hover:bg-[#e2e8f0]'
            }`}
          >
            All
          </button>
          {(['agency_signup', 'user_signup', 'property_added', 'application_submitted', 'status_change'] as const).map((type) => (
            <button
              key={type}
              onClick={() => setFilter(type)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filter === type
                  ? 'bg-[#2563eb] text-white'
                  : 'bg-[#f8fafc] text-[#64748b] hover:bg-[#e2e8f0]'
              }`}
            >
              {getTypeLabel(type)}
            </button>
          ))}
        </div>
      </div>

      {/* Activity List */}
      <div className="bg-white rounded-lg border border-[#e2e8f0] overflow-hidden">
        <div className="divide-y divide-[#e2e8f0]">
          {filteredActivities.map((activity) => (
            <div
              key={activity.id}
              className="p-6 hover:bg-[#f8fafc] transition-colors"
            >
              <div className="flex items-start gap-4">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium border ${getStatusColor(
                    activity.status
                  )}`}
                >
                  {getStatusIcon(activity.status)}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <span className="text-sm font-medium text-[#1a1a1a]">
                      {activity.description}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-xs font-medium border ${getStatusColor(
                        activity.status
                      )}`}
                    >
                      {getTypeLabel(activity.type)}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-[#64748b]">
                    <span>By: {activity.user}</span>
                    <span>•</span>
                    <span>{activity.timestamp}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}



