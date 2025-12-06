/**
 * InspectionService - Handles inspection management operations
 * 
 * Design Rationale:
 * - Single Responsibility: Inspection CRUD and status updates
 * - Validates inspector and manager permissions
 * - Handles inspection workflow (pending → in_progress → completed)
 */

import { PrismaClient, InspectionPriority, InspectionStatus } from '@prisma/client';
import {
  CreateInspectionDTO,
  UpdateInspectionDTO,
  InspectionResponse,
  ServiceResult,
} from '../types';

export class InspectionService {
  constructor(private prisma: PrismaClient) {}

  /**
   * Creates a new inspection
   */
  async create(data: CreateInspectionDTO): Promise<ServiceResult<any>> {
    try {
      // Verify manager exists
      const manager = await this.prisma.propertyManager.findUnique({
        where: { id: data.managerId },
        include: { agency: true },
      });

      if (!manager) {
        return { success: false, error: 'Property manager not found' };
      }

      // Verify property exists and belongs to manager
      const property = await this.prisma.property.findUnique({
        where: { id: data.propertyId },
      });

      if (!property) {
        return { success: false, error: 'Property not found' };
      }

      if (property.managerId !== data.managerId) {
        return { success: false, error: 'You do not have permission to create inspections for this property' };
      }

      // Verify inspector exists and belongs to same agency
      const inspector = await this.prisma.inspector.findUnique({
        where: { id: data.inspectorId },
      });

      if (!inspector) {
        return { success: false, error: 'Inspector not found' };
      }

      if (inspector.agencyId !== manager.agencyId) {
        return { success: false, error: 'Inspector does not belong to your agency' };
      }

      // Validate priority
      const priority = this.validatePriority(data.priority);

      // Create inspection
      const inspection = await this.prisma.inspection.create({
        data: {
          propertyId: data.propertyId,
          inspectorId: data.inspectorId,
          managerId: data.managerId,
          scheduledDate: new Date(data.scheduledDate),
          scheduledTime: data.scheduledTime || null,
          inspectionType: data.inspectionType,
          priority,
          notes: data.notes || null,
          focusAreas: data.focusAreas?.length ? JSON.stringify(data.focusAreas) : null,
          findings: data.focusAreas?.length
            ? JSON.stringify(data.focusAreas.map((area) => ({
                category: area,
                status: 'pending',
                notes: '',
              })))
            : null,
          images: [],
          status: 'PENDING',
        },
        include: {
          property: { select: { title: true, address: true } },
          inspector: { include: { user: { select: { name: true, email: true } } } },
          manager: { include: { user: { select: { name: true } } } },
        },
      });

      return { success: true, data: inspection };
    } catch (error) {
      console.error('InspectionService.create error:', error);
      return { success: false, error: 'Failed to create inspection' };
    }
  }

  /**
   * Finds an inspection by ID
   */
  async findById(inspectionId: string): Promise<ServiceResult<any>> {
    try {
      const inspection = await this.prisma.inspection.findUnique({
        where: { id: inspectionId },
        include: {
          property: {
            select: {
              id: true,
              title: true,
              address: true,
              city: true,
              state: true,
              zipCode: true,
              agency: { select: { id: true, name: true, email: true } },
            },
          },
          inspector: {
            include: {
              user: { select: { id: true, name: true, email: true, phone: true } },
            },
          },
          manager: {
            include: {
              user: { select: { name: true } },
            },
          },
        },
      });

      if (!inspection) {
        return { success: false, error: 'Inspection not found' };
      }

      return { success: true, data: inspection };
    } catch (error) {
      console.error('InspectionService.findById error:', error);
      return { success: false, error: 'Failed to find inspection' };
    }
  }

  /**
   * Lists inspections for a manager
   */
  async listByManager(managerId: string, status?: string): Promise<ServiceResult<InspectionResponse[]>> {
    try {
      const manager = await this.prisma.propertyManager.findUnique({
        where: { id: managerId },
      });

      if (!manager) {
        return { success: false, error: 'Property manager not found' };
      }

      const where: any = { managerId };
      if (status && status !== 'all') {
        where.status = status.toUpperCase();
      }

      const inspections = await this.prisma.inspection.findMany({
        where,
        include: {
          property: {
            select: {
              id: true,
              title: true,
              address: true,
              city: true,
              state: true,
              zipCode: true,
              agency: { select: { id: true, name: true, email: true } },
            },
          },
          inspector: {
            include: { user: { select: { id: true, name: true, email: true, phone: true } } },
          },
        },
        orderBy: { scheduledDate: 'desc' },
      });

      const formattedInspections = inspections.map((i) => this.formatInspectionResponse(i));

      return { success: true, data: formattedInspections };
    } catch (error) {
      console.error('InspectionService.listByManager error:', error);
      return { success: false, error: 'Failed to list inspections' };
    }
  }

