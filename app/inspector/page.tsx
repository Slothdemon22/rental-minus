'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';

interface Inspection {
  id: string;
  propertyId: string;
  propertyTitle: string;
  propertyAddress: string;
  scheduledDate: string;
  scheduledTime: string;
  inspectionType: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  status: 'pending' | 'scheduled' | 'in-progress' | 'completed' | 'cancelled';
  propertyManager: string;
  agency: string;
  agencyEmail: string;
  notes: string;
  findings?: string;
  images?: string[];
  completedDate?: string;
  completedTime?: string;
  reportUrl?: string;
}

type Tab = 'dashboard' | 'inspections' | 'activity-logs' | 'settings';

const dummyInspections: Inspection[] = [
  {
    id: '1',
    propertyId: '1',
    propertyTitle: 'Luxury Downtown Apartment',
    propertyAddress: '123 Main Street, New York, NY',
    scheduledDate: '2024-02-15',
    scheduledTime: '10:00',
    inspectionType: 'Pre-Rental Inspection',
    priority: 'high',
    status: 'pending',
    propertyManager: 'John Smith',
    agency: 'Prime Real Estate',
    agencyEmail: 'info@primerealestate.com',
    notes: 'Tenant moving in next week. Need comprehensive inspection.',
  },
  {
    id: '2',
    propertyId: '2',
    propertyTitle: 'Modern Studio Apartment',
    propertyAddress: '456 Oak Avenue, Los Angeles, CA',
    scheduledDate: '2024-02-10',
    scheduledTime: '14:00',
    inspectionType: 'Routine Inspection',
    priority: 'normal',
    status: 'scheduled',
    propertyManager: 'Sarah Johnson',
    agency: 'Elite Properties',
    agencyEmail: 'contact@eliteproperties.com',
    notes: 'Quarterly routine inspection. Check all systems.',
  },
  {
    id: '3',
    propertyId: '3',
    propertyTitle: 'Spacious Family Home',
    propertyAddress: '789 Pine Road, Chicago, IL',
    scheduledDate: '2024-02-08',
    scheduledTime: '09:00',
    inspectionType: 'Move-Out Inspection',
    priority: 'urgent',
    status: 'in-progress',
    propertyManager: 'Mike Davis',
    agency: 'Prime Real Estate',
    agencyEmail: 'info@primerealestate.com',
    notes: 'Tenant moving out. Document all damages and condition.',
    findings: 'Minor wear on carpet in living room. All appliances functional.',
    images: ['/p1.avif', '/p2.avif'],
  },
  {
    id: '4',
    propertyId: '4',
    propertyTitle: 'Cozy Townhouse',
    propertyAddress: '654 Maple Drive, Seattle, WA',
    scheduledDate: '2024-02-05',
    scheduledTime: '11:00',
    inspectionType: 'Safety Inspection',
    priority: 'high',
    status: 'completed',
    propertyManager: 'Emily Brown',
    agency: 'Coastal Realty',
    agencyEmail: 'info@coastalrealty.com',
    notes: 'Annual safety inspection. Check smoke detectors, fire exits, etc.',
    findings: 'All safety systems operational. Smoke detectors tested and working. Fire exits clear and accessible.',
    images: ['/p3.avif', '/p4.avif', '/p5.avif'],
    completedDate: '2024-02-05',
    completedTime: '12:30',
    reportUrl: '/reports/inspection-4.pdf',
  },
  {
    id: '5',
    propertyId: '5',
    propertyTitle: 'Beachfront Condo',
    propertyAddress: '321 Ocean Drive, Miami, FL',
    scheduledDate: '2024-02-12',
    scheduledTime: '15:00',
    inspectionType: 'Maintenance Inspection',
    priority: 'normal',
    status: 'completed',
    propertyManager: 'Robert Wilson',
    agency: 'Elite Properties',
    agencyEmail: 'contact@eliteproperties.com',
    notes: 'Check HVAC system and plumbing after recent repairs.',
    findings: 'HVAC system functioning properly. Plumbing repairs completed successfully. No issues found.',
    images: ['/p1.avif', '/p2.avif'],
    completedDate: '2024-02-12',
    completedTime: '16:15',
    reportUrl: '/reports/inspection-5.pdf',
  },
  {
    id: '6',
    propertyId: '1',
    propertyTitle: 'Luxury Downtown Apartment',
    propertyAddress: '123 Main Street, New York, NY',
    scheduledDate: '2024-02-20',
    scheduledTime: '13:00',
    inspectionType: 'Comprehensive Inspection',
    priority: 'normal',
    status: 'scheduled',
    propertyManager: 'John Smith',
    agency: 'Prime Real Estate',
    agencyEmail: 'info@primerealestate.com',
    notes: 'Full property inspection for insurance renewal.',
  },
];

