/**
 * PropertyService - Handles property management operations
 * 
 * Design Rationale:
 * - Single Responsibility: Property CRUD, rental, and status operations
 * - Open/Closed: Methods can be extended without modifying existing ones
 * - Dependency Inversion: Prisma injected via constructor
 */

import { PrismaClient } from '@prisma/client';
import {
  CreatePropertyDTO,
  PropertyFilter,
  PropertyResponse,
  RentPropertyDTO,
  UpdatePropertyStatusDTO,
  ServiceResult,
  PropertyStatus,
} from '../types';

export class PropertyService {
  constructor(private prisma: PrismaClient) {}

  /**
   * Creates a new property with optional images
   */
  async create(data: CreatePropertyDTO): Promise<ServiceResult<any>> {
    try {
      // Verify agency exists and is approved
      const agency = await this.prisma.agency.findUnique({
        where: { id: data.agencyId },
      });

      if (!agency) {
        return { success: false, error: 'Agency not found' };
      }

      if (agency.status !== 'APPROVED') {
        return { success: false, error: 'Agency must be approved to create properties' };
      }

      // Verify manager if provided
      if (data.managerId) {
        const manager = await this.prisma.propertyManager.findFirst({
          where: { id: data.managerId, agencyId: data.agencyId },
        });

        if (!manager) {
          return { success: false, error: 'Property manager not found or does not belong to this agency' };
        }
      }

      // Create property
      const property = await this.prisma.property.create({
        data: {
          title: data.title,
          description: data.description || null,
          address: data.address,
          city: data.city,
          state: data.state,
          zipCode: data.zipCode,
          price: data.price,
          bedrooms: data.bedrooms,
          bathrooms: data.bathrooms,
          squareFeet: data.squareFeet || null,
          propertyType: data.propertyType,
          yearBuilt: data.yearBuilt || null,
          parking: data.parking || null,
          petFriendly: data.petFriendly || false,
          status: (data.status as PropertyStatus) || 'AVAILABLE',
          ownerId: data.agencyId,
          managerId: data.managerId || null,
        },
      });

      // Add images if provided
      if (data.imageUrls?.length) {
        await this.prisma.propertyImage.createMany({
          data: data.imageUrls.map((url, index) => ({
            propertyId: property.id,
            url,
            order: index,
          })),
        });
      }

      // Fetch complete property with relations
      const createdProperty = await this.findById(property.id);

      return { success: true, data: createdProperty.data };
    } catch (error) {
      console.error('PropertyService.create error:', error);
      return { success: false, error: 'Failed to create property' };
    }
  }

  /**
   * Finds a property by ID with all relations
   */
  async findById(propertyId: string): Promise<ServiceResult<any>> {
    try {
      const property = await this.prisma.property.findUnique({
        where: { id: propertyId },
        include: {
          images: { orderBy: { order: 'asc' } },
          manager: {
            include: {
              user: { select: { id: true, name: true, email: true, phone: true } },
            },
          },
          agency: { select: { id: true, name: true, email: true } },
          rentedBy: { select: { id: true, name: true, email: true } },
          inspections: {
            include: {
              inspector: {
                include: { user: { select: { name: true, email: true, phone: true } } },
              },
            },
            orderBy: { scheduledDate: 'desc' },
          },
        },
      });

      if (!property) {
        return { success: false, error: 'Property not found' };
      }

      return { success: true, data: property };
    } catch (error) {
      console.error('PropertyService.findById error:', error);
      return { success: false, error: 'Failed to find property' };
    }
  }

  /**
   * Lists properties with optional filters
   */
  async list(filter: PropertyFilter = {}): Promise<ServiceResult<PropertyResponse[]>> {
    try {
      const where: any = {};

      // Apply status filter
      if (filter.status && filter.status !== 'all') {
        where.status = filter.status.toUpperCase();
      }

      // Apply property type filter
      if (filter.propertyType && filter.propertyType !== 'all') {
        where.propertyType = filter.propertyType;
      }

      // Apply search filter
      if (filter.search) {
        where.OR = [
          { title: { contains: filter.search, mode: 'insensitive' } },
          { address: { contains: filter.search, mode: 'insensitive' } },
          { city: { contains: filter.search, mode: 'insensitive' } },
          { description: { contains: filter.search, mode: 'insensitive' } },
        ];
      }

      // Apply agency filter
      if (filter.agencyId) {
        where.ownerId = filter.agencyId;
      }

      // Apply manager filter
      if (filter.managerId) {
        where.managerId = filter.managerId;
      }

      const properties = await this.prisma.property.findMany({
        where,
        include: {
          images: { orderBy: { order: 'asc' }, take: 1 },
          manager: {
            include: {
              user: { select: { id: true, name: true, email: true, phone: true } },
            },
          },
          agency: { select: { id: true, name: true } },
        },
        orderBy: { createdAt: 'desc' },
      });

      // Format properties for response
      const formattedProperties = properties.map((property) =>
        this.formatPropertyResponse(property)
      );

      return { success: true, data: formattedProperties };
    } catch (error) {
      console.error('PropertyService.list error:', error);
      return { success: false, error: 'Failed to list properties' };
    }
  }

