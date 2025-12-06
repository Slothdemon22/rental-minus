'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';

interface Property {
  id: string;
  title: string;
  description?: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  price: number;
  bedrooms: number;
  bathrooms: number;
  squareFeet?: number;
  propertyType: string;
  status: 'AVAILABLE' | 'RENTED' | 'PENDING' | 'INACTIVE' | 'INSPECTION_PENDING' | 'MAINTENANCE' | 'RESERVED';
  yearBuilt?: number;
  parking?: string;
  petFriendly: boolean;
  images?: Array<{ id: string; url: string; order: number }>;
  rentedBy?: {
    name: string;
    email: string;
  } | null;
  rentedAt?: string;
}

const PROPERTY_STATUSES = [
  { value: 'AVAILABLE', label: 'Available for Rent', color: 'bg-green-100 text-green-800 border-green-200' },
  { value: 'RENTED', label: 'Rented', color: 'bg-blue-100 text-blue-800 border-blue-200' },
  { value: 'PENDING', label: 'Pending', color: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
  { value: 'INSPECTION_PENDING', label: 'Inspection Pending', color: 'bg-orange-100 text-orange-800 border-orange-200' },
  { value: 'MAINTENANCE', label: 'Under Maintenance', color: 'bg-purple-100 text-purple-800 border-purple-200' },
  { value: 'RESERVED', label: 'Reserved', color: 'bg-pink-100 text-pink-800 border-pink-200' },
  { value: 'INACTIVE', label: 'Inactive', color: 'bg-gray-100 text-gray-800 border-gray-200' },
];

interface Inspector {
  id: string;
  name: string;
  email: string;
  phone: string;
  specialization: string;
  certifications: string[];
}

const dummyProperties: Property[] = [
  {
    id: '1',
    title: 'Luxury Downtown Apartment',
    address: '123 Main Street, New York, NY',
    price: 2500,
    status: 'active',
  },
  {
    id: '2',
    title: 'Modern Studio Apartment',
    address: '456 Oak Avenue, Los Angeles, CA',
    price: 1800,
    status: 'active',
  },
  {
    id: '3',
    title: 'Spacious Family Home',
    address: '789 Pine Road, Chicago, IL',
    price: 3200,
    status: 'active',
  },
  {
    id: '4',
    title: 'Cozy Townhouse',
    address: '654 Maple Drive, Seattle, WA',
    price: 2800,
    status: 'active',
  },
  {
    id: '5',
    title: 'Beachfront Condo',
    address: '321 Ocean Drive, Miami, FL',
    price: 3500,
    status: 'active',
  },
];

const dummyInspectors: Inspector[] = [
  {
    id: '1',
    name: 'Robert Anderson',
    email: 'robert.anderson@inspect.com',
    phone: '+1 (555) 777-8888',
    specialization: 'Residential Properties',
    certifications: ['Certified Home Inspector', 'Structural Assessment'],
  },
  {
    id: '2',
    name: 'Lisa Martinez',
    email: 'lisa.martinez@inspect.com',
    phone: '+1 (555) 999-0000',
    specialization: 'Multi-Unit Buildings',
    certifications: ['Commercial Inspector', 'Electrical Systems'],
  },
  {
    id: '3',
    name: 'David Wilson',
    email: 'david.wilson@inspect.com',
    phone: '+1 (555) 555-6666',
    specialization: 'Single Family Homes',
    certifications: ['Home Inspector', 'HVAC Specialist'],
  },
  {
    id: '4',
    name: 'Jennifer Taylor',
    email: 'jennifer.taylor@inspect.com',
    phone: '+1 (555) 111-3333',
    specialization: 'Luxury Properties',
    certifications: ['Premium Inspector', 'Building Code Expert'],
  },
  {
    id: '5',
    name: 'Michael Thompson',
    email: 'michael.thompson@inspect.com',
    phone: '+1 (555) 444-7777',
    specialization: 'Commercial & Residential',
    certifications: ['Master Inspector', 'Code Compliance Expert'],
  },
];

type Tab = 'dashboard' | 'create-inspection' | 'my-inspections' | 'properties' | 'activity-logs' | 'settings';

export default function ManagerDashboard() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showWelcomePopup, setShowWelcomePopup] = useState(false);
  const [managerInfo, setManagerInfo] = useState({
    name: 'Loading...',
    email: '',
    phone: '',
    agency: 'Loading...',
    agencyEmail: '',
    propertiesManaged: 0,
    managerId: '',
    userId: '',
  });
  const [isResettingPassword, setIsResettingPassword] = useState(false);

  // Load user data from localStorage
  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      try {
        const user = JSON.parse(userData);
        
        // Check if user is authorized (must be MANAGER with propertyManager)
        if (user.role !== 'MANAGER' || !user.propertyManager) {
          toast.error('You do not have access to this dashboard. Redirecting to home...');
          setTimeout(() => {
            window.location.href = '/';
          }, 1500);
          return;
        }
        
        const managerName = user.name || 'Property Manager';
        const agencyName = user.propertyManager?.agency?.name || 'Agency';
        
        setManagerInfo({
          name: managerName,
          email: user.email || '',
          phone: user.phone || '',
          agency: agencyName,
          agencyEmail: user.propertyManager?.agency?.email || '',
          propertiesManaged: 0, // This would come from API in real app
          managerId: user.propertyManager?.id || '',
          userId: user.id || '',
        });

        // Show welcome popup
        setShowWelcomePopup(true);
        
        // Auto-dismiss after 5 seconds
        const timer = setTimeout(() => {
          setShowWelcomePopup(false);
        }, 5000);
        
        // Load activities
        if (user.propertyManager?.id) {
          fetchActivities(user.propertyManager.id);
        }
        
        return () => clearTimeout(timer);
      } catch (error) {
        console.error('Error parsing user data:', error);
      }
    } else {
      // Redirect to login if no user data
      window.location.href = '/login';
    }
  }, []);

  // Inspection Form State
  const [inspectionForm, setInspectionForm] = useState({
    propertyId: '',
    inspectorId: '',
    scheduledDate: '',
    scheduledTime: '',
    inspectionType: 'routine',
    priority: 'normal',
    notes: '',
    focusAreas: [] as string[],
  });

  const [properties, setProperties] = useState<Property[]>([]);
  const [loadingProperties, setLoadingProperties] = useState(false);
  const [inspectors, setInspectors] = useState<Inspector[]>([]);
  const [loadingInspectors, setLoadingInspectors] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [isEditingProperty, setIsEditingProperty] = useState(false);
  const [propertyForm, setPropertyForm] = useState({
    title: '',
    description: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    price: '',
    bedrooms: '',
    bathrooms: '',
    squareFeet: '',
    propertyType: 'apartment',
    yearBuilt: '',
    status: 'AVAILABLE' as 'AVAILABLE' | 'RENTED' | 'PENDING' | 'INACTIVE',
    parking: '',
    petFriendly: false,
  });
  const [submittingInspection, setSubmittingInspection] = useState(false);
  const [inspections, setInspections] = useState<any[]>([]);
  const [loadingInspections, setLoadingInspections] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedInspection, setSelectedInspection] = useState<any | null>(null);

  const navItems = [
    { name: 'Create Inspection', id: 'create-inspection' as Tab, icon: '➕' },
    { name: 'Dashboard', id: 'dashboard' as Tab, icon: '📊' },
    { name: 'Inspections', id: 'my-inspections' as Tab, icon: '📋' },
    { name: 'Properties', id: 'properties' as Tab, icon: '🏠' },
    { name: 'Settings', id: 'settings' as Tab, icon: '⚙️' },
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setInspectionForm({
      ...inspectionForm,
      [name]: value,
    });
  };

  // Fetch properties when properties tab is active
  useEffect(() => {
    if (activeTab === 'properties' && managerInfo.managerId) {
      fetchProperties();
    }
  }, [activeTab, managerInfo.managerId]);

  // Fetch inspectors when create inspection tab is active
  useEffect(() => {
    if (activeTab === 'create-inspection' && managerInfo.managerId) {
      fetchInspectors();
      fetchProperties(); // Also fetch properties for the dropdown
    }
  }, [activeTab, managerInfo.managerId]);

  // Fetch inspections when inspections tab is active or status filter changes
  useEffect(() => {
    if (activeTab === 'my-inspections' && managerInfo.managerId) {
      fetchInspections();
    }
  }, [activeTab, managerInfo.managerId, selectedStatus]);

  // Fetch properties and inspections when dashboard tab is active
  useEffect(() => {
    if (activeTab === 'dashboard' && managerInfo.managerId) {
      fetchProperties();
      fetchInspections();
    }
  }, [activeTab, managerInfo.managerId]);

  const fetchInspections = async () => {
    if (!managerInfo.managerId) return;

    setLoadingInspections(true);
    try {
      const statusParam = selectedStatus !== 'all' ? `&status=${selectedStatus}` : '';
      const response = await fetch(`/api/manager/inspections?managerId=${managerInfo.managerId}${statusParam}`);
      const data = await response.json();

      if (response.ok) {
        setInspections(data.inspections || []);
      } else {
        console.error('Error fetching inspections:', data.error);
        setInspections([]);
      }
    } catch (error) {
      console.error('Error fetching inspections:', error);
      setInspections([]);
    } finally {
      setLoadingInspections(false);
    }
  };

  const fetchActivities = async (managerId: string) => {
    setLoadingActivities(true);
    try {
      const response = await fetch(`/api/activities?managerId=${managerId}&limit=50`);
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

  const fetchProperties = async () => {
    if (!managerInfo.managerId) return;
    
    setLoadingProperties(true);
    try {
      const response = await fetch(`/api/manager/properties?managerId=${managerInfo.managerId}`);
      const data = await response.json();
      
      if (response.ok) {
        setProperties(data.properties || []);
        setManagerInfo(prev => ({
          ...prev,
          propertiesManaged: data.properties?.length || 0,
        }));
      } else {
        console.error('Error fetching properties:', data.error);
      }
    } catch (error) {
      console.error('Error fetching properties:', error);
    } finally {
      setLoadingProperties(false);
    }
  };

  const fetchInspectors = async () => {
    if (!managerInfo.managerId) return;
    
    setLoadingInspectors(true);
    try {
      const response = await fetch(`/api/manager/inspectors?managerId=${managerInfo.managerId}`);
      const data = await response.json();
      
      if (response.ok) {
        setInspectors(data.inspectors || []);
      } else {
        console.error('Error fetching inspectors:', data.error);
      }
    } catch (error) {
      console.error('Error fetching inspectors:', error);
    } finally {
      setLoadingInspectors(false);
    }
  };

  const fetchPropertyDetails = async (propertyId: string) => {
    if (!managerInfo.managerId) return;
    
    try {
      const response = await fetch(`/api/manager/properties/${propertyId}?managerId=${managerInfo.managerId}`);
      const data = await response.json();
      
      if (response.ok && data.property) {
        setSelectedProperty(data.property);
        setPropertyForm({
          title: data.property.title || '',
          description: data.property.description || '',
          address: data.property.address || '',
          city: data.property.city || '',
          state: data.property.state || '',
          zipCode: data.property.zipCode || '',
          price: data.property.price ? String(data.property.price) : '',
          bedrooms: data.property.bedrooms ? String(data.property.bedrooms) : '',
          bathrooms: data.property.bathrooms ? String(data.property.bathrooms) : '',
          squareFeet: data.property.squareFeet ? String(data.property.squareFeet) : '',
          propertyType: data.property.propertyType || 'apartment',
          yearBuilt: data.property.yearBuilt ? String(data.property.yearBuilt) : '',
          status: data.property.status,
          parking: data.property.parking || '',
          petFriendly: data.property.petFriendly || false,
        });
        setIsEditingProperty(false);
      } else {
        console.error('Error fetching property details:', data.error);
        toast.error('Failed to load property details');
      }
    } catch (error) {
      console.error('Error fetching property details:', error);
      toast.error('Failed to load property details');
    }
  };

  const handleFocusAreaToggle = (area: string) => {
    setInspectionForm({
      ...inspectionForm,
      focusAreas: inspectionForm.focusAreas.includes(area)
        ? inspectionForm.focusAreas.filter((a) => a !== area)
        : [...inspectionForm.focusAreas, area],
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingInspection(true);

    try {
      const response = await fetch('/api/manager/inspections', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...inspectionForm,
          managerId: managerInfo.managerId,
        }),
      });

      let data;
      try {
        const text = await response.text();
        data = text ? JSON.parse(text) : {};
      } catch (parseError) {
        console.error('Error parsing response:', parseError);
        toast.error('Invalid response from server');
        return;
      }

      if (response.ok) {
        toast.success('Inspection created successfully!');
        setInspectionForm({
          propertyId: '',
          inspectorId: '',
          scheduledDate: '',
          scheduledTime: '',
          inspectionType: 'routine',
          priority: 'normal',
          notes: '',
          focusAreas: [],
        });
        // Refresh inspections list if on that tab
        if (activeTab === 'my-inspections') {
          fetchInspections();
        }
      } else {
        toast.error(data.error || 'Failed to create inspection');
      }
    } catch (error) {
      console.error('Error creating inspection:', error);
      toast.error('An error occurred while creating the inspection. Please try again.');
    } finally {
      setSubmittingInspection(false);
    }
  };

  const handleUpdateProperty = async (e?: React.FormEvent) => {
    if (e) {
      e.preventDefault();
    }
    
    if (!selectedProperty || !managerInfo.managerId) return;

    try {
      const response = await fetch(`/api/manager/properties/${selectedProperty.id}?managerId=${managerInfo.managerId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(propertyForm),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success('Property updated successfully!');
        setIsEditingProperty(false);
        // Refresh property details
        fetchPropertyDetails(selectedProperty.id);
        // Refresh properties list
        fetchProperties();
      } else {
        toast.error(data.error || 'Failed to update property');
      }
    } catch (error) {
      console.error('Error updating property:', error);
      toast.error('An error occurred while updating the property');
    }
  };

  // Handle property status change
  const handleStatusChange = async (propertyId: string, newStatus: string) => {
    if (!managerInfo.managerId) {
      toast.error('Manager ID not found');
      return;
    }

    try {
      const response = await fetch(`/api/manager/properties/${propertyId}/status?managerId=${managerInfo.managerId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success(`Property status changed to ${PROPERTY_STATUSES.find(s => s.value === newStatus)?.label || newStatus}`);
        // Refresh properties list
        fetchProperties();
        // If viewing property details, refresh them too
        if (selectedProperty && selectedProperty.id === propertyId) {
          fetchPropertyDetails(propertyId);
        }
        // Refresh activities
        if (managerInfo.managerId) {
          fetchActivities(managerInfo.managerId);
        }
      } else {
        toast.error(data.error || 'Failed to change property status');
      }
    } catch (error) {
      console.error('Error changing property status:', error);
      toast.error('An error occurred while changing the property status');
    }
  };

  // Render Create Inspection Tab
  const renderCreateInspectionTab = () => {
    const selectedPropertyData = properties.find((p) => p.id === inspectionForm.propertyId);
    const selectedInspectorData = inspectors.find((i) => i.id === inspectionForm.inspectorId);

    const focusAreasList = [
      'Structural Integrity',
      'Electrical Systems',
      'Plumbing',
      'HVAC Systems',
      'Roof & Exterior',
      'Interior Condition',
      'Safety Features',
      'Appliances',
      'Foundation',
      'Windows & Doors',
    ];

    return (
      <div>
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-[#1a1a1a] mb-2">
            Create New Inspection
          </h1>
          <p className="text-[#64748b] text-sm">
            Schedule a property inspection and assign an inspector
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-lg border border-[#e2e8f0] p-4 space-y-3">
          {/* Property Selection */}
          <div>
            <h3 className="text-sm font-semibold text-[#1a1a1a] mb-2">Property Selection</h3>
            <div>
              <label htmlFor="propertyId" className="block text-sm font-medium text-[#1a1a1a] mb-1">
                Select Property *
              </label>
              <select
                id="propertyId"
                name="propertyId"
                value={inspectionForm.propertyId}
                onChange={handleInputChange}
                required
                disabled={loadingProperties}
                className="w-full px-3 py-1.5 text-sm border border-[#e2e8f0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:border-transparent bg-white"
              >
                <option value="">{loadingProperties ? 'Loading properties...' : 'Choose a property'}</option>
                {properties.map((property) => (
                  <option key={property.id} value={property.id}>
                    {property.title} - {property.address}, {property.city}, {property.state}
                  </option>
                ))}
              </select>
              {selectedPropertyData && (
                <div className="mt-2 p-2 bg-[#f8fafc] rounded-lg border border-[#e2e8f0]">
                  <div className="text-sm font-medium text-[#1a1a1a]">{selectedPropertyData.title}</div>
                  <div className="text-xs text-[#64748b]">{selectedPropertyData.address}, {selectedPropertyData.city}, {selectedPropertyData.state}</div>
                  <div className="text-xs text-[#64748b]">Price: ${selectedPropertyData.price}/mo</div>
                </div>
              )}
            </div>
          </div>

          {/* Inspector Assignment */}
          <div>
            <h3 className="text-sm font-semibold text-[#1a1a1a] mb-2">Inspector Assignment</h3>
            <div>
              <label htmlFor="inspectorId" className="block text-sm font-medium text-[#1a1a1a] mb-1">
                Assign Inspector *
              </label>
              <select
                id="inspectorId"
                name="inspectorId"
                value={inspectionForm.inspectorId}
                onChange={handleInputChange}
                required
                disabled={loadingInspectors}
                className="w-full px-3 py-1.5 text-sm border border-[#e2e8f0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:border-transparent bg-white"
              >
                <option value="">{loadingInspectors ? 'Loading inspectors...' : 'Select an inspector'}</option>
                {inspectors.map((inspector) => (
                  <option key={inspector.id} value={inspector.id}>
                    {inspector.name} - {inspector.specialization || 'General Inspector'}
                  </option>
                ))}
              </select>
              {selectedInspectorData && (
                <div className="mt-2 p-2 bg-[#f8fafc] rounded-lg border border-[#e2e8f0]">
                  <div className="text-sm font-medium text-[#1a1a1a]">{selectedInspectorData.name}</div>
                  <div className="text-xs text-[#64748b]">{selectedInspectorData.email}</div>
                  <div className="text-xs text-[#64748b]">{selectedInspectorData.phone}</div>
                  {selectedInspectorData.specialization && (
                    <div className="text-xs text-[#64748b] mt-1">
                      Specialization: {selectedInspectorData.specialization}
                    </div>
                  )}
                  {selectedInspectorData.certifications && selectedInspectorData.certifications.length > 0 && (
                    <div className="text-xs text-[#64748b]">
                      Certifications: {selectedInspectorData.certifications.join(', ')}
                    </div>
                  )}
                </div>
              )}
              {!loadingInspectors && inspectors.length === 0 && (
                <p className="text-xs text-[#64748b] mt-1">No inspectors available in your agency. Contact your agency admin.</p>
              )}
            </div>
          </div>

          {/* Schedule Information */}
          <div>
            <h3 className="text-sm font-semibold text-[#1a1a1a] mb-2">Schedule Information</h3>
            <div className="grid md:grid-cols-2 gap-3">
              <div>
                <label htmlFor="scheduledDate" className="block text-sm font-medium text-[#1a1a1a] mb-1">
                  Inspection Date *
                </label>
                <input
                  type="date"
                  id="scheduledDate"
                  name="scheduledDate"
                  value={inspectionForm.scheduledDate}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-1.5 text-sm border border-[#e2e8f0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:border-transparent"
                />
              </div>
              <div>
                <label htmlFor="scheduledTime" className="block text-sm font-medium text-[#1a1a1a] mb-1">
                  Inspection Time *
                </label>
                <input
                  type="time"
                  id="scheduledTime"
                  name="scheduledTime"
                  value={inspectionForm.scheduledTime}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-1.5 text-sm border border-[#e2e8f0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Inspection Details */}
          <div>
            <h3 className="text-sm font-semibold text-[#1a1a1a] mb-2">Inspection Details</h3>
            <div className="grid md:grid-cols-2 gap-3">
              <div>
                <label htmlFor="inspectionType" className="block text-sm font-medium text-[#1a1a1a] mb-1">
                  Inspection Type *
                </label>
                <select
                  id="inspectionType"
                  name="inspectionType"
                  value={inspectionForm.inspectionType}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-1.5 text-sm border border-[#e2e8f0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:border-transparent bg-white"
                >
                  <option value="routine">Routine Inspection</option>
                  <option value="pre-rental">Pre-Rental Inspection</option>
                  <option value="move-out">Move-Out Inspection</option>
                  <option value="maintenance">Maintenance Inspection</option>
                  <option value="safety">Safety Inspection</option>
                  <option value="comprehensive">Comprehensive Inspection</option>
                </select>
              </div>
              <div>
                <label htmlFor="priority" className="block text-sm font-medium text-[#1a1a1a] mb-1">
                  Priority Level *
                </label>
                <select
                  id="priority"
                  name="priority"
                  value={inspectionForm.priority}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-1.5 text-sm border border-[#e2e8f0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:border-transparent bg-white"
                >
                  <option value="low">Low</option>
                  <option value="normal">Normal</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
            </div>
          </div>

          {/* Focus Areas */}
          <div>
            <h3 className="text-sm font-semibold text-[#1a1a1a] mb-2">Focus Areas</h3>
            <p className="text-xs text-[#64748b] mb-2">Select areas that require special attention during inspection</p>
            <div className="grid md:grid-cols-2 gap-2">
              {focusAreasList.map((area) => (
                <label
                  key={area}
                  className="flex items-center gap-2 p-2 border border-[#e2e8f0] rounded-lg cursor-pointer hover:bg-[#f8fafc] transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={inspectionForm.focusAreas.includes(area)}
                    onChange={() => handleFocusAreaToggle(area)}
                    className="w-4 h-4 text-[#2563eb] border-[#e2e8f0] rounded focus:ring-2 focus:ring-[#2563eb]"
                  />
                  <span className="text-sm text-[#1a1a1a]">{area}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Additional Notes */}
          <div>
            <label htmlFor="notes" className="block text-sm font-medium text-[#1a1a1a] mb-1">
              Additional Notes
            </label>
            <textarea
              id="notes"
              name="notes"
              value={inspectionForm.notes}
              onChange={handleInputChange}
              rows={3}
              className="w-full px-3 py-1.5 text-sm border border-[#e2e8f0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:border-transparent"
              placeholder="Add any special instructions or notes for the inspector..."
            />
          </div>

          {/* Submit Buttons */}
          <div className="flex justify-end gap-3 pt-2 border-t border-[#e2e8f0]">
            <button
              type="button"
              onClick={() => {
                setInspectionForm({
                  propertyId: '',
                  inspectorId: '',
                  scheduledDate: '',
                  scheduledTime: '',
                  inspectionType: 'routine',
                  priority: 'normal',
                  notes: '',
                  focusAreas: [],
                });
              }}
              className="px-5 py-2 border border-[#e2e8f0] text-[#1a1a1a] rounded-lg hover:bg-[#f8fafc] transition-colors font-medium text-sm"
            >
              Reset
            </button>
            <button
              type="submit"
              disabled={submittingInspection}
              className="px-5 py-2 bg-[#2563eb] text-white rounded-lg hover:bg-[#1e40af] transition-colors font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submittingInspection ? 'Creating...' : 'Schedule Inspection'}
            </button>
          </div>
        </form>
      </div>
    );
  };

  // Render Dashboard Tab
  const renderDashboardTab = () => {
    // Use real data from state
    const activeProperties = properties.filter((p) => p.status === 'AVAILABLE').length;
    const totalInspections = inspections.length;
    const pendingInspections = inspections.filter((i) => i.status === 'pending' || i.status === 'scheduled' || i.status === 'in-progress').length;
    
    // Format inspections for display
    const recentInspections = inspections
      .sort((a, b) => new Date(b.scheduledDate).getTime() - new Date(a.scheduledDate).getTime())
      .slice(0, 10)
      .map((inspection) => ({
        id: inspection.id,
        property: inspection.propertyTitle || 'Unknown Property',
        inspector: inspection.inspectorName || 'Unassigned',
        date: inspection.scheduledDate || '',
        time: inspection.scheduledTime || '',
        status: inspection.status || 'pending',
      }));

    const upcomingInspections = recentInspections.filter((i) => 
      i.status === 'scheduled' || i.status === 'pending' || i.status === 'in-progress'
    );
    const completedInspections = recentInspections.filter((i) => i.status === 'completed');

    return (
      <div>
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-[#1a1a1a] mb-2">
            Dashboard Overview
          </h1>
          <p className="text-[#64748b] text-sm">
            Welcome back, {managerInfo.name}! Here's your property management summary.
          </p>
        </div>

        {/* Manager Info Card */}
        <div className="bg-white rounded-lg border border-[#e2e8f0] p-6 mb-6">
          <h3 className="text-lg font-semibold text-[#1a1a1a] mb-4">Property Manager Information</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <div className="text-sm text-[#64748b] mb-1">Name</div>
              <div className="text-[#1a1a1a] font-medium">{managerInfo.name}</div>
            </div>
            <div>
              <div className="text-sm text-[#64748b] mb-1">Email</div>
              <div className="text-[#1a1a1a] font-medium">{managerInfo.email}</div>
            </div>
            <div>
              <div className="text-sm text-[#64748b] mb-1">Phone</div>
              <div className="text-[#1a1a1a] font-medium">{managerInfo.phone}</div>
            </div>
            <div>
              <div className="text-sm text-[#64748b] mb-1">Properties Managed</div>
              <div className="text-[#1a1a1a] font-medium">{managerInfo.propertiesManaged}</div>
            </div>
            <div className="md:col-span-2">
              <div className="text-sm text-[#64748b] mb-1">Agency</div>
              <div className="text-[#1a1a1a] font-medium">{managerInfo.agency}</div>
              <div className="text-xs text-[#64748b] mt-1">{managerInfo.agencyEmail}</div>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white p-4 rounded-lg border border-[#e2e8f0]">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm text-[#64748b]">Total Properties</div>
              <svg className="w-5 h-5 text-[#2563eb]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
            </div>
            <div className="text-2xl font-semibold text-[#1a1a1a]">{properties.length}</div>
            <div className="text-xs text-[#64748b] mt-1">All properties</div>
          </div>
          <div className="bg-white p-4 rounded-lg border border-[#e2e8f0]">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm text-[#64748b]">Active Properties</div>
              <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="text-2xl font-semibold text-green-600">{activeProperties}</div>
            <div className="text-xs text-[#64748b] mt-1">Currently active</div>
          </div>
          <div className="bg-white p-4 rounded-lg border border-[#e2e8f0]">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm text-[#64748b]">Total Inspections</div>
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <div className="text-2xl font-semibold text-blue-600">{totalInspections}</div>
            <div className="text-xs text-[#64748b] mt-1">All time</div>
          </div>
          <div className="bg-white p-4 rounded-lg border border-[#e2e8f0]">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm text-[#64748b]">Pending Inspections</div>
              <svg className="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="text-2xl font-semibold text-yellow-600">{pendingInspections}</div>
            <div className="text-xs text-[#64748b] mt-1">Scheduled/Pending</div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Recent Properties */}
          <div className="bg-white rounded-lg border border-[#e2e8f0] p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-[#1a1a1a]">Recent Properties</h3>
              <button className="text-sm text-[#2563eb] hover:text-[#1e40af] font-medium">
                View All →
              </button>
            </div>
            <div className="space-y-3">
              {loadingProperties ? (
                <div className="text-center py-4 text-sm text-[#64748b]">Loading properties...</div>
              ) : properties.length === 0 ? (
                <div className="text-center py-4 text-sm text-[#64748b]">No properties found</div>
              ) : (
                properties.slice(0, 4).map((property) => (
                  <div key={property.id} className="flex items-center justify-between p-3 bg-[#f8fafc] rounded-lg border border-[#e2e8f0]">
                    <div className="flex-1">
                      <div className="text-sm font-medium text-[#1a1a1a] mb-1">{property.title}</div>
                      <div className="text-xs text-[#64748b]">{property.address}, {property.city}, {property.state}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-semibold text-[#2563eb]">${property.price}/mo</div>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${
                        property.status === 'AVAILABLE' ? 'bg-green-100 text-green-800 border-green-200' :
                        property.status === 'RENTED' ? 'bg-blue-100 text-blue-800 border-blue-200' :
                        property.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800 border-yellow-200' :
                        'bg-gray-100 text-gray-800 border-gray-200'
                      }`}>
                        {property.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Upcoming Inspections */}
          <div className="bg-white rounded-lg border border-[#e2e8f0] p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-[#1a1a1a]">Upcoming Inspections</h3>
              <button className="text-sm text-[#2563eb] hover:text-[#1e40af] font-medium">
                View All →
              </button>
            </div>
            <div className="space-y-3">
              {loadingInspections ? (
                <div className="text-center py-4 text-sm text-[#64748b]">Loading inspections...</div>
              ) : upcomingInspections.length === 0 ? (
                <div className="text-center py-4 text-sm text-[#64748b]">
                  No upcoming inspections
                </div>
              ) : (
                upcomingInspections.map((inspection) => (
                  <div key={inspection.id} className="p-3 bg-[#f8fafc] rounded-lg border border-[#e2e8f0]">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <div className="text-sm font-medium text-[#1a1a1a] mb-1">{inspection.property}</div>
                        <div className="text-xs text-[#64748b]">Inspector: {inspection.inspector}</div>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${
                        inspection.status === 'scheduled' ? 'bg-yellow-100 text-yellow-800 border-yellow-200' :
                        inspection.status === 'pending' ? 'bg-orange-100 text-orange-800 border-orange-200' :
                        'bg-blue-100 text-blue-800 border-blue-200'
                      }`}>
                        {inspection.status === 'scheduled' ? 'Scheduled' : inspection.status === 'pending' ? 'Pending' : 'In Progress'}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-[#64748b] mt-2">
                      <div className="flex items-center gap-1">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span>{inspection.date}</span>
                      </div>
                      {inspection.time && (
                        <div className="flex items-center gap-1">
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span>{inspection.time}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Completed Inspections */}
        <div className="bg-white rounded-lg border border-[#e2e8f0] p-6 mt-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-[#1a1a1a]">Recently Completed Inspections</h3>
            <button className="text-sm text-[#2563eb] hover:text-[#1e40af] font-medium">
              View All →
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#f8fafc] border-b border-[#e2e8f0]">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-[#64748b] uppercase tracking-wider">
                    Property
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-[#64748b] uppercase tracking-wider">
                    Inspector
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-[#64748b] uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-[#64748b] uppercase tracking-wider">
                    Time
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-[#64748b] uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-[#64748b] uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2e8f0]">
                {loadingInspections ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-3 text-center text-sm text-[#64748b]">
                      Loading inspections...
                    </td>
                  </tr>
                ) : completedInspections.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-3 text-center text-sm text-[#64748b]">
                      No completed inspections yet
                    </td>
                  </tr>
                ) : (
                  completedInspections.map((inspection) => (
                    <tr key={inspection.id} className="hover:bg-[#f8fafc]">
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="text-sm font-medium text-[#1a1a1a]">{inspection.property}</div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="text-sm text-[#1a1a1a]">{inspection.inspector}</div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="text-sm text-[#1a1a1a]">{inspection.date}</div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="text-sm text-[#1a1a1a]">{inspection.time || 'N/A'}</div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="px-2 py-1 rounded-full text-xs font-medium border bg-green-100 text-green-800 border-green-200">
                          Completed
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <button 
                          onClick={() => {
                            setSelectedInspection(inspection);
                            setActiveTab('my-inspections');
                          }}
                          className="text-[#2563eb] hover:text-[#1e40af] text-sm font-medium"
                        >
                          View Report
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-3 gap-4 mt-6">
          <button
            onClick={() => setActiveTab('create-inspection')}
            className="bg-white p-4 rounded-lg border border-[#e2e8f0] hover:border-[#2563eb] transition-colors text-left"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-[#eff6ff] rounded-lg flex items-center justify-center">
                <span className="text-xl">➕</span>
              </div>
              <div>
                <div className="text-sm font-semibold text-[#1a1a1a]">Create Inspection</div>
                <div className="text-xs text-[#64748b]">Schedule new inspection</div>
              </div>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('properties')}
            className="bg-white p-4 rounded-lg border border-[#e2e8f0] hover:border-[#2563eb] transition-colors text-left"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-[#eff6ff] rounded-lg flex items-center justify-center">
                <span className="text-xl">🏠</span>
              </div>
              <div>
                <div className="text-sm font-semibold text-[#1a1a1a]">View Properties</div>
                <div className="text-xs text-[#64748b]">Manage your properties</div>
              </div>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('my-inspections')}
            className="bg-white p-4 rounded-lg border border-[#e2e8f0] hover:border-[#2563eb] transition-colors text-left"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-[#eff6ff] rounded-lg flex items-center justify-center">
                <span className="text-xl">📋</span>
              </div>
              <div>
                <div className="text-sm font-semibold text-[#1a1a1a]">All Inspections</div>
                <div className="text-xs text-[#64748b]">View inspection history</div>
              </div>
            </div>
          </button>
        </div>
      </div>
    );
  };

  // Render Inspections Tab
  const renderMyInspectionsTab = () => {
    const filteredInspections = selectedStatus === 'all'
      ? inspections
      : inspections.filter((inspection) => inspection.status === selectedStatus);

    const statusCounts = {
      all: inspections.length,
      pending: inspections.filter((i) => i.status === 'pending').length,
      scheduled: inspections.filter((i) => i.status === 'scheduled').length,
      'in-progress': inspections.filter((i) => i.status === 'in-progress').length,
      completed: inspections.filter((i) => i.status === 'completed').length,
      cancelled: inspections.filter((i) => i.status === 'cancelled').length,
    };

    const inspectionToShow = selectedInspection || filteredInspections[0];

    return (
      <div>
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-[#1a1a1a] mb-2">
            Inspections
          </h1>
          <p className="text-[#64748b] text-sm">
            View and manage all inspections for your properties
          </p>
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
              {loadingInspections ? (
                <div className="text-center py-8">
                  <p className="text-sm text-[#64748b]">Loading inspections...</p>
                </div>
              ) : filteredInspections.length > 0 ? (
                <div className="space-y-2 max-h-[600px] overflow-y-auto">
                  {filteredInspections.map((inspection) => (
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
                          <div className="text-xs text-[#64748b] mt-1">
                            Inspector: {inspection.inspectorName}
                          </div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-sm text-[#64748b]">No inspections found</p>
                </div>
              )}
            </div>
          </div>

          {/* Inspection Details */}
          <div className="lg:col-span-2">
            {loadingInspections ? (
              <div className="bg-white rounded-lg border border-[#e2e8f0] p-8 text-center">
                <p className="text-[#64748b]">Loading inspection details...</p>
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
                        <div className="text-xs text-[#64748b] mb-1">Inspector</div>
                        <div className="text-sm font-medium text-[#1a1a1a]">{inspectionToShow.inspectorName}</div>
                        <div className="text-xs text-[#64748b] mt-1">{inspectionToShow.inspectorEmail}</div>
                        <div className="text-xs text-[#64748b]">{inspectionToShow.inspectorPhone}</div>
                      </div>
                      <div>
                        <div className="text-xs text-[#64748b] mb-1">Agency</div>
                        <div className="text-sm font-medium text-[#1a1a1a]">{inspectionToShow.agency}</div>
                        <div className="text-xs text-[#64748b] mt-1">{inspectionToShow.agencyEmail}</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Notes */}
                {inspectionToShow.notes && (
                  <div className="mb-6">
                    <h3 className="text-sm font-semibold text-[#1a1a1a] mb-2">Notes</h3>
                    <div className="bg-[#f8fafc] rounded-lg border border-[#e2e8f0] p-4">
                      <p className="text-sm text-[#1a1a1a]">{inspectionToShow.notes}</p>
                    </div>
                  </div>
                )}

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
                      {inspectionToShow.images.map((image: string, index: number) => (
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

  // Render Properties Tab
  const renderPropertiesTab = () => {
    // Show property detail view if a property is selected
    if (selectedProperty) {
      return (
        <div>
          <div className="mb-4 flex items-center justify-between">
            <button
              onClick={() => {
                setSelectedProperty(null);
                setIsEditingProperty(false);
              }}
              className="text-[#2563eb] hover:text-[#1e40af] text-sm font-medium inline-flex items-center gap-1"
            >
              ← Back to Properties
            </button>
            {!isEditingProperty && (
              <button
                onClick={() => setIsEditingProperty(true)}
                className="px-4 py-2 bg-[#2563eb] text-white rounded-lg hover:bg-[#1e40af] transition-colors font-medium text-sm"
              >
                Edit Property
              </button>
            )}
          </div>

          <div className="bg-white rounded-lg border border-[#e2e8f0] p-6">
            <h1 className="text-2xl font-semibold text-[#1a1a1a] mb-2">
              {selectedProperty.title}
            </h1>
            <p className="text-[#64748b] mb-6">
              {selectedProperty.address}, {selectedProperty.city}, {selectedProperty.state} {selectedProperty.zipCode}
            </p>

            {isEditingProperty ? (
              <form onSubmit={handleUpdateProperty} className="space-y-4">
                {/* Basic Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-[#1a1a1a] border-b border-[#e2e8f0] pb-2">Basic Information</h3>
                  
                  <div>
                    <label className="block text-sm font-medium text-[#1a1a1a] mb-1">
                      Property Title <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="title"
                      value={propertyForm.title}
                      onChange={(e) => setPropertyForm({ ...propertyForm, title: e.target.value })}
                      required
                      className="w-full px-3 py-2 text-sm border border-[#e2e8f0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563eb]"
                      placeholder="e.g., Luxury Downtown Apartment"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#1a1a1a] mb-1">
                      Description
                    </label>
                    <textarea
                      name="description"
                      value={propertyForm.description}
                      onChange={(e) => setPropertyForm({ ...propertyForm, description: e.target.value })}
                      rows={4}
                      className="w-full px-3 py-2 text-sm border border-[#e2e8f0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563eb]"
                      placeholder="Property description..."
                    />
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-[#1a1a1a] mb-1">
                        Property Type <span className="text-red-500">*</span>
                      </label>
                      <select
                        name="propertyType"
                        value={propertyForm.propertyType}
                        onChange={(e) => setPropertyForm({ ...propertyForm, propertyType: e.target.value })}
                        required
                        className="w-full px-3 py-2 text-sm border border-[#e2e8f0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563eb] bg-white"
                      >
                        <option value="apartment">Apartment</option>
                        <option value="house">House</option>
                        <option value="condo">Condo</option>
                        <option value="townhouse">Townhouse</option>
                        <option value="studio">Studio</option>
                        <option value="duplex">Duplex</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-[#1a1a1a] mb-1">
                        Status <span className="text-red-500">*</span>
                      </label>
                      <select
                        name="status"
                        value={propertyForm.status}
                        onChange={(e) => setPropertyForm({ ...propertyForm, status: e.target.value as any })}
                        required
                        className="w-full px-3 py-2 text-sm border border-[#e2e8f0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563eb] bg-white"
                      >
                        <option value="AVAILABLE">Available</option>
                        <option value="RENTED">Rented</option>
                        <option value="PENDING">Pending</option>
                        <option value="INACTIVE">Inactive</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Location Information */}
                <div className="space-y-4 pt-4 border-t border-[#e2e8f0]">
                  <h3 className="text-lg font-semibold text-[#1a1a1a] border-b border-[#e2e8f0] pb-2">Location</h3>
                  
                  <div>
                    <label className="block text-sm font-medium text-[#1a1a1a] mb-1">
                      Street Address <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="address"
                      value={propertyForm.address}
                      onChange={(e) => setPropertyForm({ ...propertyForm, address: e.target.value })}
                      required
                      className="w-full px-3 py-2 text-sm border border-[#e2e8f0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563eb]"
                      placeholder="123 Main Street"
                    />
                  </div>

                  <div className="grid md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-[#1a1a1a] mb-1">
                        City <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="city"
                        value={propertyForm.city}
                        onChange={(e) => setPropertyForm({ ...propertyForm, city: e.target.value })}
                        required
                        className="w-full px-3 py-2 text-sm border border-[#e2e8f0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563eb]"
                        placeholder="New York"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-[#1a1a1a] mb-1">
                        State <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="state"
                        value={propertyForm.state}
                        onChange={(e) => setPropertyForm({ ...propertyForm, state: e.target.value })}
                        required
                        maxLength={2}
                        className="w-full px-3 py-2 text-sm border border-[#e2e8f0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563eb]"
                        placeholder="NY"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-[#1a1a1a] mb-1">
                        ZIP Code <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="zipCode"
                        value={propertyForm.zipCode}
                        onChange={(e) => setPropertyForm({ ...propertyForm, zipCode: e.target.value })}
                        required
                        className="w-full px-3 py-2 text-sm border border-[#e2e8f0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563eb]"
                        placeholder="10001"
                      />
                    </div>
                  </div>
                </div>

                {/* Property Details */}
                <div className="space-y-4 pt-4 border-t border-[#e2e8f0]">
                  <h3 className="text-lg font-semibold text-[#1a1a1a] border-b border-[#e2e8f0] pb-2">Property Details</h3>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-[#1a1a1a] mb-1">
                        Monthly Rent ($) <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        name="price"
                        value={propertyForm.price}
                        onChange={(e) => setPropertyForm({ ...propertyForm, price: e.target.value })}
                        required
                        min="0"
                        step="0.01"
                        className="w-full px-3 py-2 text-sm border border-[#e2e8f0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563eb]"
                        placeholder="2500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-[#1a1a1a] mb-1">
                        Bedrooms <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        name="bedrooms"
                        value={propertyForm.bedrooms}
                        onChange={(e) => setPropertyForm({ ...propertyForm, bedrooms: e.target.value })}
                        required
                        min="0"
                        className="w-full px-3 py-2 text-sm border border-[#e2e8f0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563eb]"
                        placeholder="2"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-[#1a1a1a] mb-1">
                        Bathrooms <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        name="bathrooms"
                        value={propertyForm.bathrooms}
                        onChange={(e) => setPropertyForm({ ...propertyForm, bathrooms: e.target.value })}
                        required
                        min="0"
                        step="0.5"
                        className="w-full px-3 py-2 text-sm border border-[#e2e8f0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563eb]"
                        placeholder="1.5"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-[#1a1a1a] mb-1">
                        Square Feet
                      </label>
                      <input
                        type="number"
                        name="squareFeet"
                        value={propertyForm.squareFeet}
                        onChange={(e) => setPropertyForm({ ...propertyForm, squareFeet: e.target.value })}
                        min="0"
                        className="w-full px-3 py-2 text-sm border border-[#e2e8f0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563eb]"
                        placeholder="1200"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-[#1a1a1a] mb-1">
                        Year Built
                      </label>
                      <input
                        type="number"
                        name="yearBuilt"
                        value={propertyForm.yearBuilt}
                        onChange={(e) => setPropertyForm({ ...propertyForm, yearBuilt: e.target.value })}
                        min="1800"
                        max={new Date().getFullYear()}
                        className="w-full px-3 py-2 text-sm border border-[#e2e8f0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563eb]"
                        placeholder="2020"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-[#1a1a1a] mb-1">
                        Parking
                      </label>
                      <input
                        type="text"
                        name="parking"
                        value={propertyForm.parking}
                        onChange={(e) => setPropertyForm({ ...propertyForm, parking: e.target.value })}
                        className="w-full px-3 py-2 text-sm border border-[#e2e8f0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563eb]"
                        placeholder="e.g., Garage, Street Parking"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="petFriendly"
                      checked={propertyForm.petFriendly}
                      onChange={(e) => setPropertyForm({ ...propertyForm, petFriendly: e.target.checked })}
                      className="w-4 h-4 rounded border-input"
                    />
                    <label htmlFor="petFriendly" className="text-sm font-medium text-[#1a1a1a] cursor-pointer">
                      Pet Friendly
                    </label>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-3 pt-4 border-t border-[#e2e8f0]">
                  <button
                    type="submit"
                    className="px-5 py-2 bg-[#2563eb] text-white rounded-lg hover:bg-[#1e40af] transition-colors font-medium text-sm"
                  >
                    Save Changes
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditingProperty(false);
                      fetchPropertyDetails(selectedProperty.id);
                    }}
                    className="px-5 py-2 border border-[#e2e8f0] text-[#1a1a1a] rounded-lg hover:bg-[#f8fafc] transition-colors font-medium text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <div className="text-sm text-[#64748b] mb-1">Price</div>
                    <div className="text-2xl font-semibold text-[#2563eb]">${selectedProperty.price.toLocaleString()}/mo</div>
                  </div>
                  <div>
                    <div className="text-sm text-[#64748b] mb-1">Property Type</div>
                    <div className="text-lg font-semibold text-[#1a1a1a] capitalize">{selectedProperty.propertyType}</div>
                  </div>
                  <div>
                    <div className="text-sm text-[#64748b] mb-1">Bedrooms</div>
                    <div className="text-lg font-semibold text-[#1a1a1a]">{selectedProperty.bedrooms}</div>
                  </div>
                  <div>
                    <div className="text-sm text-[#64748b] mb-1">Bathrooms</div>
                    <div className="text-lg font-semibold text-[#1a1a1a]">{selectedProperty.bathrooms}</div>
                  </div>
                  {selectedProperty.squareFeet && (
                    <div>
                      <div className="text-sm text-[#64748b] mb-1">Square Feet</div>
                      <div className="text-lg font-semibold text-[#1a1a1a]">{selectedProperty.squareFeet.toLocaleString()}</div>
                    </div>
                  )}
                  <div>
                    <div className="text-sm text-[#64748b] mb-1">Status</div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${
                      selectedProperty.status === 'AVAILABLE' 
                        ? 'bg-green-100 text-green-800 border-green-200'
                        : selectedProperty.status === 'RENTED'
                        ? 'bg-blue-100 text-blue-800 border-blue-200'
                        : selectedProperty.status === 'PENDING'
                        ? 'bg-yellow-100 text-yellow-800 border-yellow-200'
                        : 'bg-gray-100 text-gray-800 border-gray-200'
                    }`}>
                      {selectedProperty.status}
                    </span>
                  </div>
                </div>

                {selectedProperty.description && (
                  <div>
                    <div className="text-sm font-semibold text-[#1a1a1a] mb-2">Description</div>
                    <p className="text-[#64748b] leading-relaxed">{selectedProperty.description}</p>
                  </div>
                )}

                <div className="grid md:grid-cols-2 gap-4 pt-4 border-t border-[#e2e8f0]">
                  {selectedProperty.parking && (
                    <div>
                      <div className="text-sm text-[#64748b] mb-1">Parking</div>
                      <div className="text-[#1a1a1a] font-medium">{selectedProperty.parking}</div>
                    </div>
                  )}
                  <div>
                    <div className="text-sm text-[#64748b] mb-1">Pet Friendly</div>
                    <div className="text-[#1a1a1a] font-medium">{selectedProperty.petFriendly ? 'Yes' : 'No'}</div>
                  </div>
                  {selectedProperty.yearBuilt && (
                    <div>
                      <div className="text-sm text-[#64748b] mb-1">Year Built</div>
                      <div className="text-[#1a1a1a] font-medium">{selectedProperty.yearBuilt}</div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      );
    }

    return (
      <div>
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-[#1a1a1a] mb-2">
            My Properties
          </h1>
          <p className="text-[#64748b] text-sm">
            Properties you are managing ({properties.length})
          </p>
        </div>

        {loadingProperties ? (
          <div className="bg-white rounded-lg border border-[#e2e8f0] p-8 text-center">
            <p className="text-[#64748b]">Loading properties...</p>
          </div>
        ) : properties.length === 0 ? (
          <div className="bg-white rounded-lg border border-[#e2e8f0] p-8 text-center">
            <p className="text-[#64748b]">No properties assigned to you yet.</p>
          </div>
        ) : (
          <div className="bg-white rounded-lg border border-[#e2e8f0] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-[#f8fafc] border-b border-[#e2e8f0]">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-[#64748b] uppercase tracking-wider">
                      Property
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-[#64748b] uppercase tracking-wider">
                      Address
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-[#64748b] uppercase tracking-wider">
                      Price
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-[#64748b] uppercase tracking-wider">
                      Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-[#64748b] uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-[#64748b] uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2e8f0]">
                  {properties.map((property) => {
                    const statusInfo = PROPERTY_STATUSES.find(s => s.value === property.status) || PROPERTY_STATUSES[PROPERTY_STATUSES.length - 1];
                    return (
                      <tr key={property.id} className="hover:bg-[#f8fafc]">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-[#1a1a1a]">{property.title}</div>
                          {property.rentedBy && (
                            <div className="text-xs text-blue-600 mt-1">
                              Rented by: {property.rentedBy.name}
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-[#1a1a1a]">{property.address}, {property.city}, {property.state}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-semibold text-[#2563eb]">${property.price}/mo</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-[#64748b]">{property.propertyType}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <select
                            value={property.status}
                            onChange={(e) => handleStatusChange(property.id, e.target.value)}
                            className={`px-2 py-1 rounded-lg text-xs font-medium border cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#2563eb] ${statusInfo.color}`}
                          >
                            {PROPERTY_STATUSES.map((status) => (
                              <option key={status.value} value={status.value}>
                                {status.label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <button 
                            onClick={() => fetchPropertyDetails(property.id)}
                            className="text-[#2563eb] hover:text-[#1e40af] text-sm font-medium"
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    );
  };


  // Render Settings Tab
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
    if (!managerInfo.userId) {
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
        body: JSON.stringify({ userId: managerInfo.userId }),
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
                  {managerInfo.name}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#374151] mb-1">Email Address</label>
                <div className="px-4 py-3 bg-[#f8fafc] rounded-lg border border-[#e2e8f0] text-[#1a1a1a]">
                  {managerInfo.email}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#374151] mb-1">Phone</label>
                <div className="px-4 py-3 bg-[#f8fafc] rounded-lg border border-[#e2e8f0] text-[#1a1a1a]">
                  {managerInfo.phone || 'Not provided'}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#374151] mb-1">Agency</label>
                <div className="px-4 py-3 bg-[#f8fafc] rounded-lg border border-[#e2e8f0] text-[#1a1a1a]">
                  {managerInfo.agency}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#374151] mb-1">Role</label>
                <div className="px-4 py-3 bg-[#f8fafc] rounded-lg border border-[#e2e8f0]">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    Property Manager
                  </span>
                </div>
              </div>
            </div>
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
      case 'create-inspection':
        return renderCreateInspectionTab();
      case 'dashboard':
        return renderDashboardTab();
      case 'my-inspections':
        return renderMyInspectionsTab();
      case 'properties':
        return renderPropertiesTab();
      case 'activity-logs':
        return renderActivityLogsTab();
      case 'settings':
        return renderSettingsTab();
      default:
        return renderCreateInspectionTab();
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col">
      <div className="flex flex-1">
      {/* Sidebar */}
      <aside
        className={`bg-[#0f172a] text-white transition-all duration-300 ${
          sidebarOpen ? 'w-64' : 'w-20'
        } flex flex-col`}
      >
        {/* Header */}
        <div className="p-6 border-b border-[#1e293b]">
          <div className="flex items-center justify-between">
            <h1 className={`font-semibold text-lg ${!sidebarOpen ? 'hidden' : ''}`}>
              {managerInfo.name}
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
          <p className={`text-sm text-gray-400 mt-1 ${!sidebarOpen ? 'hidden' : ''}`}>
            Property Manager
          </p>
          <p className={`text-xs text-gray-500 mt-1 ${!sidebarOpen ? 'hidden' : ''}`}>
            {managerInfo.agency}
          </p>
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

        {/* Footer */}
        <div className="p-4 border-t border-[#1e293b]">
          <div className={`text-xs text-gray-400 ${!sidebarOpen ? 'hidden' : ''}`}>
            © 2025 Rental Platform
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Navigation Bar */}
        <header className="bg-white border-b border-[#e2e8f0] px-6 py-4 sticky top-0 z-40">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <h2 className="text-lg font-semibold text-[#1a1a1a]">
                {activeTab === 'dashboard' ? 'Dashboard' : activeTab === 'create-inspection' ? 'Create Inspection' : activeTab === 'my-inspections' ? 'Inspections' : activeTab === 'properties' ? 'Properties' : activeTab === 'activity-logs' ? 'Activity Logs' : 'Settings'}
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
              <div className="text-right">
                <div className="text-sm font-medium text-[#1a1a1a]">{managerInfo.name}</div>
                <div className="text-xs text-[#64748b]">{managerInfo.agency}</div>
              </div>
              <div className="h-6 w-px bg-[#e2e8f0]"></div>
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

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6">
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
                Welcome back, <span className="font-semibold text-[#2563eb]">{managerInfo.name}</span>
              </p>
              <p className="text-sm text-[#64748b] mb-6">
                You're managing properties for <span className="font-semibold text-[#2563eb]">{managerInfo.agency}</span>. Let's get started!
              </p>
              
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
    </div>
  );
}

