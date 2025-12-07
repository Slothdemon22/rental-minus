'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';

// Types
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

interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: 'active' | 'inactive' | 'suspended';
  createdAt: string;
  propertiesViewed: number;
  applicationsCount: number;
}

interface Activity {
  id: string;
  type: 'agency_signup' | 'user_signup' | 'property_added' | 'application_submitted' | 'status_change';
  description: string;
  user: string;
  timestamp: string;
  status: 'success' | 'warning' | 'info';
}


type Tab = 'agencies' | 'users' | 'activity' | 'properties' | 'settings';

export default function AdminDashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>('agencies');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [adminUser, setAdminUser] = useState<{ name: string; email: string } | null>(null);

  // Load admin user from localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        setAdminUser({ name: user.name, email: user.email });
      } catch (e) {
        console.error('Error parsing user:', e);
      }
    }
  }, []);

  // Handle sign out
  const handleSignOut = () => {
    localStorage.removeItem('user');
    toast.success('Signed out successfully');
    router.push('/login');
  };
  
  // Agencies state
  const [agencies, setAgencies] = useState<Agency[]>([]);
  const [selectedAgency, setSelectedAgency] = useState<Agency | null>(null);
  const [showDescription, setShowDescription] = useState(false);
  const [agencyFilter, setAgencyFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [agenciesLoading, setAgenciesLoading] = useState(true);
  
  // Users state
  const [users, setUsers] = useState<User[]>([]);
  const [userFilter, setUserFilter] = useState<'all' | 'active' | 'inactive' | 'suspended'>('all');
  const [usersLoading, setUsersLoading] = useState(false);
  
  // Activity state
  const [activities, setActivities] = useState<Activity[]>([]);
  const [activityFilter, setActivityFilter] = useState<'all' | Activity['type']>('all');
  const [activitiesLoading, setActivitiesLoading] = useState(false);

  const navItems = [
    { name: 'Agencies', id: 'agencies' as Tab, icon: '🏢' },
    { name: 'Users', id: 'users' as Tab, icon: '👥' },
    { name: 'Activity', id: 'activity' as Tab, icon: '📊' },
    { name: 'Properties', id: 'properties' as Tab, icon: '🏠' },
    { name: 'Settings', id: 'settings' as Tab, icon: '⚙️' },
  ];

  // Fetch agencies from API
  const fetchAgencies = async () => {
    try {
      setAgenciesLoading(true);
      const response = await fetch('/api/admin/agencies');
      const data = await response.json();
      if (response.ok) {
        setAgencies(data.agencies);
      }
    } catch (error) {
      console.error('Error fetching agencies:', error);
    } finally {
      setAgenciesLoading(false);
    }
  };

  // Fetch users from API
  const fetchUsers = async () => {
    try {
      setUsersLoading(true);
      const response = await fetch('/api/admin/users');
      const data = await response.json();
      if (response.ok) {
        setUsers(data.users || []);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setUsersLoading(false);
    }
  };

  // Fetch activities from API
  const fetchActivities = async () => {
    try {
      setActivitiesLoading(true);
      const response = await fetch('/api/admin/activities');
      const data = await response.json();
      if (response.ok) {
        setActivities(data.activities || []);
      }
    } catch (error) {
      console.error('Error fetching activities:', error);
    } finally {
      setActivitiesLoading(false);
    }
  };

  // Load data when tab changes
  useEffect(() => {
    if (activeTab === 'agencies') {
      fetchAgencies();
    } else if (activeTab === 'users') {
      fetchUsers();
    } else if (activeTab === 'activity') {
      fetchActivities();
    }
  }, [activeTab]);

  // Agencies handlers
  const handleAgencyApprove = async (id: string) => {
    try {
      const response = await fetch(`/api/admin/agencies/${id}/approve`, {
        method: 'POST',
      });
      const data = await response.json();
      
      if (response.ok) {
        alert('Agency approved successfully! Credentials have been sent via email.');
        fetchAgencies(); // Refresh list
        setShowDescription(false);
      } else {
        alert(data.error || 'Failed to approve agency');
      }
    } catch (error) {
      console.error('Error approving agency:', error);
      alert('An error occurred while approving the agency');
    }
  };

  const handleAgencyReject = async (id: string) => {
    if (!confirm('Are you sure you want to reject this agency?')) {
      return;
    }
    
    try {
      const response = await fetch(`/api/admin/agencies/${id}/reject`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ reason: 'Rejected by admin' }),
      });
      const data = await response.json();
      
      if (response.ok) {
        alert('Agency rejected successfully');
        fetchAgencies(); // Refresh list
        setShowDescription(false);
      } else {
        alert(data.error || 'Failed to reject agency');
      }
    } catch (error) {
      console.error('Error rejecting agency:', error);
      alert('An error occurred while rejecting the agency');
    }
  };

  const handleViewDescription = (agency: Agency) => {
    setSelectedAgency(agency);
    setShowDescription(true);
  };

  // Users handlers
  const handleUserStatusChange = (id: string, newStatus: 'active' | 'inactive' | 'suspended') => {
    setUsers(
      users.map((user) =>
        user.id === id ? { ...user, status: newStatus } : user
      )
    );
  };

  // Helper functions
  const getAgencyStatusBadge = (status: string) => {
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

  const getUserStatusBadge = (status: string) => {
    const styles = {
      active: 'bg-green-100 text-green-800 border-green-200',
      inactive: 'bg-gray-100 text-gray-800 border-gray-200',
      suspended: 'bg-red-100 text-red-800 border-red-200',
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

  const getActivityStatusIcon = (status: string) => {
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

  const getActivityStatusColor = (status: string) => {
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

  const getActivityTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      agency_signup: 'Agency Signup',
      user_signup: 'User Signup',
      property_added: 'Property Added',
      application_submitted: 'Application Submitted',
      status_change: 'Status Change',
    };
    return labels[type] || type;
  };

  // Filtered data
  const filteredAgencies = agencies.filter(
    (agency) => agencyFilter === 'all' || agency.status === agencyFilter
  );

  const filteredUsers = users.filter(
    (user) => userFilter === 'all' || user.status === userFilter
  );

  const filteredActivities = activities.filter(
    (activity) => activityFilter === 'all' || activity.type === activityFilter
  );

  // Render Agencies Tab
  const renderAgenciesTab = () => {
    const pendingCount = agencies.filter((a) => a.status === 'pending').length;
    const approvedCount = agencies.filter((a) => a.status === 'approved').length;
    const rejectedCount = agencies.filter((a) => a.status === 'rejected').length;

    return (
      <div>
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-[#1a1a1a] mb-2">
            Agencies Management
          </h1>
          <p className="text-[#64748b] text-sm">
            Review and manage agency registrations
          </p>
        </div>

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

        <div className="bg-white p-4 rounded-lg border border-[#e2e8f0] mb-6">
          <div className="flex gap-2">
            {(['all', 'pending', 'approved', 'rejected'] as const).map((status) => (
              <button
                key={status}
                onClick={() => setAgencyFilter(status)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  agencyFilter === status
                    ? 'bg-[#2563eb] text-white'
                    : 'bg-[#f8fafc] text-[#64748b] hover:bg-[#e2e8f0]'
                }`}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>
        </div>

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
                {agenciesLoading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-[#64748b]">
                      Loading agencies...
                    </td>
                  </tr>
                ) : filteredAgencies.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-[#64748b]">
                      No agencies found
                    </td>
                  </tr>
                ) : (
                  filteredAgencies.map((agency) => (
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
                        {getAgencyStatusBadge(agency.status)}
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
                                onClick={() => handleAgencyApprove(agency.id)}
                                className="px-3 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200 text-sm font-medium transition-colors"
                              >
                                Accept
                              </button>
                              <button
                                onClick={() => handleAgencyReject(agency.id)}
                                className="px-3 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200 text-sm font-medium transition-colors"
                              >
                                Reject
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  // Render Users Tab
  const renderUsersTab = () => {
    const activeCount = users.filter((u) => u.status === 'active').length;
    const inactiveCount = users.filter((u) => u.status === 'inactive').length;
    const suspendedCount = users.filter((u) => u.status === 'suspended').length;

    return (
      <div>
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-[#1a1a1a] mb-2">
            Users Management
          </h1>
          <p className="text-[#64748b] text-sm">
            Manage registered users and their accounts
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white p-4 rounded-lg border border-[#e2e8f0]">
            <div className="text-sm text-[#64748b] mb-1">Total Users</div>
            <div className="text-2xl font-semibold text-[#1a1a1a]">{users.length}</div>
          </div>
          <div className="bg-white p-4 rounded-lg border border-[#e2e8f0]">
            <div className="text-sm text-[#64748b] mb-1">Active</div>
            <div className="text-2xl font-semibold text-green-600">{activeCount}</div>
          </div>
          <div className="bg-white p-4 rounded-lg border border-[#e2e8f0]">
            <div className="text-sm text-[#64748b] mb-1">Inactive</div>
            <div className="text-2xl font-semibold text-gray-600">{inactiveCount}</div>
          </div>
          <div className="bg-white p-4 rounded-lg border border-[#e2e8f0]">
            <div className="text-sm text-[#64748b] mb-1">Suspended</div>
            <div className="text-2xl font-semibold text-red-600">{suspendedCount}</div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border border-[#e2e8f0] mb-6">
          <div className="flex gap-2">
            {(['all', 'active', 'inactive', 'suspended'] as const).map((status) => (
              <button
                key={status}
                onClick={() => setUserFilter(status)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  userFilter === status
                    ? 'bg-[#2563eb] text-white'
                    : 'bg-[#f8fafc] text-[#64748b] hover:bg-[#e2e8f0]'
                }`}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-lg border border-[#e2e8f0] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#f8fafc] border-b border-[#e2e8f0]">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-[#64748b] uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-[#64748b] uppercase tracking-wider">
                    Contact
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-[#64748b] uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-[#64748b] uppercase tracking-wider">
                    Properties Viewed
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-[#64748b] uppercase tracking-wider">
                    Applications
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-[#64748b] uppercase tracking-wider">
                    Joined
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-[#64748b] uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2e8f0]">
                {usersLoading ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-[#64748b]">
                      Loading users...
                    </td>
                  </tr>
                ) : filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-[#64748b]">
                      No users found
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-[#f8fafc]">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-[#1a1a1a]">{user.name}</div>
                      <div className="text-xs text-[#64748b]">{user.email}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-[#1a1a1a]">{user.phone}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getUserStatusBadge(user.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-[#1a1a1a]">{user.propertiesViewed}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-[#1a1a1a]">{user.applicationsCount}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-[#1a1a1a]">{user.createdAt}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        {user.status === 'active' && (
                          <>
                            <button
                              onClick={() => handleUserStatusChange(user.id, 'inactive')}
                              className="px-3 py-1 bg-gray-100 text-gray-700 rounded hover:bg-gray-200 text-sm font-medium transition-colors"
                            >
                              Deactivate
                            </button>
                            <button
                              onClick={() => handleUserStatusChange(user.id, 'suspended')}
                              className="px-3 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200 text-sm font-medium transition-colors"
                            >
                              Suspend
                            </button>
                          </>
                        )}
                        {user.status === 'inactive' && (
                          <button
                            onClick={() => handleUserStatusChange(user.id, 'active')}
                            className="px-3 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200 text-sm font-medium transition-colors"
                          >
                            Activate
                          </button>
                        )}
                        {user.status === 'suspended' && (
                          <button
                            onClick={() => handleUserStatusChange(user.id, 'active')}
                            className="px-3 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200 text-sm font-medium transition-colors"
                          >
                            Unsuspend
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  // Render Activity Tab
  const renderActivityTab = () => {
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
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-[#1a1a1a] mb-2">
            Activity Log
          </h1>
          <p className="text-[#64748b] text-sm">
            Monitor all platform activities and events
          </p>
        </div>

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

        <div className="bg-white p-4 rounded-lg border border-[#e2e8f0] mb-6">
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setActivityFilter('all')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activityFilter === 'all'
                  ? 'bg-[#2563eb] text-white'
                  : 'bg-[#f8fafc] text-[#64748b] hover:bg-[#e2e8f0]'
              }`}
            >
              All
            </button>
            {(['agency_signup', 'user_signup', 'property_added', 'application_submitted', 'status_change'] as const).map((type) => (
              <button
                key={type}
                onClick={() => setActivityFilter(type)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activityFilter === type
                    ? 'bg-[#2563eb] text-white'
                    : 'bg-[#f8fafc] text-[#64748b] hover:bg-[#e2e8f0]'
                }`}
              >
                {getActivityTypeLabel(type)}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-lg border border-[#e2e8f0] overflow-hidden">
          {activitiesLoading ? (
            <div className="p-8 text-center text-[#64748b]">
              Loading activities...
            </div>
          ) : filteredActivities.length === 0 ? (
            <div className="p-8 text-center text-[#64748b]">
              No activities found
            </div>
          ) : (
            <div className="divide-y divide-[#e2e8f0]">
              {filteredActivities.map((activity) => (
              <div
                key={activity.id}
                className="p-6 hover:bg-[#f8fafc] transition-colors"
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium border ${getActivityStatusColor(
                      activity.status
                    )}`}
                  >
                    {getActivityStatusIcon(activity.status)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <span className="text-sm font-medium text-[#1a1a1a]">
                        {activity.description}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-medium border ${getActivityStatusColor(
                          activity.status
                        )}`}
                      >
                        {getActivityTypeLabel(activity.type)}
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
          )}
        </div>
      </div>
    );
  };

  // Render Properties Tab
  const renderPropertiesTab = () => (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-[#1a1a1a] mb-2">
          Properties Management
        </h1>
        <p className="text-[#64748b] text-sm">
          Manage all properties listed on the platform
        </p>
      </div>
      <div className="bg-white p-8 rounded-lg border border-[#e2e8f0] text-center">
        <p className="text-[#64748b]">Properties management coming soon...</p>
      </div>
    </div>
  );

  // Render Settings Tab
  const renderSettingsTab = () => (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-[#1a1a1a] mb-2">
          Settings
        </h1>
        <p className="text-[#64748b] text-sm">
          Configure platform settings and preferences
        </p>
      </div>
      <div className="bg-white p-8 rounded-lg border border-[#e2e8f0] text-center">
        <p className="text-[#64748b]">Settings page coming soon...</p>
      </div>
    </div>
  );

  // Render content based on active tab
  const renderContent = () => {
    switch (activeTab) {
      case 'agencies':
        return renderAgenciesTab();
      case 'users':
        return renderUsersTab();
      case 'activity':
        return renderActivityTab();
      case 'properties':
        return renderPropertiesTab();
      case 'settings':
        return renderSettingsTab();
      default:
        return renderAgenciesTab();
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex">
      {/* Sidebar */}
      <aside
        className={`bg-[#0f172a] text-white transition-all duration-300 ${
          sidebarOpen ? 'w-64' : 'w-20'
        } flex flex-col`}
      >
        {/* Header */}
        <div className="p-6 border-b border-[#1e293b]">
          <div className="flex items-center justify-between">
            <h1 className={`font-semibold text-lg ${!sidebarOpen && 'hidden'}`}>
              🏠 RentHub
            </h1>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="text-white hover:text-gray-300 transition-colors"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>
          </div>
          <p className={`text-sm text-gray-400 mt-1 ${!sidebarOpen && 'hidden'}`}>
            Super Admin Dashboard
          </p>
        </div>

        {/* Home Link */}
        <div className="p-4 border-b border-[#1e293b]">
          <Link
            href="/"
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-gray-300 hover:bg-[#1e293b] hover:text-white transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            <span className={!sidebarOpen ? 'hidden' : ''}>Back to Home</span>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-[#2563eb] text-white'
                    : 'text-gray-300 hover:bg-[#1e293b] hover:text-white'
                }`}
              >
                <span className="text-xl">{item.icon}</span>
                <span className={!sidebarOpen ? 'hidden' : ''}>{item.name}</span>
              </button>
            );
          })}
        </nav>

        {/* Footer with Sign Out */}
        <div className="p-4 border-t border-[#1e293b] space-y-3">
          {/* User Info */}
          {adminUser && sidebarOpen && (
            <div className="px-4 py-2">
              <p className="text-sm font-medium text-white truncate">{adminUser.name}</p>
              <p className="text-xs text-gray-400 truncate">{adminUser.email}</p>
            </div>
          )}
          
          {/* Sign Out Button */}
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            <span className={!sidebarOpen ? 'hidden' : ''}>Sign Out</span>
          </button>
          
          <div className={`text-xs text-gray-400 px-4 ${!sidebarOpen && 'hidden'}`}>
            © 2025 RentHub
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="bg-white border-b border-[#e2e8f0] px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <input
                type="text"
                placeholder="🔍 Search..."
                className="px-4 py-2 border border-[#e2e8f0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:border-transparent text-sm w-64"
              />
            </div>
            <div className="flex items-center gap-4">
              {/* Home Button */}
              <Link 
                href="/"
                className="flex items-center gap-2 px-3 py-2 text-sm text-[#64748b] hover:text-[#2563eb] hover:bg-[#f8fafc] rounded-lg transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
                Home
              </Link>
              
              {/* Divider */}
              <div className="h-6 w-px bg-[#e2e8f0]"></div>
              
              {/* User Info */}
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="text-sm font-medium text-[#1a1a1a]">
                    {adminUser?.name || 'Admin User'}
                  </div>
                  <div className="text-xs text-[#64748b]">Super Admin</div>
                </div>
                <div className="w-10 h-10 bg-gradient-to-br from-[#2563eb] to-[#1e40af] rounded-full flex items-center justify-center text-white text-sm font-medium shadow-lg">
                  {adminUser?.name?.charAt(0).toUpperCase() || 'A'}
                </div>
              </div>
              
              {/* Sign Out Button */}
              <button
                onClick={handleSignOut}
                className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title="Sign Out"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6">
          {renderContent()}
        </main>
      </div>

      {/* Description Modal with Blurred Background */}
      {showDescription && selectedAgency && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Blurred Backdrop */}
          <div 
            className="absolute inset-0 bg-white/80 backdrop-blur-md"
            onClick={() => setShowDescription(false)}
          />
          
          {/* Modal Content */}
          <div className="relative bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-xl border border-[#e2e8f0]">
            <div className="p-6 border-b border-[#e2e8f0] flex items-center justify-between sticky top-0 bg-white">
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
                {getAgencyStatusBadge(selectedAgency.status)}
              </div>
              <div>
                <h3 className="text-sm font-medium text-[#64748b] mb-1">Registered</h3>
                <p className="text-[#1a1a1a]">{selectedAgency.createdAt}</p>
              </div>
            </div>
            <div className="p-6 border-t border-[#e2e8f0] flex justify-end gap-3 sticky bottom-0 bg-white">
              {selectedAgency.status === 'pending' && (
                <>
                  <button
                    onClick={() => {
                      handleAgencyApprove(selectedAgency.id);
                    }}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
                  >
                    Accept Agency
                  </button>
                  <button
                    onClick={() => {
                      handleAgencyReject(selectedAgency.id);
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