  /**
   * Lists inspections for an inspector
   */
  async listByInspector(inspectorId: string, status?: string): Promise<ServiceResult<InspectionResponse[]>> {
    try {
      const inspector = await this.prisma.inspector.findUnique({
        where: { id: inspectorId },
      });

      if (!inspector) {
        return { success: false, error: 'Inspector not found' };
      }

      const where: any = { inspectorId };
      if (status && status !== 'all') {
        where.status = status.toUpperCase();
      }

      const inspections = await this.prisma.inspection.findMany({
        where,
        include: {
          property: {
            select: {
              id: true,
              title: true,
              address: true,
              city: true,
              state: true,
              zipCode: true,
              agency: { select: { id: true, name: true, email: true } },
              manager: { include: { user: { select: { name: true } } } },
            },
          },
          inspector: {
            include: { user: { select: { id: true, name: true, email: true, phone: true } } },
          },
        },
        orderBy: { scheduledDate: 'desc' },
      });

      const formattedInspections = inspections.map((i) => this.formatInspectionResponse(i));

      return { success: true, data: formattedInspections };
    } catch (error) {
      console.error('InspectionService.listByInspector error:', error);
      return { success: false, error: 'Failed to list inspections' };
    }
  }

  /**
   * Updates an inspection (for inspectors to submit findings)
   */
  async update(data: UpdateInspectionDTO): Promise<ServiceResult<any>> {
    try {
      const inspection = await this.prisma.inspection.findUnique({
        where: { id: data.inspectionId },
      });

      if (!inspection) {
        return { success: false, error: 'Inspection not found' };
      }

      const updateData: any = {};

      if (data.status) {
        updateData.status = data.status.toUpperCase() as InspectionStatus;
      }

      if (data.notes !== undefined) {
        updateData.notes = data.notes;
      }

      if (data.findings !== undefined) {
        updateData.findings = data.findings;
      }

      if (data.completedDate) {
        updateData.completedDate = new Date(data.completedDate);
      }

      if (data.completedTime) {
        updateData.completedTime = data.completedTime;
      }

      if (data.images) {
        updateData.images = data.images;
      }

      const updatedInspection = await this.prisma.inspection.update({
        where: { id: data.inspectionId },
        data: updateData,
        include: {
          property: { select: { title: true, address: true } },
          inspector: { include: { user: { select: { name: true, email: true } } } },
          manager: { include: { user: { select: { name: true } } } },
        },
      });

      return { success: true, data: updatedInspection };
    } catch (error) {
      console.error('InspectionService.update error:', error);
      return { success: false, error: 'Failed to update inspection' };
    }
  }

  /**
   * Validates and returns a valid priority value
   */
  private validatePriority(priority?: string): InspectionPriority {
    const validPriorities = Object.values(InspectionPriority);
    const upperPriority = (priority?.toUpperCase() || 'NORMAL') as InspectionPriority;
    
    return validPriorities.includes(upperPriority) ? upperPriority : 'NORMAL';
  }

  /**
   * Formats an inspection for API response
   */
  private formatInspectionResponse(inspection: any): InspectionResponse {
    return {
      id: inspection.id,
      propertyId: inspection.propertyId,
      propertyTitle: inspection.property.title,
      propertyAddress: `${inspection.property.address}, ${inspection.property.city}, ${inspection.property.state} ${inspection.property.zipCode}`,
      scheduledDate: inspection.scheduledDate.toISOString().split('T')[0],
      scheduledTime: inspection.scheduledTime || '',
      inspectionType: inspection.inspectionType,
      priority: inspection.priority.toLowerCase(),
      status: inspection.status.toLowerCase(),
      inspectorName: inspection.inspector?.user.name || 'Unassigned',
      inspectorEmail: inspection.inspector?.user.email || '',
      inspectorPhone: inspection.inspector?.user.phone || '',
      agency: inspection.property?.agency?.name || '',
      agencyEmail: inspection.property?.agency?.email || '',
      notes: inspection.notes || '',
      findings: inspection.findings || '',
      images: inspection.images || [],
      completedDate: inspection.completedDate?.toISOString().split('T')[0] || '',
      completedTime: inspection.completedTime || '',
      createdAt: inspection.createdAt.toISOString().split('T')[0],
    };
  }
}

