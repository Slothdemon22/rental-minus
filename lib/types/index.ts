/**
 * Shared DTOs and Interfaces for the Rental Property Management System
 * 
 * Design Rationale:
 * - Small, purpose-built interfaces following Interface Segregation Principle
 * - DTOs for data transfer between layers
 * - Minimal validation at interface level; validation logic lives in services
 */

// ============================================================================
// User Domain Types
// ============================================================================

export interface CreateUserDTO {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

export interface SignInDTO {
  email: string;
  password: string;
}

export interface UserResponse {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  status: string;
  createdAt?: Date;
}

export interface AuthenticatedUser extends UserResponse {
  tenant?: { id: string } | null;
  agency?: {
    id: string;
    name: string;
    email: string;
    status: string;
  } | null;
  propertyManager?: {
    id: string;
    agencyId: string;
    agency?: {
      id: string;
      name: string;
      email: string;
    } | null;
  } | null;
  inspector?: {
    id: string;
    agencyId: string;
    specialization: string | null;
    certifications: string[];
    agency?: {
      id: string;
      name: string;
      email: string;
    } | null;
  } | null;
}

// ============================================================================
// Property Domain Types
// ============================================================================

export interface CreatePropertyDTO {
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
  yearBuilt?: number;
  parking?: string;
  petFriendly?: boolean;
  status?: string;
  agencyId: string;
  managerId?: string;
  imageUrls?: string[];
}

export interface PropertyFilter {
  status?: string;
  propertyType?: string;
  search?: string;
  agencyId?: string;
  managerId?: string;
}

export interface PropertyResponse {
  id: string;
  title: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  price: number;
  bedrooms: number;
  bathrooms: number;
  squareFeet: number | null;
  propertyType: string;
  status: string;
  description: string;
  yearBuilt: number | null;
  parking: string | null;
  petFriendly: boolean;
  images: string[];
  manager?: { name: string; email: string; phone: string | null } | null;
  agency?: string | null;
  createdAt: string;
}

export interface RentPropertyDTO {
  propertyId: string;
  userId: string;
}

export interface UpdatePropertyStatusDTO {
  propertyId: string;
  managerId: string;
  status: string;
  notes?: string;
}

// ============================================================================
// Agency Domain Types
// ============================================================================

export interface CreateAgencyDTO {
  name: string;
  email: string;
  phone?: string;
  licenseNumber: string;
  description?: string;
  ownerName: string;
  ownerEmail: string;
  ownerPassword: string;
  ownerPhone?: string;
}

export interface AgencyResponse {
  id: string;
  name: string;
  email: string;
  phone: string;
  licenseNumber: string;
  description: string;
  status: string;
  createdAt: string;
  propertiesCount?: number;
}

export interface CreateRoleDTO {
  agencyId: string;
  name: string;
  email: string;
  phone?: string;
  role: 'MANAGER' | 'INSPECTOR';
  specialization?: string;
  certifications?: string[];
}

// ============================================================================
// Inspection Domain Types
// ============================================================================

export interface CreateInspectionDTO {
  propertyId: string;
  inspectorId: string;
  managerId: string;
  scheduledDate: string;
  scheduledTime?: string;
  inspectionType: string;
  priority?: string;
  notes?: string;
  focusAreas?: string[];
}

export interface UpdateInspectionDTO {
  inspectionId: string;
  status?: string;
  notes?: string;
  findings?: string;
  completedDate?: string;
  completedTime?: string;
  images?: string[];
}

export interface InspectionResponse {
  id: string;
  propertyId: string;
  propertyTitle: string;
  propertyAddress: string;
  scheduledDate: string;
  scheduledTime: string;
  inspectionType: string;
  priority: string;
  status: string;
  inspectorName: string;
  inspectorEmail: string;
  inspectorPhone: string;
  agency: string;
  agencyEmail: string;
  notes: string;
  findings: string;
  images: string[];
  completedDate: string;
  completedTime: string;
  createdAt: string;
}

// ============================================================================
// Activity Domain Types
// ============================================================================

export interface CreateActivityDTO {
  type: string;
  description: string;
  userId?: string;
  agencyId?: string;
  managerId?: string;
  inspectorId?: string;
  metadata?: Record<string, unknown>;
}

export interface ActivityFilter {
  userId?: string;
  agencyId?: string;
  managerId?: string;
  inspectorId?: string;
  limit?: number;
}

export interface ActivityResponse {
  id: string;
  type: string;
  description: string;
  userId: string | null;
  userName: string;
  userEmail: string;
  agencyId: string | null;
  managerId: string | null;
  inspectorId: string | null;
  metadata: Record<string, unknown>;
  createdAt: string;
}

// ============================================================================
// Email Domain Types
// ============================================================================

export interface ApprovalEmailDTO {
  email: string;
  agencyName: string;
  password: string;
}

export interface RoleCreationEmailDTO {
  email: string;
  name: string;
  role: string;
  agencyName: string;
  password: string;
}

export interface PasswordResetEmailDTO {
  email: string;
  name: string;
  password: string;
}

// ============================================================================
// Common Types
// ============================================================================

export interface ServiceResult<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export type PropertyStatus = 
  | 'AVAILABLE' 
  | 'RENTED' 
  | 'PENDING' 
  | 'INACTIVE' 
  | 'INSPECTION_PENDING' 
  | 'MAINTENANCE' 
  | 'RESERVED';