  /**
   * Rents a property to a user
   */
  async rent(data: RentPropertyDTO): Promise<ServiceResult<any>> {
    try {
      // Verify user exists
      const user = await this.prisma.user.findUnique({
        where: { id: data.userId },
      });

      if (!user) {
        return { success: false, error: 'User not found' };
      }

      // Get property
      const property = await this.prisma.property.findUnique({
        where: { id: data.propertyId },
        include: { manager: true, agency: true },
      });

      if (!property) {
        return { success: false, error: 'Property not found' };
      }

      // Check availability
      if (property.status !== 'AVAILABLE') {
        return {
          success: false,
          error: `Property is not available for rent. Current status: ${property.status}`,
        };
      }

      // Update property to rented
      const updatedProperty = await this.prisma.property.update({
        where: { id: data.propertyId },
        data: {
          status: 'RENTED',
          rentedById: data.userId,
          rentedAt: new Date(),
        },
        include: {
          rentedBy: { select: { name: true, email: true } },
          manager: { include: { user: true } },
          agency: true,
        },
      });

      return {
        success: true,
        data: {
          property: updatedProperty,
          rentedBy: { name: user.name, email: user.email },
        },
      };
    } catch (error) {
      console.error('PropertyService.rent error:', error);
      return { success: false, error: 'Failed to rent property' };
    }
  }

  /**
   * Updates property status (manager operation)
   */
  async updateStatus(data: UpdatePropertyStatusDTO): Promise<ServiceResult<any>> {
    try {
      const validStatuses: PropertyStatus[] = [
        'AVAILABLE',
        'RENTED',
        'PENDING',
        'INACTIVE',
        'INSPECTION_PENDING',
        'MAINTENANCE',
        'RESERVED',
      ];

      if (!validStatuses.includes(data.status as PropertyStatus)) {
        return {
          success: false,
          error: `Invalid status. Valid statuses are: ${validStatuses.join(', ')}`,
        };
      }

      // Verify manager exists
      const manager = await this.prisma.propertyManager.findUnique({
        where: { id: data.managerId },
        include: { user: true, agency: true },
      });

      if (!manager) {
        return { success: false, error: 'Property manager not found' };
      }

      // Get property
      const property = await this.prisma.property.findUnique({
        where: { id: data.propertyId },
      });

      if (!property) {
        return { success: false, error: 'Property not found' };
      }

      // Verify manager owns this property
      if (property.managerId !== data.managerId) {
        return { success: false, error: 'You are not the manager of this property' };
      }

      // Prepare update data
      const updateData: any = { status: data.status };

      // Clear rental info if changing to AVAILABLE
      if (data.status === 'AVAILABLE') {
        updateData.rentedById = null;
        updateData.rentedAt = null;
      }

      const updatedProperty = await this.prisma.property.update({
        where: { id: data.propertyId },
        data: updateData,
        include: {
          rentedBy: { select: { name: true, email: true } },
          manager: { include: { user: true } },
        },
      });

      return {
        success: true,
        data: {
          property: updatedProperty,
          oldStatus: property.status,
          newStatus: data.status,
        },
      };
    } catch (error) {
      console.error('PropertyService.updateStatus error:', error);
      return { success: false, error: 'Failed to update property status' };
    }
  }

  /**
   * Lists properties managed by a specific manager
   */
  async listByManager(managerId: string): Promise<ServiceResult<any[]>> {
    try {
      const manager = await this.prisma.propertyManager.findUnique({
        where: { id: managerId },
      });

      if (!manager) {
        return { success: false, error: 'Property manager not found' };
      }

      const properties = await this.prisma.property.findMany({
        where: { managerId },
        include: {
          images: { orderBy: { order: 'asc' } },
          units: true,
          rentedBy: { select: { id: true, name: true, email: true } },
        },
        orderBy: { createdAt: 'desc' },
      });

      return { success: true, data: properties };
    } catch (error) {
      console.error('PropertyService.listByManager error:', error);
      return { success: false, error: 'Failed to list properties' };
    }
  }

  /**
   * Formats a property for public API response
   */
  private formatPropertyResponse(property: any): PropertyResponse {
    return {
      id: property.id,
      title: property.title,
      address: property.address,
      city: property.city,
      state: property.state,
      zipCode: property.zipCode,
      price: property.price,
      bedrooms: property.bedrooms,
      bathrooms: property.bathrooms,
      squareFeet: property.squareFeet,
      propertyType: property.propertyType,
      status: property.status.toLowerCase(),
      description: property.description || '',
      yearBuilt: property.yearBuilt,
      parking: property.parking,
      petFriendly: property.petFriendly,
      images: property.images?.map((img: any) => img.url) || [],
      manager: property.manager
        ? {
            name: property.manager.user.name,
            email: property.manager.user.email,
            phone: property.manager.user.phone,
          }
        : null,
      agency: property.agency?.name || null,
      createdAt: property.createdAt.toISOString().split('T')[0],
    };
  }
}

