'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Dropzone } from '@/components/ui/dropzone';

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
  status: 'AVAILABLE' | 'RENTED' | 'PENDING' | 'INACTIVE';
  yearBuilt?: number;
  parking?: string;
  petFriendly: boolean;
  manager?: {
    id: string;
    user: {
      id: string;
      name: string;
      email: string;
    };
  };
  createdAt: string;
  updatedAt: string;
}

interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  status: string;
  propertiesAssigned: number;
  createdAt: string;
}

interface PropertyManager {
  id: string;
  name: string;
  email: string;
}


type Tab = 'dashboard' | 'properties' | 'create-property' | 'create-roles' | 'users' | 'applications' | 'activity-logs' | 'settings';

export default function AgencyDashboard() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [properties, setProperties] = useState<Property[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [propertyManagers, setPropertyManagers] = useState<PropertyManager[]>([]);
  const [loadingProperties, setLoadingProperties] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [loadingManagers, setLoadingManagers] = useState(false);
  const [loadingActivities, setLoadingActivities] = useState(false);
  const [activities, setActivities] = useState<any[]>([]);
  const [propertyFilter, setPropertyFilter] = useState<'all' | 'AVAILABLE' | 'RENTED' | 'PENDING' | 'INACTIVE'>('all');
  const [showWelcomePopup, setShowWelcomePopup] = useState(false);
  const [agencyName, setAgencyName] = useState('');
  const [agencyId, setAgencyId] = useState('');
  const [userId, setUserId] = useState('');

  // Get agency info from localStorage and load data
  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      try {
        const user = JSON.parse(userData);
        // Check if user is authorized (must be OWNER with APPROVED agency)
        if (user.role !== 'OWNER' || !user.agency) {
          alert('You do not have access to this dashboard. Redirecting to home...');
          window.location.href = '/';
          return;
        }
        
        if (user.agency.status !== 'APPROVED') {
          alert('Your agency is not approved yet. Please wait for admin approval.');
          window.location.href = '/';
          return;
        }
        
        if (user.agency && user.agency.id) {
          setAgencyName(user.agency.name);
          setAgencyId(user.agency.id);
          setUserId(user.id);
          setShowWelcomePopup(true);
          
          // Auto-dismiss after 5 seconds
          const timer = setTimeout(() => {
            setShowWelcomePopup(false);
          }, 5000);
          
          // Load data
          fetchProperties(user.agency.id);
          fetchUsers(user.agency.id);
          fetchPropertyManagers(user.agency.id);
          fetchActivities(user.agency.id);
          
          return () => clearTimeout(timer);
        }
      } catch (error) {
        console.error('Error parsing user data:', error);
      }
    }
  }, []);

  // Fetch property managers when create-property tab is active
  useEffect(() => {
    if (activeTab === 'create-property' && agencyId) {
      fetchPropertyManagers(agencyId);
    }
  }, [activeTab, agencyId]);

  // Fetch properties when properties tab is active
  useEffect(() => {
    if (activeTab === 'properties' && agencyId) {
      fetchProperties(agencyId);
    }
  }, [activeTab, agencyId]);

  // Fetch users when users tab is active
  useEffect(() => {
    if (activeTab === 'users' && agencyId) {
      fetchUsers(agencyId);
    }
  }, [activeTab, agencyId]);

  // Fetch all data when dashboard tab is active
  useEffect(() => {
    if (activeTab === 'dashboard' && agencyId) {
      fetchProperties(agencyId);
      fetchUsers(agencyId);
      fetchPropertyManagers(agencyId);
    }
  }, [activeTab, agencyId]);

  const fetchProperties = async (agencyId: string) => {
    setLoadingProperties(true);
    try {
      const response = await fetch(`/api/agency/properties?agencyId=${agencyId}`);
      const data = await response.json();
      
      if (response.ok) {
        setProperties(data.properties || []);
      } else {
        console.error('Error fetching properties:', data.error);
      }
    } catch (error) {
      console.error('Error fetching properties:', error);
    } finally {
      setLoadingProperties(false);
    }
  };

  const fetchUsers = async (agencyId: string) => {
    setLoadingUsers(true);
    try {
      const response = await fetch(`/api/agency/users?agencyId=${agencyId}`);
      const data = await response.json();
      
      if (response.ok) {
        setUsers(data.users || []);
      } else {
        console.error('Error fetching users:', data.error);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoadingUsers(false);
    }
  };

  const fetchPropertyManagers = async (agencyId: string) => {
    setLoadingManagers(true);
    try {
      const response = await fetch(`/api/agency/property-managers?agencyId=${agencyId}`);
      const data = await response.json();
      
      if (response.ok) {
        setPropertyManagers(data.managers || []);
      } else {
        console.error('Error fetching property managers:', data.error);
      }
    } catch (error) {
      console.error('Error fetching property managers:', error);
    } finally {
      setLoadingManagers(false);
    }
  };

  const fetchActivities = async (agencyId: string) => {
    setLoadingActivities(true);
    try {
      const response = await fetch(`/api/activities?agencyId=${agencyId}&limit=50`);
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

  const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      const response = await fetch(`/api/agency/users/${userId}/role`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ role: newRole.toUpperCase() }),
      });

      const data = await response.json();

      if (response.ok) {
        // Refresh users list
        if (agencyId) {
          fetchUsers(agencyId);
        }
        // Log activity
        try {
          await fetch(`/api/activities`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              type: 'role_changed',
              description: `User role changed to ${newRole}`,
              userId: userId,
              agencyId: agencyId,
            }),
          });
        } catch (logError) {
          console.error('Error logging activity:', logError);
        }
      } else {
        alert(data.error || 'Failed to change role');
      }
    } catch (error) {
      console.error('Error changing role:', error);
      alert('Failed to change role');
    }
  };

  // Create Role Form State
  const [roleFormData, setRoleFormData] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'MANAGER' as 'MANAGER' | 'INSPECTOR' | 'ADMIN',
    specialization: '',
    certifications: [] as string[],
  });
  const [roleFormLoading, setRoleFormLoading] = useState(false);
  const [roleFormError, setRoleFormError] = useState('');
  const [roleFormSuccess, setRoleFormSuccess] = useState(false);

  // Property Form State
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
    parking: '',
    petFriendly: false,
    status: 'AVAILABLE',
    managerId: '',
    imageUrls: [] as string[],
  });
  const [thumbnailFile, setThumbnailFile] = useState<File[]>([]);
  const [detailFiles, setDetailFiles] = useState<File[]>([]);
  const [propertyFormLoading, setPropertyFormLoading] = useState(false);
  const [propertyFormError, setPropertyFormError] = useState('');
  const [propertyFormSuccess, setPropertyFormSuccess] = useState(false);

  // AI Assistant state
  const [aiAssistantExpanded, setAiAssistantExpanded] = useState(false);
  const [aiDescription, setAiDescription] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  // Sidebar navigation items - ensure no duplicates
  const navItems = [
    { name: 'Dashboard', id: 'dashboard' as Tab, icon: '📊' },
    { name: 'Properties', id: 'properties' as Tab, icon: '🏠' },
    { name: 'Create Property', id: 'create-property' as Tab, icon: '🏗️' },
    { name: 'Create Roles', id: 'create-roles' as Tab, icon: '👤' },
    { name: 'Users', id: 'users' as Tab, icon: '👥' },
    { name: 'Activity Logs', id: 'activity-logs' as Tab, icon: '📝' },
    { name: 'Applications', id: 'applications' as Tab, icon: '📋' },
    { name: 'Settings', id: 'settings' as Tab, icon: '⚙️' },
  ].filter((item, index, self) => 
    // Remove duplicates by ID
    index === self.findIndex((t) => t.id === item.id)
  );

  const handleRoleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setRoleFormData({
      ...roleFormData,
      [name]: value,
    });
  };

  const handleRoleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRoleFormError('');
    setRoleFormSuccess(false);
    setRoleFormLoading(true);

    try {
      const userData = localStorage.getItem('user');
      if (!userData) {
        setRoleFormError('User session not found. Please log in again.');
        setRoleFormLoading(false);
        return;
      }

      const user = JSON.parse(userData);
      if (!user.agency || !user.agency.id) {
        setRoleFormError('Agency information not found.');
        setRoleFormLoading(false);
        return;
      }

      const response = await fetch('/api/agency/roles/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...roleFormData,
          agencyId: user.agency.id,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setRoleFormError(data.error || 'Failed to create role');
        setRoleFormLoading(false);
        return;
      }

      setRoleFormSuccess(true);
      setRoleFormData({
        name: '',
        email: '',
        phone: '',
        role: 'MANAGER',
        specialization: '',
        certifications: [],
      });

      // Reset success message after 3 seconds
      setTimeout(() => {
        setRoleFormSuccess(false);
      }, 3000);
    } catch (err) {
      setRoleFormError('An error occurred. Please try again.');
    } finally {
      setRoleFormLoading(false);
    }
  };

  const handlePropertyInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    
    setPropertyForm({
      ...propertyForm,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handlePropertySelectChange = (name: string, value: string) => {
    setPropertyForm({
      ...propertyForm,
      [name]: value,
    });
  };

  // AI Assistant handler
  const handleAIGenerate = async () => {
    if (!aiDescription.trim()) {
      setAiError('Please enter a property description');
      return;
    }

    setAiLoading(true);
    setAiError('');

    try {
      console.log('🤖 Requesting AI property generation...');
      console.log('Description:', aiDescription);

      const response = await fetch('/api/ai/generate-property', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ description: aiDescription }),
      });

      const data = await response.json();

      if (!response.ok) {
        console.error('❌ AI generation failed:', data.error);
        setAiError(data.error || 'Failed to generate property data');
        setAiLoading(false);
        return;
      }

      console.log('✅ AI property data generated successfully');
      console.log('Generated data:', data.data);

      // Auto-fill the form with generated data
      setPropertyForm({
        ...propertyForm,
        ...data.data,
      });

      // Clear the description and close the assistant
      setAiDescription('');
      setAiAssistantExpanded(false);
      setAiLoading(false);

      console.log('✅ Form auto-filled with AI data');
    } catch (error) {
      console.error('❌ AI generation error:', error);
      setAiError('An error occurred while generating property data');
      setAiLoading(false);
    }
  };

  const handlePropertySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPropertyFormError('');
    setPropertyFormSuccess(false);
    setPropertyFormLoading(true);

    try {
      if (!agencyId) {
        setPropertyFormError('Agency information not found.');
        setPropertyFormLoading(false);
        return;
      }

      // Validate property manager is selected
      if (!propertyForm.managerId || propertyForm.managerId.trim() === '') {
        setPropertyFormError('Please select a property manager.');
        setPropertyFormLoading(false);
        return;
      }

      const imageUrls: string[] = [];

      console.log('=== PROPERTY CREATION START ===');
      console.log('Thumbnail files:', thumbnailFile.length);
      console.log('Detail files:', detailFiles.length);

      // Upload thumbnail image if provided
      if (thumbnailFile.length > 0) {
        try {
          console.log('📤 Uploading thumbnail:', thumbnailFile[0].name);
          const thumbnailFormData = new FormData();
          thumbnailFormData.append('file', thumbnailFile[0]);
          thumbnailFormData.append('folder', 'properties');

          const thumbnailResponse = await fetch('/api/upload', {
            method: 'POST',
            body: thumbnailFormData,
          });

          if (thumbnailResponse.ok) {
            const thumbnailData = await thumbnailResponse.json();
            console.log('✅ Thumbnail uploaded successfully!');
            console.log('   URL:', thumbnailData.url);
            console.log('   Path:', thumbnailData.path);
            imageUrls.push(thumbnailData.url);
          } else {
            const error = await thumbnailResponse.json();
            console.error('❌ Thumbnail upload failed:', error.error);
            // Continue without thumbnail if upload fails
          }
        } catch (error) {
          console.error('❌ Thumbnail upload error:', error);
          // Continue without thumbnail if upload fails
        }
      }

      // Upload detail images if any
      if (detailFiles.length > 0) {
        try {
          console.log(`📤 Uploading ${detailFiles.length} detail image(s)...`);
          const uploadPromises = detailFiles.map(async (file, index) => {
            try {
              console.log(`   Uploading detail image ${index + 1}:`, file.name);
              const formData = new FormData();
              formData.append('file', file);
              formData.append('folder', 'properties');

              const response = await fetch('/api/upload', {
                method: 'POST',
                body: formData,
              });

              if (!response.ok) {
                const error = await response.json();
                console.error(`   ❌ Detail image ${index + 1} upload failed:`, error.error);
                return null;
              }

              const data = await response.json();
              console.log(`   ✅ Detail image ${index + 1} uploaded successfully!`);
              console.log(`      URL:`, data.url);
              console.log(`      Path:`, data.path);
              return data.url;
            } catch (error) {
              console.error(`   ❌ Detail image ${index + 1} upload error:`, error);
              return null;
            }
          });

          const detailUrls = await Promise.all(uploadPromises);
          // Filter out null values (failed uploads)
          const validUrls = detailUrls.filter((url): url is string => url !== null);
          imageUrls.push(...validUrls);
          console.log(`✅ ${validUrls.length} of ${detailFiles.length} detail images uploaded successfully`);
        } catch (error) {
          console.error('❌ Detail images upload error:', error);
          // Continue without detail images if upload fails
        }
      }

      console.log('📋 Total image URLs:', imageUrls.length);
      console.log('   URLs:', imageUrls);

      // Create property with image URLs
      console.log('📝 Creating property with data:', {
        title: propertyForm.title,
        address: propertyForm.address,
        imageCount: imageUrls.length,
      });

      const response = await fetch('/api/agency/properties', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...propertyForm,
          agencyId: agencyId,
          imageUrls: imageUrls,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        console.error('❌ Property creation failed:', data.error);
        setPropertyFormError(data.error || 'Failed to create property');
        setPropertyFormLoading(false);
        return;
      }

      console.log('✅ Property created successfully!');
      console.log('   Property ID:', data.property?.id);
      console.log('   Property Title:', data.property?.title);
      console.log('   Images saved:', data.property?.images?.length || 0);
      console.log('=== PROPERTY CREATION SUCCESS ===');
      
      setPropertyFormSuccess(true);
      setPropertyForm({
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
        parking: '',
        petFriendly: false,
        status: 'AVAILABLE',
        managerId: '',
        imageUrls: [],
      });
      setThumbnailFile([]);
      setDetailFiles([]);

      // Refresh property managers list and properties
      fetchPropertyManagers(agencyId);
      setTimeout(() => {
        setActiveTab('properties');
        fetchProperties(agencyId);
      }, 1500);
    } catch (err) {
      console.error('Property creation error:', err);
      setPropertyFormError('An error occurred. Please try again.');
    } finally {
      setPropertyFormLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      AVAILABLE: 'bg-green-100 text-green-800 border-green-200',
      PENDING: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      RENTED: 'bg-blue-100 text-blue-800 border-blue-200',
      INACTIVE: 'bg-gray-100 text-gray-800 border-gray-200',
    };
    return (
      <span
        className={`px-3 py-1 rounded-full text-xs font-medium border ${
          styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-800 border-gray-200'
        }`}
      >
        {status.charAt(0) + status.slice(1).toLowerCase()}
      </span>
    );
  };

  const filteredProperties = properties.filter(
    (property) => propertyFilter === 'all' || property.status === propertyFilter
  );

  // Render Dashboard Tab
  const renderDashboardTab = () => {
    const availableProperties = properties.filter((p) => p.status === 'AVAILABLE').length;
    const rentedProperties = properties.filter((p) => p.status === 'RENTED').length;
    const pendingProperties = properties.filter((p) => p.status === 'PENDING').length;
    const inactiveProperties = properties.filter((p) => p.status === 'INACTIVE').length;
    
    // Calculate total monthly revenue
    const totalMonthlyRevenue = properties
      .filter((p) => p.status === 'RENTED')
      .reduce((sum, p) => sum + (p.price || 0), 0);
    
    // Calculate occupancy rate
    const occupancyRate = properties.length > 0 
      ? ((rentedProperties / properties.length) * 100).toFixed(1)
      : '0';
    
    // Get team statistics
    const managers = users.filter((u) => u.role === 'manager');
    const inspectors = users.filter((u) => u.role === 'inspector');
    const admins = users.filter((u) => u.role === 'admin' || u.role === 'owner');
    
    // Get property managers with their assigned properties
    const managersWithProperties = managers.map((manager) => {
      const assignedProperties = properties.filter((p) => p.manager?.user.id === manager.id);
      return {
        ...manager,
        propertiesCount: assignedProperties.length,
        properties: assignedProperties,
      };
    });
    
    // Properties by type
    const propertiesByType = properties.reduce((acc, p) => {
      acc[p.propertyType] = (acc[p.propertyType] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    // Recent properties (last 5)
    const recentProperties = [...properties]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);

    return (
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Dashboard Overview
          </h1>
          <p className="text-muted-foreground">
            Comprehensive view of your agency performance, team, and properties
          </p>
        </div>

        {/* Key Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Total Properties</CardDescription>
              <CardTitle className="text-3xl">{properties.length}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xs text-muted-foreground">
                {availableProperties} available, {rentedProperties} rented
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Monthly Revenue</CardDescription>
              <CardTitle className="text-3xl text-green-600">
                ${totalMonthlyRevenue.toLocaleString()}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xs text-muted-foreground">
                From {rentedProperties} rented properties
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Occupancy Rate</CardDescription>
              <CardTitle className="text-3xl text-blue-600">{occupancyRate}%</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xs text-muted-foreground">
                {rentedProperties} of {properties.length} properties occupied
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Team Members</CardDescription>
              <CardTitle className="text-3xl">{users.length}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xs text-muted-foreground">
                {managers.length} managers, {inspectors.length} inspectors
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Property Status Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="border-green-200 bg-green-50/50">
            <CardHeader className="pb-2">
              <CardDescription className="text-green-700">Available</CardDescription>
              <CardTitle className="text-2xl text-green-700">{availableProperties}</CardTitle>
            </CardHeader>
          </Card>
          
          <Card className="border-blue-200 bg-blue-50/50">
            <CardHeader className="pb-2">
              <CardDescription className="text-blue-700">Rented</CardDescription>
              <CardTitle className="text-2xl text-blue-700">{rentedProperties}</CardTitle>
            </CardHeader>
          </Card>
          
          <Card className="border-yellow-200 bg-yellow-50/50">
            <CardHeader className="pb-2">
              <CardDescription className="text-yellow-700">Pending</CardDescription>
              <CardTitle className="text-2xl text-yellow-700">{pendingProperties}</CardTitle>
            </CardHeader>
          </Card>
          
          <Card className="border-gray-200 bg-gray-50/50">
            <CardHeader className="pb-2">
              <CardDescription className="text-gray-700">Inactive</CardDescription>
              <CardTitle className="text-2xl text-gray-700">{inactiveProperties}</CardTitle>
            </CardHeader>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Property Managers Overview */}
          <Card>
            <CardHeader>
              <CardTitle>Property Managers</CardTitle>
              <CardDescription>Managers and their assigned properties</CardDescription>
            </CardHeader>
            <CardContent>
              {loadingManagers ? (
                <div className="p-8 text-center text-muted-foreground">Loading managers...</div>
              ) : managersWithProperties.length === 0 ? (
                <div className="p-8 text-center">
                  <p className="text-muted-foreground mb-4">No property managers yet</p>
                  <Button onClick={() => setActiveTab('create-roles')} size="sm">
                    Create Manager
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {managersWithProperties.map((manager) => (
                    <div
                      key={manager.id}
                      className="p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <h4 className="font-semibold text-foreground">{manager.name}</h4>
                          <p className="text-sm text-muted-foreground">{manager.email}</p>
                          {manager.phone && (
                            <p className="text-xs text-muted-foreground mt-1">{manager.phone}</p>
                          )}
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-primary">
                            {manager.propertiesCount}
                          </div>
                          <div className="text-xs text-muted-foreground">Properties</div>
                        </div>
                      </div>
                      
                      {manager.properties.length > 0 && (
                        <div className="mt-3 pt-3 border-t">
                          <p className="text-xs font-medium text-muted-foreground mb-2">
                            Assigned Properties:
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {manager.properties.slice(0, 3).map((prop) => (
                              <span
                                key={prop.id}
                                className="text-xs px-2 py-1 bg-primary/10 text-primary rounded"
                              >
                                {prop.title}
                              </span>
                            ))}
                            {manager.properties.length > 3 && (
                              <span className="text-xs px-2 py-1 bg-muted text-muted-foreground rounded">
                                +{manager.properties.length - 3} more
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                      
                      <div className="mt-2 flex items-center gap-2">
                        <span
                          className={`text-xs px-2 py-0.5 rounded ${
                            manager.status === 'active'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {manager.status}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          Joined {new Date(manager.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Team Overview */}
          <Card>
            <CardHeader>
              <CardTitle>Team Overview</CardTitle>
              <CardDescription>Your agency team members</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                        <span className="text-blue-600 font-semibold">👔</span>
                      </div>
                      <div>
                        <h4 className="font-semibold">Agency Admins</h4>
                        <p className="text-sm text-muted-foreground">Full access to agency</p>
                      </div>
                    </div>
                    <div className="text-2xl font-bold text-primary">{admins.length}</div>
                  </div>
                  {admins.length > 0 && (
                    <div className="mt-2 space-y-1">
                      {admins.slice(0, 3).map((admin) => (
                        <div key={admin.id} className="text-sm text-muted-foreground">
                          • {admin.name} ({admin.email})
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                        <span className="text-green-600 font-semibold">🏠</span>
                      </div>
                      <div>
                        <h4 className="font-semibold">Property Managers</h4>
                        <p className="text-sm text-muted-foreground">Manage properties</p>
                      </div>
                    </div>
                    <div className="text-2xl font-bold text-primary">{managers.length}</div>
                  </div>
                  {managers.length > 0 && (
                    <div className="mt-2 space-y-1">
                      {managers.slice(0, 3).map((manager) => (
                        <div key={manager.id} className="text-sm text-muted-foreground">
                          • {manager.name} - {manager.propertiesAssigned} properties
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                        <span className="text-purple-600 font-semibold">🔍</span>
                      </div>
                      <div>
                        <h4 className="font-semibold">Inspectors</h4>
                        <p className="text-sm text-muted-foreground">Conduct inspections</p>
                      </div>
                    </div>
                    <div className="text-2xl font-bold text-primary">{inspectors.length}</div>
                  </div>
                  {inspectors.length > 0 && (
                    <div className="mt-2 space-y-1">
                      {inspectors.slice(0, 3).map((inspector) => (
                        <div key={inspector.id} className="text-sm text-muted-foreground">
                          • {inspector.name} ({inspector.email})
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              
              <div className="mt-4 pt-4 border-t">
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => setActiveTab('users')}
                >
                  View All Team Members
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Properties by Type */}
        {Object.keys(propertiesByType).length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Properties by Type</CardTitle>
              <CardDescription>Distribution of property types</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {Object.entries(propertiesByType).map(([type, count]) => (
                  <div key={type} className="p-4 border rounded-lg text-center">
                    <div className="text-2xl font-bold text-primary mb-1">{count}</div>
                    <div className="text-sm text-muted-foreground capitalize">{type}</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Recent Properties */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Recent Properties</CardTitle>
                <CardDescription>Latest properties added to your portfolio</CardDescription>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setActiveTab('properties')}
              >
                View All →
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {loadingProperties ? (
              <div className="p-8 text-center text-muted-foreground">
                Loading properties...
              </div>
            ) : recentProperties.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-muted-foreground mb-4">
                  No properties yet. Create your first property!
                </p>
                <Button onClick={() => setActiveTab('create-property')}>
                  Create Property
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {recentProperties.map((property) => (
                  <div
                    key={property.id}
                    className="p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h4 className="font-semibold text-foreground mb-1">
                              {property.title}
                            </h4>
                            <p className="text-sm text-muted-foreground">
                              {property.address}, {property.city}, {property.state}
                            </p>
                          </div>
                          <div className="text-right ml-4">
                            <div className="text-xl font-bold text-primary">
                              ${property.price.toLocaleString()}
                            </div>
                            <div className="text-xs text-muted-foreground">per month</div>
                          </div>
                        </div>
                        
                        <div className="flex flex-wrap items-center gap-4 mb-2">
                          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                            <span>🛏️</span>
                            <span>{property.bedrooms} Bed</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                            <span>🚿</span>
                            <span>{property.bathrooms} Bath</span>
                          </div>
                          {property.squareFeet && (
                            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                              <span>📐</span>
                              <span>{property.squareFeet.toLocaleString()} sq ft</span>
                            </div>
                          )}
                          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                            <span>🏘️</span>
                            <span className="capitalize">{property.propertyType}</span>
                          </div>
                        </div>

                        {property.manager && (
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-xs text-muted-foreground">Manager:</span>
                            <span className="text-xs font-medium text-foreground">
                              {property.manager.user.name}
                            </span>
                          </div>
                        )}

                        <div className="flex items-center gap-3 mt-3">
                          {getStatusBadge(property.status)}
                          <span className="text-xs text-muted-foreground">
                            Created {new Date(property.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  };

  // Render Properties Tab
  const renderPropertiesTab = () => {
    return (
      <div>
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-[#1a1a1a] mb-2">
              Properties Management
            </h1>
            <p className="text-[#64748b] text-sm">
              Manage all your rental properties ({properties.length})
            </p>
          </div>
          <button
            onClick={() => setActiveTab('create-property')}
            className="bg-[#2563eb] text-white px-4 py-2 rounded-lg hover:bg-[#1e40af] transition-colors font-medium flex items-center gap-2"
          >
            <span>➕</span>
            <span>Create Property</span>
          </button>
        </div>

        <div className="mb-6">
          <div className="bg-white p-4 rounded-lg border border-[#e2e8f0]">
            <div className="flex gap-2">
              {(['all', 'AVAILABLE', 'PENDING', 'RENTED', 'INACTIVE'] as const).map((status) => (
                <button
                  key={status}
                  onClick={() => setPropertyFilter(status)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    propertyFilter === status
                      ? 'bg-[#2563eb] text-white'
                      : 'bg-[#f8fafc] text-[#64748b] hover:bg-[#e2e8f0]'
                  }`}
                >
                  {status === 'all' ? 'All' : status.charAt(0) + status.slice(1).toLowerCase()}
                </button>
              ))}
            </div>
          </div>
        </div>

        {loadingProperties ? (
          <div className="bg-white rounded-lg border border-[#e2e8f0] p-8 text-center">
            <p className="text-[#64748b]">Loading properties...</p>
          </div>
        ) : properties.length === 0 ? (
          <div className="bg-white rounded-lg border border-[#e2e8f0] p-8 text-center">
            <p className="text-[#64748b] mb-4">No properties found. Create your first property!</p>
            <button
              onClick={() => setActiveTab('create-property')}
              className="bg-[#2563eb] text-white px-6 py-2 rounded-lg hover:bg-[#1e40af] transition-colors font-medium"
            >
              Create Property
            </button>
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
                      Manager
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
                  {filteredProperties.map((property) => (
                    <tr key={property.id} className="hover:bg-[#f8fafc]">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-[#1a1a1a]">{property.title}</div>
                        <div className="text-xs text-[#64748b]">{property.bedrooms} bed, {property.bathrooms} bath</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-[#1a1a1a]">{property.address}, {property.city}, {property.state}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-semibold text-[#2563eb]">${property.price}/mo</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-[#1a1a1a]">{property.manager?.user.name || 'Unassigned'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(property.status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button className="text-[#2563eb] hover:text-[#1e40af] text-sm font-medium">
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    );
  };

  // Render Create Property Tab
  const renderCreatePropertyTab = () => {
    return (
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-semibold text-foreground mb-1">
            Create New Property
          </h1>
          <p className="text-muted-foreground text-sm">
            Add a new property to your agency and assign a property manager
          </p>
        </div>

        {propertyFormError && (
          <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md">
            <p className="text-destructive text-sm">{propertyFormError}</p>
          </div>
        )}

        {propertyFormSuccess && (
          <div className="p-3 bg-green-50 border border-green-200 rounded-md">
            <p className="text-green-800 text-sm">Property created successfully!</p>
          </div>
        )}

        <form onSubmit={handlePropertySubmit} className="space-y-4">
          {/* Basic Information */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Basic Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid md:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="title">
                    Property Title <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="title"
                    name="title"
                    value={propertyForm.title}
                    onChange={handlePropertyInputChange}
                    required
                    placeholder="e.g., Luxury Downtown Apartment"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="propertyType">
                    Property Type <span className="text-destructive">*</span>
                  </Label>
                  <Select
                    value={propertyForm.propertyType}
                    onValueChange={(value) => handlePropertySelectChange('propertyType', value)}
                  >
                    <SelectTrigger className="w-full" id="propertyType">
                      <SelectValue placeholder="Select property type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="apartment">Apartment</SelectItem>
                      <SelectItem value="house">House</SelectItem>
                      <SelectItem value="condo">Condo</SelectItem>
                      <SelectItem value="townhouse">Townhouse</SelectItem>
                      <SelectItem value="studio">Studio</SelectItem>
                      <SelectItem value="duplex">Duplex</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="md:col-span-2 space-y-1.5">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    name="description"
                    value={propertyForm.description}
                    onChange={handlePropertyInputChange}
                    rows={3}
                    placeholder="Describe the property, its features, and amenities..."
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Location */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Location</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid md:grid-cols-2 gap-3">
                <div className="md:col-span-2 space-y-1.5">
                  <Label htmlFor="address">
                    Street Address <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="address"
                    name="address"
                    value={propertyForm.address}
                    onChange={handlePropertyInputChange}
                    required
                    placeholder="123 Main Street"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="city">
                    City <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="city"
                    name="city"
                    value={propertyForm.city}
                    onChange={handlePropertyInputChange}
                    required
                    placeholder="New York"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="state">
                    State <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="state"
                    name="state"
                    value={propertyForm.state}
                    onChange={handlePropertyInputChange}
                    required
                    placeholder="NY"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="zipCode">
                    ZIP Code <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="zipCode"
                    name="zipCode"
                    value={propertyForm.zipCode}
                    onChange={handlePropertyInputChange}
                    required
                    placeholder="10001"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Property Details */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Property Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid md:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="price">
                    Monthly Rent ($) <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="price"
                    name="price"
                    type="number"
                    value={propertyForm.price}
                    onChange={handlePropertyInputChange}
                    required
                    min="0"
                    step="0.01"
                    placeholder="2500"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="bedrooms">
                    Bedrooms <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="bedrooms"
                    name="bedrooms"
                    type="number"
                    value={propertyForm.bedrooms}
                    onChange={handlePropertyInputChange}
                    required
                    min="0"
                    placeholder="2"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="bathrooms">
                    Bathrooms <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="bathrooms"
                    name="bathrooms"
                    type="number"
                    value={propertyForm.bathrooms}
                    onChange={handlePropertyInputChange}
                    required
                    min="0"
                    step="0.5"
                    placeholder="2"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="squareFeet">Square Feet</Label>
                  <Input
                    id="squareFeet"
                    name="squareFeet"
                    type="number"
                    value={propertyForm.squareFeet}
                    onChange={handlePropertyInputChange}
                    min="0"
                    placeholder="1200"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="yearBuilt">Year Built</Label>
                  <Input
                    id="yearBuilt"
                    name="yearBuilt"
                    type="number"
                    value={propertyForm.yearBuilt}
                    onChange={handlePropertyInputChange}
                    min="1800"
                    max={new Date().getFullYear()}
                    placeholder="2020"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="parking">Parking</Label>
                  <Input
                    id="parking"
                    name="parking"
                    value={propertyForm.parking}
                    onChange={handlePropertyInputChange}
                    placeholder="Garage, Street, etc."
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="status">
                    Status <span className="text-destructive">*</span>
                  </Label>
                  <Select
                    value={propertyForm.status}
                    onValueChange={(value) => handlePropertySelectChange('status', value)}
                  >
                    <SelectTrigger className="w-full" id="status">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="AVAILABLE">Available</SelectItem>
                      <SelectItem value="RENTED">Rented</SelectItem>
                      <SelectItem value="PENDING">Pending</SelectItem>
                      <SelectItem value="INACTIVE">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="md:col-span-2 flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="petFriendly"
                    name="petFriendly"
                    checked={propertyForm.petFriendly}
                    onChange={handlePropertyInputChange}
                    className="w-4 h-4 rounded border-input"
                  />
                  <Label htmlFor="petFriendly" className="cursor-pointer">Pet Friendly</Label>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Property Images */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Property Images</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Thumbnail Image - Optional */}
              <div className="space-y-2">
                <Dropzone
                  label="Thumbnail Image"
                  description="Main image displayed in property listings (optional)"
                  required={false}
                  files={thumbnailFile}
                  onDrop={(files) => setThumbnailFile(files)}
                  onRemove={(index) => setThumbnailFile(thumbnailFile.filter((_, i) => i !== index))}
                  maxFiles={1}
                  maxSize={5 * 1024 * 1024} // 5MB
                />
              </div>

              {/* Detail Images - Optional */}
              <div className="space-y-2">
                <Dropzone
                  label="Additional Images"
                  description="Additional property images for gallery (optional)"
                  files={detailFiles}
                  onDrop={(files) => setDetailFiles([...detailFiles, ...files])}
                  onRemove={(index) => setDetailFiles(detailFiles.filter((_, i) => i !== index))}
                  maxFiles={10}
                  maxSize={5 * 1024 * 1024} // 5MB
                />
              </div>
            </CardContent>
          </Card>

          {/* Property Manager Assignment */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Assign Property Manager</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="managerId">
                  Property Manager <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={propertyForm.managerId || ''}
                  onValueChange={(value) => handlePropertySelectChange('managerId', value)}
                  required
                >
                  <SelectTrigger className="w-full" id="managerId">
                    <SelectValue placeholder="Select a property manager" />
                  </SelectTrigger>
                  <SelectContent>
                    {propertyManagers.length > 0 ? (
                      propertyManagers.map((manager) => (
                        <SelectItem key={manager.id} value={manager.id}>
                          {manager.name} - {manager.email}
                        </SelectItem>
                      ))
                    ) : (
                      <SelectItem value="" disabled>No managers available</SelectItem>
                    )}
                  </SelectContent>
                </Select>
                {propertyManagers.length === 0 && (
                  <p className="text-xs text-muted-foreground mt-1">
                    No property managers available. Create one in the "Create Roles" tab.
                  </p>
                )}
                {!propertyForm.managerId && propertyManagers.length > 0 && (
                  <p className="text-xs text-destructive mt-1">
                    Please select a property manager to continue.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Submit Button */}
          <div className="flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setActiveTab('properties')}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={propertyFormLoading}
            >
              {propertyFormLoading ? 'Creating...' : 'Create Property'}
            </Button>
          </div>
        </form>

        {/* AI Assistant Floating Button */}
        {activeTab === 'create-property' && (
          <div className="fixed bottom-6 right-6 z-50">
            {!aiAssistantExpanded ? (
              <button
                onClick={() => setAiAssistantExpanded(true)}
                className="w-14 h-14 bg-[#2563eb] text-white rounded-full shadow-lg hover:bg-[#1e40af] transition-all duration-300 flex items-center justify-center hover:scale-110"
                title="AI Assistant - Auto-fill form"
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
                    d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                  />
                </svg>
              </button>
            ) : (
              <Card className="w-96 shadow-2xl">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base flex items-center gap-2">
                      <svg
                        className="w-5 h-5 text-[#2563eb]"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                        />
                      </svg>
                      AI Property Assistant
                    </CardTitle>
                    <button
                      onClick={() => {
                        setAiAssistantExpanded(false);
                        setAiDescription('');
                        setAiError('');
                      }}
                      className="text-muted-foreground hover:text-foreground"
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
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    </button>
                  </div>
                  <CardDescription className="text-xs">
                    Describe your property and AI will auto-fill the form
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-2">
                    <Label htmlFor="ai-description">Property Description</Label>
                    <Textarea
                      id="ai-description"
                      value={aiDescription}
                      onChange={(e) => {
                        setAiDescription(e.target.value);
                        setAiError('');
                      }}
                      placeholder="e.g., A beautiful 2-bedroom apartment in downtown New York, 1200 sqft, modern kitchen, parking available, pet-friendly, $2500/month..."
                      rows={4}
                      disabled={aiLoading}
                    />
                  </div>

                  {aiError && (
                    <div className="p-2 bg-destructive/10 border border-destructive/20 rounded-md">
                      <p className="text-destructive text-xs">{aiError}</p>
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <Button
                      onClick={handleAIGenerate}
                      disabled={aiLoading || !aiDescription.trim()}
                      className="flex-1"
                      size="sm"
                    >
                      {aiLoading ? (
                        <>
                          <svg
                            className="animate-spin -ml-1 mr-2 h-4 w-4"
                            fill="none"
                            viewBox="0 0 24 24"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            />
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                            />
                          </svg>
                          Generating...
                        </>
                      ) : (
                        <>
                          <svg
                            className="w-4 h-4 mr-2"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M13 10V3L4 14h7v7l9-11h-7z"
                            />
                          </svg>
                          Generate & Fill Form
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    );
  };

  // Render Create Roles Tab
  const renderCreateRolesTab = () => {
    const certificationsList = [
      'Certified Home Inspector',
      'Structural Assessment',
      'Commercial Inspector',
      'Electrical Systems',
      'HVAC Specialist',
      'Building Code Expert',
      'Code Compliance Expert',
      'Master Inspector',
    ];

    const roleDescriptions = {
      MANAGER: {
        title: 'Property Manager',
        icon: '🏠',
        description: 'Manages properties, handles tenant relations, coordinates maintenance, and oversees property operations.',
        features: ['Manage properties', 'Handle tenant relations', 'Coordinate maintenance', 'Track property performance'],
      },
      INSPECTOR: {
        title: 'Inspector',
        icon: '🔍',
        description: 'Conducts property inspections, documents conditions, identifies issues, and creates inspection reports.',
        features: ['Conduct inspections', 'Document property conditions', 'Create inspection reports', 'Identify maintenance needs'],
      },
      ADMIN: {
        title: 'Agency Admin',
        icon: '👔',
        description: 'Manages agency operations, creates roles, oversees team members, and has full access to agency features.',
        features: ['Manage team members', 'Create roles', 'Oversee operations', 'Full agency access'],
      },
    };

    const selectedRoleInfo = roleDescriptions[roleFormData.role];

    return (
      <div>
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-[#1a1a1a] mb-2">
            Create New Team Member
          </h1>
          <p className="text-[#64748b] text-sm">
            Add team members to your agency. They will receive login credentials via email.
          </p>
        </div>

        {roleFormError && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm flex items-start gap-3">
            <svg className="w-5 h-5 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <div>{roleFormError}</div>
          </div>
        )}

        {roleFormSuccess && (
          <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm flex items-start gap-3">
            <svg className="w-5 h-5 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <div>
              <strong>Success!</strong> Role created successfully. The user will receive login credentials via email.
            </div>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Role Information Card */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg border border-[#e2e8f0] p-6 sticky top-6">
              <div className="text-center mb-6">
                <div className="text-5xl mb-3">{selectedRoleInfo.icon}</div>
                <h3 className="text-lg font-semibold text-[#1a1a1a] mb-2">
                  {selectedRoleInfo.title}
                </h3>
                <p className="text-sm text-[#64748b] leading-relaxed">
                  {selectedRoleInfo.description}
                </p>
              </div>

              <div className="border-t border-[#e2e8f0] pt-4">
                <h4 className="text-sm font-semibold text-[#1a1a1a] mb-3">Key Responsibilities:</h4>
                <ul className="space-y-2">
                  {selectedRoleInfo.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-[#64748b]">
                      <svg className="w-4 h-4 text-[#2563eb] mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 p-4 bg-[#eff6ff] rounded-lg border border-[#bfdbfe]">
                <div className="flex items-start gap-2">
                  <svg className="w-5 h-5 text-[#2563eb] mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                  <div className="text-xs text-[#1e40af]">
                    <strong>Note:</strong> Login credentials will be automatically generated and sent to the provided email address.
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Form Card */}
          <div className="lg:col-span-2">
            <form onSubmit={handleRoleSubmit} className="bg-white rounded-lg border border-[#e2e8f0] p-6 space-y-6">
              {/* Role Selection */}
              <div className="bg-gradient-to-r from-[#eff6ff] to-[#dbeafe] rounded-lg p-5 border border-[#bfdbfe]">
                <label htmlFor="role" className="block text-sm font-semibold text-[#1a1a1a] mb-3">
                  Select Role Type *
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {(['MANAGER', 'INSPECTOR', 'ADMIN'] as const).map((roleOption) => {
                    const roleInfo = roleDescriptions[roleOption];
                    const isSelected = roleFormData.role === roleOption;
                    return (
                      <button
                        key={roleOption}
                        type="button"
                        onClick={() => setRoleFormData({ ...roleFormData, role: roleOption })}
                        className={`p-4 rounded-lg border-2 transition-all text-left ${
                          isSelected
                            ? 'border-[#2563eb] bg-white shadow-md'
                            : 'border-[#e2e8f0] bg-white hover:border-[#cbd5e1]'
                        }`}
                      >
                        <div className="text-2xl mb-2">{roleInfo.icon}</div>
                        <div className={`text-sm font-semibold ${isSelected ? 'text-[#2563eb]' : 'text-[#1a1a1a]'}`}>
                          {roleInfo.title}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Basic Information */}
              <div className="border border-[#e2e8f0] rounded-lg p-5">
                <h3 className="text-base font-semibold text-[#1a1a1a] mb-4 flex items-center gap-2">
                  <svg className="w-5 h-5 text-[#2563eb]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  Personal Information
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="name">
                      Full Name <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="name"
                      name="name"
                      value={roleFormData.name}
                      onChange={handleRoleInputChange}
                      required
                      placeholder="Enter full name"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="email">
                      Email Address <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      type="email"
                      id="email"
                      name="email"
                      value={roleFormData.email}
                      onChange={handleRoleInputChange}
                      required
                      placeholder="email@example.com"
                    />
                  </div>
                </div>

                <div className="mt-4 space-y-1.5">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={roleFormData.phone}
                    onChange={handleRoleInputChange}
                    placeholder="+1 (555) 123-4567"
                  />
                </div>
              </div>

              {/* Inspector Specific Fields */}
              {roleFormData.role === 'INSPECTOR' && (
                <div className="border border-[#e2e8f0] rounded-lg p-5">
                  <h3 className="text-base font-semibold text-[#1a1a1a] mb-4 flex items-center gap-2">
                    <svg className="w-5 h-5 text-[#2563eb]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                    </svg>
                    Inspector Qualifications
                  </h3>
                  <div className="mb-4 space-y-1.5">
                    <Label htmlFor="specialization">Specialization Area</Label>
                    <Input
                      id="specialization"
                      name="specialization"
                      value={roleFormData.specialization}
                      onChange={handleRoleInputChange}
                      placeholder="e.g., Residential Properties, Commercial Buildings"
                    />
                    <p className="text-xs text-muted-foreground">Specify the inspector's area of expertise</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#1a1a1a] mb-3">
                      Professional Certifications
                    </label>
                    <div className="grid md:grid-cols-2 gap-3">
                      {certificationsList.map((cert) => (
                        <label
                          key={cert}
                          className={`flex items-center gap-3 p-3 border-2 rounded-lg cursor-pointer transition-all ${
                            roleFormData.certifications.includes(cert)
                              ? 'border-[#2563eb] bg-[#eff6ff]'
                              : 'border-[#e2e8f0] bg-white hover:border-[#cbd5e1] hover:bg-[#f8fafc]'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={roleFormData.certifications.includes(cert)}
                            onChange={() => {
                              setRoleFormData({
                                ...roleFormData,
                                certifications: roleFormData.certifications.includes(cert)
                                  ? roleFormData.certifications.filter((c) => c !== cert)
                                  : [...roleFormData.certifications, cert],
                              });
                            }}
                            className="w-4 h-4 text-[#2563eb] border-[#e2e8f0] rounded focus:ring-2 focus:ring-[#2563eb]"
                          />
                          <span className="text-sm text-[#1a1a1a] font-medium">{cert}</span>
                        </label>
                      ))}
                    </div>
                    {roleFormData.certifications.length > 0 && (
                      <div className="mt-3 p-3 bg-[#f0fdf4] border border-[#86efac] rounded-lg">
                        <p className="text-xs text-[#166534]">
                          <strong>Selected:</strong> {roleFormData.certifications.length} certification(s)
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Summary Card */}
              <div className="bg-gradient-to-r from-[#f0fdf4] to-[#dcfce7] rounded-lg p-5 border border-[#86efac]">
                <div className="flex items-start gap-3">
                  <svg className="w-6 h-6 text-[#16a34a] mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                  <div>
                    <h4 className="text-sm font-semibold text-[#166534] mb-1">What happens next?</h4>
                    <ul className="text-xs text-[#166534] space-y-1.5">
                      <li className="flex items-start gap-2">
                        <span className="mt-0.5">•</span>
                        <span>A user account will be created with the selected role</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="mt-0.5">•</span>
                        <span>A secure password will be automatically generated</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="mt-0.5">•</span>
                        <span>Login credentials will be sent to the provided email address</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="mt-0.5">•</span>
                        <span>The new team member can immediately access their dashboard</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex justify-end gap-3 pt-4 border-t border-[#e2e8f0]">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setActiveTab('users')}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={roleFormLoading}
                >
                  {roleFormLoading ? 'Creating...' : 'Create Team Member'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  };

  // Render Users Tab
  const renderUsersTab = () => {
    return (
      <div>
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-[#1a1a1a] mb-2">
            Users Management
          </h1>
          <p className="text-[#64748b] text-sm">
            Manage users, managers, and inspectors in your agency ({users.length})
          </p>
        </div>

        {loadingUsers ? (
          <div className="bg-white rounded-lg border border-[#e2e8f0] p-8 text-center">
            <p className="text-[#64748b]">Loading users...</p>
          </div>
        ) : users.length === 0 ? (
          <div className="bg-white rounded-lg border border-[#e2e8f0] p-8 text-center">
            <p className="text-[#64748b]">No users found. Create roles to add users to your agency.</p>
          </div>
        ) : (
          <div className="bg-white rounded-lg border border-[#e2e8f0] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-[#f8fafc] border-b border-[#e2e8f0]">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-[#64748b] uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-[#64748b] uppercase tracking-wider">
                      Email
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-[#64748b] uppercase tracking-wider">
                      Phone
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-[#64748b] uppercase tracking-wider">
                      Role
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-[#64748b] uppercase tracking-wider">
                      Properties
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
                  {users.map((user) => (
                    <tr key={user.id} className="hover:bg-[#f8fafc]">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-[#1a1a1a]">{user.name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-[#1a1a1a]">{user.email}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-[#1a1a1a]">{user.phone || 'N/A'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-3 py-1 rounded-full text-xs font-medium border bg-[#eff6ff] text-[#2563eb] border-[#2563eb]">
                          {user.role.charAt(0) + user.role.slice(1).toLowerCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-[#1a1a1a]">{user.propertiesAssigned}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${
                          user.status === 'ACTIVE' 
                            ? 'bg-green-100 text-green-800 border-green-200' 
                            : 'bg-gray-100 text-gray-800 border-gray-200'
                        }`}>
                          {user.status.charAt(0) + user.status.slice(1).toLowerCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <select
                            value={user.role}
                            onChange={(e) => handleRoleChange(user.id, e.target.value)}
                            className="px-2 py-1 text-xs border border-[#e2e8f0] rounded focus:outline-none focus:ring-2 focus:ring-[#2563eb]"
                          >
                            <option value="owner">Owner</option>
                            <option value="manager">Manager</option>
                            <option value="inspector">Inspector</option>
                            <option value="admin">Admin</option>
                          </select>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    );
  };

  // Render Applications Tab
  const renderApplicationsTab = () => {
    return (
      <div>
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-[#1a1a1a] mb-2">
            Rental Applications
          </h1>
          <p className="text-[#64748b] text-sm">
            Review and manage rental applications
          </p>
        </div>
        <div className="bg-white p-8 rounded-lg border border-[#e2e8f0] text-center">
          <p className="text-[#64748b]">Applications management coming soon...</p>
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
            View all activities and actions performed in your agency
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
                    <th className="px-6 py-3 text-left text-xs font-semibold text-[#64748b] uppercase tracking-wider">User</th>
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
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-[#64748b]">
                        {activity.userName}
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

  // Render Settings Tab
  const renderSettingsTab = () => {
    return (
      <div>
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-[#1a1a1a] mb-2">
            Settings
          </h1>
          <p className="text-[#64748b] text-sm">
            Configure your agency settings
          </p>
        </div>
        <div className="bg-white p-8 rounded-lg border border-[#e2e8f0] text-center">
          <p className="text-[#64748b]">Settings page coming soon...</p>
        </div>
      </div>
    );
  };

  // Render content based on active tab
  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return renderDashboardTab();
      case 'properties':
        return renderPropertiesTab();
      case 'create-property':
        return renderCreatePropertyTab();
      case 'create-roles':
        return renderCreateRolesTab();
      case 'users':
        return renderUsersTab();
      case 'activity-logs':
        return renderActivityLogsTab();
      case 'applications':
        return renderApplicationsTab();
      case 'settings':
        return renderSettingsTab();
      default:
        return renderDashboardTab();
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col">
      <div className="flex flex-1">
      {/* Welcome Popup */}
      {showWelcomePopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full mx-4 transform transition-all duration-300 animate-scaleIn">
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
                Welcome to <span className="font-semibold text-[#2563eb]">{agencyName || 'your agency'}</span> dashboard
              </p>
              <p className="text-sm text-[#64748b] mb-6">
                We're excited to have you here! Start managing your properties and grow your business.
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
              Prime Real Estate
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
            Agency Dashboard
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
                {activeTab === 'dashboard' ? 'Dashboard' : activeTab === 'properties' ? 'Properties' : activeTab === 'create-property' ? 'Create Property' : activeTab === 'create-roles' ? 'Create Roles' : activeTab === 'users' ? 'Users' : activeTab === 'activity-logs' ? 'Activity Logs' : activeTab === 'applications' ? 'Applications' : 'Settings'}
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
              <div className="text-sm text-[#64748b]">{agencyName}</div>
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
      </div>
    </div>
  );
}