export default function InspectorDashboard() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedInspection, setSelectedInspection] = useState<Inspection | null>(null);
  const [showWelcomePopup, setShowWelcomePopup] = useState(false);
  const [inspectorInfo, setInspectorInfo] = useState({
    name: 'Loading...',
    email: '',
    phone: '',
    agency: 'Loading...',
    specialization: '',
    certifications: [] as string[],
    totalInspections: 0,
    completedInspections: 0,
    pendingInspections: 0,
    inProgressInspections: 0,
    inspectorId: '',
    userId: '',
  });
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [inspections, setInspections] = useState<Inspection[]>([]);
  const [loadingInspections, setLoadingInspections] = useState(false);
  const [submittingInspection, setSubmittingInspection] = useState(false);
  const [inspectionForm, setInspectionForm] = useState({
    notes: '',
    findings: [] as Array<{ category: string; status: 'pass' | 'fail' | 'needs-attention'; notes: string }>,
    images: [] as string[],
    completedDate: '',
    completedTime: '',
  });
  const [showSubmitForm, setShowSubmitForm] = useState(false);
  const [activities, setActivities] = useState<any[]>([]);
  const [loadingActivities, setLoadingActivities] = useState(false);

  // Load user data from localStorage
  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      try {
        const user = JSON.parse(userData);
        const certifications = user.inspector?.certifications || [];
        const inspectorName = user.name || 'Inspector';
        const agencyName = user.inspector?.agency?.name || 'Agency';
        
        const inspectorId = user.inspector?.id || '';
        
        setInspectorInfo({
          name: inspectorName,
          email: user.email || '',
          phone: user.phone || '',
          agency: agencyName,
          specialization: user.inspector?.specialization || '',
          certifications: Array.isArray(certifications) ? certifications : [],
          totalInspections: 0,
          completedInspections: 0,
          pendingInspections: 0,
          inProgressInspections: 0,
          inspectorId: inspectorId,
          userId: user.id || '',
        });

        // Fetch inspections if inspector ID is available
        if (inspectorId) {
          fetchInspections(inspectorId);
        }

        // Show welcome popup
        setShowWelcomePopup(true);
        
        // Auto-dismiss after 5 seconds
        const timer = setTimeout(() => {
          setShowWelcomePopup(false);
        }, 5000);
        
        return () => clearTimeout(timer);
      } catch (error) {
        console.error('Error parsing user data:', error);
      }
    } else {
      // Redirect to login if no user data
      window.location.href = '/login';
    }
  }, []);

  const navItems = [
    { name: 'Dashboard', id: 'dashboard' as Tab, icon: '📊' },
    { name: 'Inspections', id: 'inspections' as Tab, icon: '📋' },
    { name: 'Activity Logs', id: 'activity-logs' as Tab, icon: '📝' },
    { name: 'Settings', id: 'settings' as Tab, icon: '⚙️' },
  ];

  // Fetch inspections
  const fetchInspections = async (inspectorId: string) => {
    setLoadingInspections(true);
    try {
      const response = await fetch(`/api/inspector/inspections?inspectorId=${inspectorId}`);
      const data = await response.json();

      if (response.ok) {
        setInspections(data.inspections || []);
        
        // Update stats
        const total = data.inspections?.length || 0;
        const completed = data.inspections?.filter((i: Inspection) => i.status === 'completed').length || 0;
        const pending = data.inspections?.filter((i: Inspection) => i.status === 'pending' || i.status === 'scheduled').length || 0;
        const inProgress = data.inspections?.filter((i: Inspection) => i.status === 'in-progress').length || 0;
        
        setInspectorInfo(prev => ({
          ...prev,
          totalInspections: total,
          completedInspections: completed,
          pendingInspections: pending,
          inProgressInspections: inProgress,
        }));
      } else {
        console.error('Error fetching inspections:', data.error);
      }
    } catch (error) {
      console.error('Error fetching inspections:', error);
    } finally {
      setLoadingInspections(false);
    }
  };

  const fetchActivities = async (inspectorId: string) => {
    setLoadingActivities(true);
    try {
      const response = await fetch(`/api/activities?inspectorId=${inspectorId}&limit=50`);
      const data = await response.json();

      if (response.ok) {
        setActivities(data.activities || []);
      } else {
        console.error('Error fetching activities:', data.error);
        setActivities([]);
      }
    } catch (error) {
      console.error('Error fetching activities:', error);
      setActivities([]);
    } finally {
      setLoadingActivities(false);
    }
  };

  // Filter inspections by status
  const filteredInspections = selectedStatus === 'all'
    ? inspections
    : inspections.filter((inspection) => inspection.status === selectedStatus);

  // Get status counts
  const statusCounts = {
    all: inspections.length,
    pending: inspections.filter((i) => i.status === 'pending').length,
    scheduled: inspections.filter((i) => i.status === 'scheduled').length,
    'in-progress': inspections.filter((i) => i.status === 'in-progress').length,
    completed: inspections.filter((i) => i.status === 'completed').length,
    cancelled: inspections.filter((i) => i.status === 'cancelled').length,
  };

  // Handle inspection submission
  const handleSubmitInspection = async () => {
    if (!selectedInspection || !inspectorInfo.inspectorId) {
      toast.error('Please select an inspection and ensure you are logged in.');
      return;
    }

    if (!inspectionForm.notes || !inspectionForm.completedDate || !inspectionForm.completedTime) {
      toast.error('Please fill in all required fields (Notes, Completion Date, and Completion Time).');
      return;
    }

    setSubmittingInspection(true);
    try {
      const requestBody = {
        status: 'COMPLETED',
        notes: inspectionForm.notes,
        findings: inspectionForm.findings.length > 0 ? inspectionForm.findings : [],
        images: inspectionForm.images || [],
        completedDate: inspectionForm.completedDate,
        completedTime: inspectionForm.completedTime,
      };

      console.log('Submitting inspection:', {
        inspectionId: selectedInspection.id,
        inspectorId: inspectorInfo.inspectorId,
        body: requestBody,
      });

      const response = await fetch(`/api/inspector/inspections/${selectedInspection.id}?inspectorId=${inspectorInfo.inspectorId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();

      console.log('Inspection submission response:', {
        ok: response.ok,
        status: response.status,
        data,
      });

      if (response.ok) {
        toast.success('Inspection submitted successfully! The property manager has been notified.');
        setShowSubmitForm(false);
        setInspectionForm({
          notes: '',
          findings: [],
          images: [],
          completedDate: '',
          completedTime: '',
        });
        // Refresh inspections
        if (inspectorInfo.inspectorId) {
          fetchInspections(inspectorInfo.inspectorId);
        }
        // Clear selected inspection to show updated list
        setSelectedInspection(null);
      } else {
        console.error('Inspection submission failed:', data);
        toast.error(data.error || 'Failed to submit inspection. Please try again.');
      }
    } catch (error) {
      console.error('Error submitting inspection:', error);
      toast.error('An error occurred while submitting the inspection.');
    } finally {
      setSubmittingInspection(false);
    }
  };

  // Render Dashboard Tab
  const renderDashboardTab = () => {
    const upcomingInspections = inspections
      .filter((i) => i.status === 'pending' || i.status === 'scheduled')
      .sort((a, b) => {
        const dateA = new Date(`${a.scheduledDate}T${a.scheduledTime}`);
        const dateB = new Date(`${b.scheduledDate}T${b.scheduledTime}`);
        return dateA.getTime() - dateB.getTime();
      })
      .slice(0, 5);

    return (
      <div>
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-[#1a1a1a] mb-2">Dashboard Overview</h1>
          <p className="text-[#64748b] text-sm">Welcome back, {inspectorInfo.name}</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-lg border border-[#e2e8f0] p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm text-[#64748b]">Total Inspections</div>
              <div className="w-10 h-10 bg-[#eff6ff] rounded-lg flex items-center justify-center">
                <span className="text-xl">📋</span>
              </div>
            </div>
            <div className="text-2xl font-semibold text-[#1a1a1a]">{inspectorInfo.totalInspections}</div>
            <div className="text-xs text-[#64748b] mt-1">All time</div>
          </div>

          <div className="bg-white rounded-lg border border-[#e2e8f0] p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm text-[#64748b]">Completed</div>
              <div className="w-10 h-10 bg-[#dcfce7] rounded-lg flex items-center justify-center">
                <span className="text-xl">✅</span>
              </div>
            </div>
            <div className="text-2xl font-semibold text-[#1a1a1a]">{inspectorInfo.completedInspections}</div>
            <div className="text-xs text-[#64748b] mt-1">Successfully completed</div>
          </div>

          <div className="bg-white rounded-lg border border-[#e2e8f0] p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm text-[#64748b]">Pending</div>
              <div className="w-10 h-10 bg-[#fef3c7] rounded-lg flex items-center justify-center">
                <span className="text-xl">⏳</span>
              </div>
            </div>
            <div className="text-2xl font-semibold text-[#1a1a1a]">{inspectorInfo.pendingInspections}</div>
            <div className="text-xs text-[#64748b] mt-1">Awaiting action</div>
          </div>

          <div className="bg-white rounded-lg border border-[#e2e8f0] p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm text-[#64748b]">In Progress</div>
              <div className="w-10 h-10 bg-[#dbeafe] rounded-lg flex items-center justify-center">
                <span className="text-xl">🔄</span>
              </div>
            </div>
            <div className="text-2xl font-semibold text-[#1a1a1a]">{inspectorInfo.inProgressInspections}</div>
            <div className="text-xs text-[#64748b] mt-1">Currently active</div>
          </div>
        </div>

        {/* Inspector Info Card */}
        <div className="bg-white rounded-lg border border-[#e2e8f0] p-6 mb-6">
          <h2 className="text-lg font-semibold text-[#1a1a1a] mb-4">Inspector Information</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <div className="text-sm text-[#64748b] mb-1">Name</div>
              <div className="text-base font-medium text-[#1a1a1a]">{inspectorInfo.name}</div>
            </div>
            <div>
              <div className="text-sm text-[#64748b] mb-1">Agency</div>
              <div className="text-base font-medium text-[#1a1a1a]">{inspectorInfo.agency}</div>
            </div>
            <div>
              <div className="text-sm text-[#64748b] mb-1">Email</div>
              <div className="text-base font-medium text-[#1a1a1a]">{inspectorInfo.email}</div>
            </div>
            <div>
              <div className="text-sm text-[#64748b] mb-1">Phone</div>
              <div className="text-base font-medium text-[#1a1a1a]">{inspectorInfo.phone}</div>
            </div>
            <div>
              <div className="text-sm text-[#64748b] mb-1">Specialization</div>
              <div className="text-base font-medium text-[#1a1a1a]">{inspectorInfo.specialization}</div>
            </div>
            <div>
              <div className="text-sm text-[#64748b] mb-1">Certifications</div>
              <div className="text-base font-medium text-[#1a1a1a]">
                {inspectorInfo.certifications.join(', ')}
              </div>
            </div>
          </div>
        </div>

        {/* Upcoming Inspections */}
        <div className="bg-white rounded-lg border border-[#e2e8f0] p-6">
          <h2 className="text-lg font-semibold text-[#1a1a1a] mb-4">Upcoming Inspections</h2>
          {upcomingInspections.length > 0 ? (
            <div className="space-y-4">
              {upcomingInspections.map((inspection) => (
                <div
                  key={inspection.id}
                  className="border border-[#e2e8f0] rounded-lg p-4 hover:bg-[#f8fafc] transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-base font-semibold text-[#1a1a1a]">{inspection.propertyTitle}</h3>
                        <span
                          className={`px-2 py-1 rounded text-xs font-medium ${
                            inspection.status === 'pending'
                              ? 'bg-yellow-100 text-yellow-800'
                              : inspection.status === 'scheduled'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {inspection.status.charAt(0).toUpperCase() + inspection.status.slice(1)}
                        </span>
                      </div>
                      <p className="text-sm text-[#64748b] mb-2">{inspection.propertyAddress}</p>
                      <div className="flex items-center gap-4 text-xs text-[#64748b]">
                        <span>📅 {inspection.scheduledDate}</span>
                        <span>🕐 {inspection.scheduledTime}</span>
                        <span>🏢 {inspection.agency}</span>
                      </div>
                    </div>
                    <div className="ml-4">
                      <button
                        onClick={() => {
                          setSelectedInspection(inspection);
                          setActiveTab('inspections');
                        }}
                        className="text-sm text-[#2563eb] hover:text-[#1e40af] font-medium"
                      >
                        View Details →
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-[#64748b] text-sm">No upcoming inspections</p>
          )}
        </div>
      </div>
    );
  };

  // Render Inspections Tab
  const renderInspectionsTab = () => {
    const inspectionToShow = selectedInspection || filteredInspections[0];

    return (
      <div>
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-[#1a1a1a] mb-2">Inspections</h1>
          <p className="text-[#64748b] text-sm">Manage and view all your inspection assignments</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Inspections List */}
          <div className="lg:col-span-1">
            {/* Status Filter */}
            <div className="bg-white rounded-lg border border-[#e2e8f0] p-4 mb-4">
              <h3 className="text-sm font-semibold text-[#1a1a1a] mb-3">Filter by Status</h3>
              <div className="space-y-2">
                {[
                  { value: 'all', label: 'All Inspections', count: statusCounts.all },
                  { value: 'pending', label: 'Pending', count: statusCounts.pending },
                  { value: 'scheduled', label: 'Scheduled', count: statusCounts.scheduled },
                  { value: 'in-progress', label: 'In Progress', count: statusCounts['in-progress'] },
                  { value: 'completed', label: 'Completed', count: statusCounts.completed },
                  { value: 'cancelled', label: 'Cancelled', count: statusCounts.cancelled },
                ].map((filter) => (
                  <button
                    key={filter.value}
                    onClick={() => {
                      setSelectedStatus(filter.value);
                      setSelectedInspection(null);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                      selectedStatus === filter.value
                        ? 'bg-[#2563eb] text-white'
                        : 'bg-[#f8fafc] text-[#1a1a1a] hover:bg-[#e2e8f0]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span>{filter.label}</span>
                      <span
                        className={`px-2 py-0.5 rounded text-xs ${
                          selectedStatus === filter.value
                            ? 'bg-white/20 text-white'
                            : 'bg-[#e2e8f0] text-[#64748b]'
                        }`}
                      >
                        {filter.count}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Inspections List */}
            <div className="bg-white rounded-lg border border-[#e2e8f0] p-4">
              <h3 className="text-sm font-semibold text-[#1a1a1a] mb-3">Inspections List</h3>
              <div className="space-y-2 max-h-[600px] overflow-y-auto">
                {filteredInspections.length > 0 ? (
                  filteredInspections.map((inspection) => (
                    <button
                      key={inspection.id}
                      onClick={() => setSelectedInspection(inspection)}
                      className={`w-full text-left p-3 rounded-lg border transition-colors ${
                        selectedInspection?.id === inspection.id
                          ? 'border-[#2563eb] bg-[#eff6ff]'
                          : 'border-[#e2e8f0] hover:bg-[#f8fafc]'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <div className="text-sm font-medium text-[#1a1a1a] mb-1">
                            {inspection.propertyTitle}
                          </div>
                          <div className="text-xs text-[#64748b] mb-2">{inspection.propertyAddress}</div>
                          <div className="flex items-center gap-2 mb-2">
                            <span
                              className={`px-2 py-0.5 rounded text-xs font-medium ${
                                inspection.status === 'pending'
                                  ? 'bg-yellow-100 text-yellow-800'
                                  : inspection.status === 'scheduled'
                                  ? 'bg-blue-100 text-blue-800'
                                  : inspection.status === 'in-progress'
                                  ? 'bg-purple-100 text-purple-800'
                                  : inspection.status === 'completed'
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-gray-100 text-gray-800'
                              }`}
                            >
                              {inspection.status.charAt(0).toUpperCase() + inspection.status.slice(1)}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded text-xs font-medium ${
                                inspection.priority === 'urgent'
                                  ? 'bg-red-100 text-red-800'
                                  : inspection.priority === 'high'
                                  ? 'bg-orange-100 text-orange-800'
                                  : inspection.priority === 'normal'
                                  ? 'bg-blue-100 text-blue-800'
                                  : 'bg-gray-100 text-gray-800'
                              }`}
                            >
                              {inspection.priority.charAt(0).toUpperCase() + inspection.priority.slice(1)}
                            </span>
                          </div>
                          <div className="text-xs text-[#64748b]">
                            {inspection.scheduledDate} at {inspection.scheduledTime}
                          </div>
                        </div>
                      </div>
                    </button>
                  ))
                ) : (
                  <p className="text-sm text-[#64748b] text-center py-4">No inspections found</p>
                )}
              </div>
            </div>
          </div>

          {/* Inspection Details */}
          <div className="lg:col-span-2">
            {loadingInspections ? (
              <div className="bg-white rounded-lg border border-[#e2e8f0] p-8 text-center">
                <p className="text-[#64748b]">Loading inspections...</p>
              </div>
            ) : inspectionToShow ? (
              <div className="bg-white rounded-lg border border-[#e2e8f0] p-6">
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <h2 className="text-xl font-semibold text-[#1a1a1a] mb-2">
                      {inspectionToShow.propertyTitle}
                    </h2>
                    <p className="text-sm text-[#64748b]">{inspectionToShow.propertyAddress}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-3 py-1 rounded text-sm font-medium ${
                        inspectionToShow.status === 'pending'
                          ? 'bg-yellow-100 text-yellow-800'
                          : inspectionToShow.status === 'scheduled'
                          ? 'bg-blue-100 text-blue-800'
                          : inspectionToShow.status === 'in-progress'
                          ? 'bg-purple-100 text-purple-800'
                          : inspectionToShow.status === 'completed'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {inspectionToShow.status.charAt(0).toUpperCase() + inspectionToShow.status.slice(1)}
                    </span>
                    <span
                      className={`px-3 py-1 rounded text-sm font-medium ${
                        inspectionToShow.priority === 'urgent'
                          ? 'bg-red-100 text-red-800'
                          : inspectionToShow.priority === 'high'
                          ? 'bg-orange-100 text-orange-800'
                          : inspectionToShow.priority === 'normal'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {inspectionToShow.priority.charAt(0).toUpperCase() + inspectionToShow.priority.slice(1)} Priority
                    </span>
                  </div>
                </div>

                {/* Inspection Information */}
                <div className="grid md:grid-cols-2 gap-6 mb-6">
                  <div>
                    <h3 className="text-sm font-semibold text-[#1a1a1a] mb-3">Inspection Details</h3>
                    <div className="space-y-3">
                      <div>
                        <div className="text-xs text-[#64748b] mb-1">Inspection Type</div>
                        <div className="text-sm font-medium text-[#1a1a1a]">{inspectionToShow.inspectionType}</div>
                      </div>
                      <div>
                        <div className="text-xs text-[#64748b] mb-1">Scheduled Date</div>
                        <div className="text-sm font-medium text-[#1a1a1a]">{inspectionToShow.scheduledDate}</div>
                      </div>
                      <div>
                        <div className="text-xs text-[#64748b] mb-1">Scheduled Time</div>
                        <div className="text-sm font-medium text-[#1a1a1a]">{inspectionToShow.scheduledTime}</div>
                      </div>
                      {inspectionToShow.completedDate && (
                        <div>
                          <div className="text-xs text-[#64748b] mb-1">Completed Date</div>
                          <div className="text-sm font-medium text-[#1a1a1a]">
                            {inspectionToShow.completedDate} at {inspectionToShow.completedTime}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-[#1a1a1a] mb-3">Contact Information</h3>
                    <div className="space-y-3">
                      <div>
                        <div className="text-xs text-[#64748b] mb-1">Property Manager</div>
                        <div className="text-sm font-medium text-[#1a1a1a]">{inspectionToShow.propertyManager}</div>
                      </div>
                      <div>
                        <div className="text-xs text-[#64748b] mb-1">Agency</div>
                        <div className="text-sm font-medium text-[#1a1a1a]">{inspectionToShow.agency}</div>
                      </div>
                      <div>
                        <div className="text-xs text-[#64748b] mb-1">Agency Email</div>
                        <div className="text-sm font-medium text-[#1a1a1a]">{inspectionToShow.agencyEmail}</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Notes */}
                <div className="mb-6">
                  <h3 className="text-sm font-semibold text-[#1a1a1a] mb-2">Notes</h3>
                  <div className="bg-[#f8fafc] rounded-lg border border-[#e2e8f0] p-4">
                    <p className="text-sm text-[#1a1a1a]">{inspectionToShow.notes}</p>
                  </div>
                </div>

                {/* Findings */}
                {inspectionToShow.findings && (
                  <div className="mb-6">
                    <h3 className="text-sm font-semibold text-[#1a1a1a] mb-2">Inspection Findings</h3>
                    <div className="bg-[#f0fdf4] rounded-lg border border-[#86efac] p-4">
                      {(() => {
                        try {
                          const findings = typeof inspectionToShow.findings === 'string' 
                            ? JSON.parse(inspectionToShow.findings) 
                            : inspectionToShow.findings;
                          
                          if (Array.isArray(findings)) {
                            return (
                              <div className="space-y-2">
                                {findings.map((finding: any, idx: number) => (
                                  <div key={idx} className="p-2 bg-white rounded border border-green-200">
                                    <div className="flex items-center justify-between mb-1">
                                      <span className="text-sm font-medium text-[#1a1a1a]">{finding.category}</span>
                                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                                        finding.status === 'pass' 
                                          ? 'bg-green-100 text-green-800'
                                          : finding.status === 'fail'
                                          ? 'bg-red-100 text-red-800'
                                          : 'bg-yellow-100 text-yellow-800'
                                      }`}>
                                        {finding.status === 'needs-attention' ? 'Needs Attention' : finding.status.charAt(0).toUpperCase() + finding.status.slice(1)}
                                      </span>
                                    </div>
                                    {finding.notes && (
                                      <p className="text-xs text-[#64748b] mt-1">{finding.notes}</p>
                                    )}
                                  </div>
                                ))}
                              </div>
                            );
                          }
                        } catch (e) {
                          // If parsing fails, show as plain text
                        }
                        return <p className="text-sm text-[#1a1a1a]">{typeof inspectionToShow.findings === 'string' ? inspectionToShow.findings : JSON.stringify(inspectionToShow.findings)}</p>;
                      })()}
                    </div>
                  </div>
                )}

                {/* Images */}
                {inspectionToShow.images && inspectionToShow.images.length > 0 && (
                  <div className="mb-6">
                    <h3 className="text-sm font-semibold text-[#1a1a1a] mb-3">Inspection Images</h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {inspectionToShow.images.map((image, index) => (
                        <div
                          key={index}
                          className="relative aspect-square rounded-lg overflow-hidden border border-[#e2e8f0]"
                        >
                          <img
                            src={image}
                            alt={`Inspection image ${index + 1}`}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Report Link */}
                {inspectionToShow.reportUrl && (
                  <div className="mb-6">
                    <a
                      href={inspectionToShow.reportUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-[#2563eb] hover:text-[#1e40af] font-medium text-sm"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                        />
                      </svg>
                      View Inspection Report
                    </a>
                  </div>
                )}

                {/* Submit Inspection Form */}
                {inspectionToShow.status !== 'completed' && inspectionToShow.status !== 'cancelled' && (
                  <div className="mt-6 pt-6 border-t border-[#e2e8f0]">
                    {!showSubmitForm ? (
                      <button
                        onClick={() => setShowSubmitForm(true)}
                        className="w-full px-5 py-3 bg-[#2563eb] text-white rounded-lg hover:bg-[#1e40af] transition-colors font-medium text-sm"
                      >
                        Submit Inspection Report
                      </button>
                    ) : (
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-[#1a1a1a] mb-4">Submit Inspection Report</h3>
                        
                        <div>
                          <label className="block text-sm font-medium text-[#1a1a1a] mb-1">
                            Inspection Notes *
                          </label>
                          <textarea
                            value={inspectionForm.notes}
                            onChange={(e) => setInspectionForm({ ...inspectionForm, notes: e.target.value })}
                            rows={4}
                            required
                            className="w-full px-3 py-2 text-sm border border-[#e2e8f0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563eb]"
                            placeholder="Enter detailed inspection notes and findings..."
                          />
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-[#1a1a1a] mb-1">
                              Completion Date *
                            </label>
                            <input
                              type="date"
                              value={inspectionForm.completedDate}
                              onChange={(e) => setInspectionForm({ ...inspectionForm, completedDate: e.target.value })}
                              required
                              className="w-full px-3 py-2 text-sm border border-[#e2e8f0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563eb]"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-[#1a1a1a] mb-1">
                              Completion Time *
                            </label>
                            <input
                              type="time"
                              value={inspectionForm.completedTime}
                              onChange={(e) => setInspectionForm({ ...inspectionForm, completedTime: e.target.value })}
                              required
                              className="w-full px-3 py-2 text-sm border border-[#e2e8f0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563eb]"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-[#1a1a1a] mb-2">
                            Inspection Findings {inspectionToShow.focusAreas && '(Selected Fields Only)'}
                          </label>
                          <div className="space-y-2">
                            {(() => {
                              // Get all possible categories
                              const allCategories = ['Structural Integrity', 'Electrical Systems', 'Plumbing', 'HVAC Systems', 'Roof & Exterior', 'Interior Condition', 'Safety Features', 'Appliances', 'Foundation', 'Windows & Doors'];
                              
                              // If focusAreas is set, only show selected categories
                              let categoriesToShow = allCategories;
                              if (inspectionToShow.focusAreas) {
                                try {
                                  const focusAreasArray = typeof inspectionToShow.focusAreas === 'string' 
                                    ? JSON.parse(inspectionToShow.focusAreas) 
                                    : inspectionToShow.focusAreas;
                                  if (Array.isArray(focusAreasArray) && focusAreasArray.length > 0) {
                                    categoriesToShow = focusAreasArray;
                                  }
                                } catch (e) {
                                  console.error('Error parsing focusAreas:', e);
                                }
                              }
                              
                              return categoriesToShow.map((category) => {
                                const finding = inspectionForm.findings.find(f => f.category === category);
                                return (
                                  <div key={category} className="flex items-center gap-3 p-2 border border-[#e2e8f0] rounded-lg">
                                    <div className="flex-1 text-sm text-[#1a1a1a]">{category}</div>
                                    <select
                                      value={finding?.status || ''}
                                      onChange={(e) => {
                                        const newFindings = [...inspectionForm.findings];
                                        const index = newFindings.findIndex(f => f.category === category);
                                        if (e.target.value) {
                                          if (index >= 0) {
                                            newFindings[index] = { ...newFindings[index], status: e.target.value as any };
                                          } else {
                                            newFindings.push({ category, status: e.target.value as any, notes: '' });
                                          }
                                        } else {
                                          if (index >= 0) {
                                            newFindings.splice(index, 1);
                                          }
                                        }
                                        setInspectionForm({ ...inspectionForm, findings: newFindings });
                                      }}
                                      className="px-3 py-1 text-sm border border-[#e2e8f0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563eb] bg-white"
                                    >
                                      <option value="">Not Checked</option>
                                      <option value="pass">Pass</option>
                                      <option value="fail">Fail</option>
                                      <option value="needs-attention">Needs Attention</option>
                                    </select>
                                    {finding && (
                                      <input
                                        type="text"
                                        value={finding.notes}
                                        onChange={(e) => {
                                          const newFindings = [...inspectionForm.findings];
                                          const index = newFindings.findIndex(f => f.category === category);
                                          if (index >= 0) {
                                            newFindings[index] = { ...newFindings[index], notes: e.target.value };
                                            setInspectionForm({ ...inspectionForm, findings: newFindings });
                                          }
                                        }}
                                        placeholder="Notes..."
                                        className="flex-1 px-2 py-1 text-xs border border-[#e2e8f0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563eb]"
                                      />
                                    )}
                                  </div>
                                );
                              });
                            })()}
                          </div>
                        </div>

                        <div className="flex items-center gap-3 pt-4 border-t border-[#e2e8f0]">
                          <button
                            onClick={handleSubmitInspection}
                            disabled={submittingInspection || !inspectionForm.notes || !inspectionForm.completedDate || !inspectionForm.completedTime}
                            className="px-5 py-2 bg-[#2563eb] text-white rounded-lg hover:bg-[#1e40af] transition-colors font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {submittingInspection ? 'Submitting...' : 'Submit Inspection'}
                          </button>
                          <button
                            onClick={() => {
                              setShowSubmitForm(false);
                              setInspectionForm({
                                notes: '',
                                findings: [],
                                images: [],
                                completedDate: '',
                                completedTime: '',
                              });
                            }}
                            className="px-5 py-2 border border-[#e2e8f0] text-[#1a1a1a] rounded-lg hover:bg-[#f8fafc] transition-colors font-medium text-sm"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white rounded-lg border border-[#e2e8f0] p-12 text-center">
                <p className="text-[#64748b]">Select an inspection to view details</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  // Render Activity Logs Tab
  const renderActivityLogsTab = () => {
    return (
      <div>
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-[#1a1a1a] mb-2">
            Activity Logs
          </h1>
          <p className="text-[#64748b] text-sm">
            View all activities and actions you've performed
          </p>
        </div>

        {loadingActivities ? (
          <div className="bg-white rounded-lg border border-[#e2e8f0] p-8 text-center">
            <p className="text-[#64748b]">Loading activities...</p>
          </div>
        ) : activities.length > 0 ? (
          <div className="bg-white rounded-lg border border-[#e2e8f0] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-[#f8fafc] border-b border-[#e2e8f0]">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-[#64748b] uppercase tracking-wider">Date & Time</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-[#64748b] uppercase tracking-wider">Activity</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-[#64748b] uppercase tracking-wider">Type</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2e8f0]">
                  {activities.map((activity) => (
                    <tr key={activity.id} className="hover:bg-[#f8fafc] transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-[#64748b]">
                        {new Date(activity.createdAt).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-sm text-[#1a1a1a]">
                        {activity.description}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-2 py-1 text-xs font-medium rounded-full bg-[#eff6ff] text-[#2563eb]">
                          {activity.type.replace(/_/g, ' ')}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-lg border border-[#e2e8f0] p-8 text-center">
            <p className="text-[#64748b]">No activities found</p>
          </div>
        )}
      </div>
    );
  };

  const handlePasswordReset = async () => {
    if (!inspectorInfo.userId) {
      toast.error('User information not found. Please log in again.');
      return;
    }

    const confirmed = window.confirm(
      'Are you sure you want to reset your password? A new password will be sent to your email.'
    );

    if (!confirmed) return;

    setIsResettingPassword(true);
    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId: inspectorInfo.userId }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to reset password');
      }

      if (data.emailSent) {
        toast.success('Password reset successfully! Check your email for the new password.');
      } else {
        toast.warning('Password was reset but email delivery failed. Please contact support.');
      }
    } catch (error) {
      console.error('Password reset error:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to reset password');
    } finally {
      setIsResettingPassword(false);
    }
  };

  const renderSettingsTab = () => {
    return (
      <div>
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-[#1a1a1a] mb-2">Settings</h1>
          <p className="text-[#64748b] text-sm">Manage your account settings and preferences</p>
        </div>

        {/* Profile Section */}
        <div className="bg-white rounded-lg border border-[#e2e8f0] mb-6">
          <div className="p-6 border-b border-[#e2e8f0]">
            <h2 className="text-lg font-semibold text-[#1a1a1a]">Profile Information</h2>
            <p className="text-sm text-[#64748b] mt-1">Your account details</p>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-[#374151] mb-1">Full Name</label>
                <div className="px-4 py-3 bg-[#f8fafc] rounded-lg border border-[#e2e8f0] text-[#1a1a1a]">
                  {inspectorInfo.name}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#374151] mb-1">Email Address</label>
                <div className="px-4 py-3 bg-[#f8fafc] rounded-lg border border-[#e2e8f0] text-[#1a1a1a]">
                  {inspectorInfo.email}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#374151] mb-1">Phone</label>
                <div className="px-4 py-3 bg-[#f8fafc] rounded-lg border border-[#e2e8f0] text-[#1a1a1a]">
                  {inspectorInfo.phone || 'Not provided'}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#374151] mb-1">Agency</label>
                <div className="px-4 py-3 bg-[#f8fafc] rounded-lg border border-[#e2e8f0] text-[#1a1a1a]">
                  {inspectorInfo.agency}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#374151] mb-1">Specialization</label>
                <div className="px-4 py-3 bg-[#f8fafc] rounded-lg border border-[#e2e8f0] text-[#1a1a1a]">
                  {inspectorInfo.specialization || 'General Inspector'}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#374151] mb-1">Role</label>
                <div className="px-4 py-3 bg-[#f8fafc] rounded-lg border border-[#e2e8f0]">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Inspector
                  </span>
                </div>
              </div>
            </div>
            {inspectorInfo.certifications.length > 0 && (
              <div className="mt-6">
                <label className="block text-sm font-medium text-[#374151] mb-2">Certifications</label>
                <div className="flex flex-wrap gap-2">
                  {inspectorInfo.certifications.map((cert, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                    >
                      {cert}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Security Section */}
        <div className="bg-white rounded-lg border border-[#e2e8f0]">
          <div className="p-6 border-b border-[#e2e8f0]">
            <h2 className="text-lg font-semibold text-[#1a1a1a]">Security</h2>
            <p className="text-sm text-[#64748b] mt-1">Manage your account security</p>
          </div>
          <div className="p-6">
            <div className="flex items-start justify-between p-4 bg-[#f8fafc] rounded-lg border border-[#e2e8f0]">
              <div>
                <h3 className="font-medium text-[#1a1a1a]">Password</h3>
                <p className="text-sm text-[#64748b] mt-1">
                  Reset your password. A new password will be generated and sent to your email.
                </p>
              </div>
              <button
                onClick={handlePasswordReset}
                disabled={isResettingPassword}
                className="px-4 py-2 bg-[#2563eb] text-white rounded-lg hover:bg-[#1e40af] transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {isResettingPassword ? (
                  <>
                    <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Resetting...
                  </>
                ) : (
                  <>
                    <span>🔐</span>
                    Reset Password
                  </>
                )}
              </button>
            </div>

            <div className="mt-4 p-4 bg-amber-50 rounded-lg border border-amber-200">
              <div className="flex items-start gap-3">
                <span className="text-amber-600 text-lg">⚠️</span>
                <div>
                  <h4 className="font-medium text-amber-800">Important Security Notice</h4>
                  <p className="text-sm text-amber-700 mt-1">
                    When you reset your password, you will be sent a new randomly generated password via email.
                    You will need to use this new password to log in. Make sure you have access to your email before resetting.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Render content based on active tab
  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return renderDashboardTab();
      case 'inspections':
        return renderInspectionsTab();
      case 'activity-logs':
        return renderActivityLogsTab();
      case 'settings':
        return renderSettingsTab();
      default:
        return renderDashboardTab();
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
              {inspectorInfo.name}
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
            Inspector
          </p>
          <p className={`text-xs text-gray-500 mt-1 ${!sidebarOpen && 'hidden'}`}>
            {inspectorInfo.agency}
          </p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setSelectedInspection(null);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                activeTab === item.id
                  ? 'bg-[#1e293b] text-white'
                  : 'text-gray-300 hover:bg-[#1e293b] hover:text-white'
              }`}
            >
              <span className="text-xl">{item.icon}</span>
              <span className={`${!sidebarOpen && 'hidden'}`}>{item.name}</span>
            </button>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-[#1e293b]">
          <div className={`text-xs text-gray-400 ${!sidebarOpen && 'hidden'}`}>
            <div>Inspector ID: INV-{inspectorInfo.name.split(' ')[0].toUpperCase()}</div>
            <div className="mt-1">{inspectorInfo.specialization}</div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Top Navigation Bar */}
        <header className="bg-white border-b border-[#e2e8f0] px-6 py-4 sticky top-0 z-40">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <h2 className="text-lg font-semibold text-[#1a1a1a]">
                {activeTab === 'dashboard' ? 'Dashboard' : activeTab === 'inspections' ? 'Inspections' : activeTab === 'activity-logs' ? 'Activity Logs' : 'Dashboard'}
              </h2>
              <div className="h-6 w-px bg-[#e2e8f0]"></div>
              <div className="flex items-center gap-4">
                <Link href="/" className="text-[#64748b] hover:text-[#2563eb] text-sm font-medium transition-colors">
                  Home
                </Link>
                <Link href="/properties" className="text-[#64748b] hover:text-[#2563eb] text-sm font-medium transition-colors">
                  Browse Properties
                </Link>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-sm text-[#64748b]">
                {inspectorInfo.agency}
              </div>
              <div className="h-6 w-px bg-[#e2e8f0]"></div>
              <div className="text-sm text-[#64748b]">{inspectorInfo.name}</div>
              <button
                onClick={() => {
                  localStorage.removeItem('user');
                  window.location.href = '/login';
                }}
                className="text-sm text-[#64748b] hover:text-[#1a1a1a] transition-colors"
              >
                Sign Out
              </button>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 p-6 overflow-y-auto">
          {renderContent()}
        </main>
      </div>

      {/* Welcome Popup */}
      {showWelcomePopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full mx-4 transform transition-all duration-300 animate-scale-in">
            <div className="text-center">
              {/* Welcome Icon */}
              <div className="w-20 h-20 bg-gradient-to-br from-[#2563eb] to-[#1e40af] rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
                <svg
                  className="w-10 h-10 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              
              {/* Welcome Message */}
              <h2 className="text-3xl font-bold text-[#1a1a1a] mb-2">
                Welcome! 🎉
              </h2>
              <p className="text-lg text-[#64748b] mb-6">
                Welcome back, <span className="font-semibold text-[#2563eb]">{inspectorInfo.name}</span>
              </p>
              <p className="text-sm text-[#64748b] mb-6">
                You're inspecting properties for <span className="font-semibold text-[#2563eb]">{inspectorInfo.agency}</span>. Ready to get started?
              </p>
              {inspectorInfo.specialization && (
                <p className="text-xs text-[#64748b] mb-6 italic">
                  Specialization: {inspectorInfo.specialization}
                </p>
              )}
              
              {/* Close Button */}
              <button
                onClick={() => setShowWelcomePopup(false)}
                className="w-full bg-[#2563eb] text-white px-6 py-3 rounded-lg hover:bg-[#1e40af] transition-colors font-medium"
              >
                Get Started
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}



