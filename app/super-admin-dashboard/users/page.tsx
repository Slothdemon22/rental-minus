'use client';

import { useState } from 'react';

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

const dummyUsers: User[] = [
  {
    id: '1',
    name: 'John Doe',
    email: 'john.doe@example.com',
    phone: '+1 (555) 111-2222',
    status: 'active',
    createdAt: '2024-01-05',
    propertiesViewed: 45,
    applicationsCount: 3,
  },
  {
    id: '2',
    name: 'Jane Smith',
    email: 'jane.smith@example.com',
    phone: '+1 (555) 222-3333',
    status: 'active',
    createdAt: '2024-01-08',
    propertiesViewed: 32,
    applicationsCount: 5,
  },
  {
    id: '3',
    name: 'Michael Johnson',
    email: 'michael.j@example.com',
    phone: '+1 (555) 333-4444',
    status: 'active',
    createdAt: '2024-01-10',
    propertiesViewed: 18,
    applicationsCount: 1,
  },
  {
    id: '4',
    name: 'Sarah Williams',
    email: 'sarah.w@example.com',
    phone: '+1 (555) 444-5555',
    status: 'inactive',
    createdAt: '2024-01-12',
    propertiesViewed: 8,
    applicationsCount: 0,
  },
  {
    id: '5',
    name: 'David Brown',
    email: 'david.brown@example.com',
    phone: '+1 (555) 555-6666',
    status: 'suspended',
    createdAt: '2024-01-15',
    propertiesViewed: 12,
    applicationsCount: 2,
  },
  {
    id: '6',
    name: 'Emily Davis',
    email: 'emily.davis@example.com',
    phone: '+1 (555) 666-7777',
    status: 'active',
    createdAt: '2024-01-18',
    propertiesViewed: 67,
    applicationsCount: 8,
  },
];

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>(dummyUsers);
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive' | 'suspended'>('all');

  const filteredUsers = users.filter(
    (user) => filter === 'all' || user.status === filter
  );

  const handleStatusChange = (id: string, newStatus: 'active' | 'inactive' | 'suspended') => {
    setUsers(
      users.map((user) =>
        user.id === id ? { ...user, status: newStatus } : user
      )
    );
  };

  const getStatusBadge = (status: string) => {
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

  const activeCount = users.filter((u) => u.status === 'active').length;
  const inactiveCount = users.filter((u) => u.status === 'inactive').length;
  const suspendedCount = users.filter((u) => u.status === 'suspended').length;

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-[#1a1a1a] mb-2">
          Users Management
        </h1>
        <p className="text-[#64748b] text-sm">
          Manage registered users and their accounts
        </p>
      </div>

      {/* Stats Cards */}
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

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg border border-[#e2e8f0] mb-6">
        <div className="flex gap-2">
          {(['all', 'active', 'inactive', 'suspended'] as const).map((status) => (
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

      {/* Users Table */}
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
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-[#f8fafc]">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-[#1a1a1a]">{user.name}</div>
                    <div className="text-xs text-[#64748b]">{user.email}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-[#1a1a1a]">{user.phone}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getStatusBadge(user.status)}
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
                            onClick={() => handleStatusChange(user.id, 'inactive')}
                            className="px-3 py-1 bg-gray-100 text-gray-700 rounded hover:bg-gray-200 text-sm font-medium transition-colors"
                          >
                            Deactivate
                          </button>
                          <button
                            onClick={() => handleStatusChange(user.id, 'suspended')}
                            className="px-3 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200 text-sm font-medium transition-colors"
                          >
                            Suspend
                          </button>
                        </>
                      )}
                      {user.status === 'inactive' && (
                        <button
                          onClick={() => handleStatusChange(user.id, 'active')}
                          className="px-3 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200 text-sm font-medium transition-colors"
                        >
                          Activate
                        </button>
                      )}
                      {user.status === 'suspended' && (
                        <button
                          onClick={() => handleStatusChange(user.id, 'active')}
                          className="px-3 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200 text-sm font-medium transition-colors"
                        >
                          Unsuspend
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}



