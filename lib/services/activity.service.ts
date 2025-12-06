/**
 * ActivityService - Handles activity logging operations
 * 
 * Design Rationale:
 * - Single Responsibility: Activity logging and retrieval
 * - Non-blocking: Logging failures don't break main workflows
 * - Provides audit trail for system operations
 */

import { PrismaClient } from '@prisma/client';
import {
  CreateActivityDTO,
  ActivityFilter,
  ActivityResponse,
  ServiceResult,
} from '../types';

export class ActivityService {
  constructor(private prisma: PrismaClient) {}

  /**
   * Logs a new activity
   */
  async log(data: CreateActivityDTO): Promise<ServiceResult<ActivityResponse>> {
    try {
      const activity = await this.prisma.activityLog.create({
        data: {
          type: data.type,
          description: data.description,
          userId: data.userId || null,
          agencyId: data.agencyId || null,
          managerId: data.managerId || null,
          inspectorId: data.inspectorId || null,
          metadata: data.metadata ? JSON.stringify(data.metadata) : null,
        },
        include: {
          user: { select: { name: true, email: true } },
        },
      });

      return {
        success: true,
        data: this.formatActivityResponse(activity),
      };
    } catch (error) {
      // Log error but don't fail - activity logging shouldn't break main flow
      console.error('ActivityService.log error:', error);
      return { success: false, error: 'Failed to log activity' };
    }
  }

  /**
   * Lists activities with filters
   */
  async list(filter: ActivityFilter): Promise<ServiceResult<ActivityResponse[]>> {
    try {
      const where: any = {};

      if (filter.userId) {
        where.userId = filter.userId;
      }
      if (filter.agencyId) {
        where.agencyId = filter.agencyId;
      }
      if (filter.managerId) {
        where.managerId = filter.managerId;
      }
      if (filter.inspectorId) {
        where.inspectorId = filter.inspectorId;
      }

      // Return empty array if no filters provided
      if (Object.keys(where).length === 0) {
        return { success: true, data: [] };
      }

      const activities = await this.prisma.activityLog.findMany({
        where,
        include: {
          user: { select: { id: true, name: true, email: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: filter.limit || 50,
      });

      const formattedActivities = activities.map((a) => this.formatActivityResponse(a));

      return { success: true, data: formattedActivities };
    } catch (error) {
      console.error('ActivityService.list error:', error);
      return { success: false, error: 'Failed to list activities' };
    }
  }

  /**
   * Gets recent activities for a specific entity
   */
  async getRecent(
    entityType: 'user' | 'agency' | 'manager' | 'inspector',
    entityId: string,
    limit: number = 10
  ): Promise<ServiceResult<ActivityResponse[]>> {
    try {
      const whereKey = {
        user: 'userId',
        agency: 'agencyId',
        manager: 'managerId',
        inspector: 'inspectorId',
      }[entityType];

      const activities = await this.prisma.activityLog.findMany({
        where: { [whereKey]: entityId },
        include: {
          user: { select: { id: true, name: true, email: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: limit,
      });

      const formattedActivities = activities.map((a) => this.formatActivityResponse(a));

      return { success: true, data: formattedActivities };
    } catch (error) {
      console.error('ActivityService.getRecent error:', error);
      return { success: false, error: 'Failed to get recent activities' };
    }
  }

  /**
   * Logs property-related activity
   */
  async logPropertyActivity(
    type: string,
    description: string,
    propertyData: {
      propertyId: string;
      propertyTitle: string;
      userId?: string;
      agencyId?: string;
      managerId?: string;
    }
  ): Promise<ServiceResult<ActivityResponse>> {
    return this.log({
      type,
      description,
      userId: propertyData.userId,
      agencyId: propertyData.agencyId,
      managerId: propertyData.managerId,
      metadata: {
        propertyId: propertyData.propertyId,
        propertyTitle: propertyData.propertyTitle,
      },
    });
  }

  /**
   * Logs inspection-related activity
   */
  async logInspectionActivity(
    type: string,
    description: string,
    inspectionData: {
      inspectionId: string;
      propertyId: string;
      agencyId?: string;
      managerId?: string;
      inspectorId?: string;
    }
  ): Promise<ServiceResult<ActivityResponse>> {
    return this.log({
      type,
      description,
      agencyId: inspectionData.agencyId,
      managerId: inspectionData.managerId,
      inspectorId: inspectionData.inspectorId,
      metadata: {
        inspectionId: inspectionData.inspectionId,
        propertyId: inspectionData.propertyId,
      },
    });
  }

  /**
   * Formats an activity for API response
   */
  private formatActivityResponse(activity: any): ActivityResponse {
    let parsedMetadata = {};
    if (activity.metadata) {
      try {
        parsedMetadata =
          typeof activity.metadata === 'string'
            ? JSON.parse(activity.metadata)
            : activity.metadata;
      } catch {
        parsedMetadata = {};
      }
    }

    return {
      id: activity.id,
      type: activity.type,
      description: activity.description,
      userId: activity.userId,
      userName: activity.user?.name || 'System',
      userEmail: activity.user?.email || '',
      agencyId: activity.agencyId,
      managerId: activity.managerId,
      inspectorId: activity.inspectorId,
      metadata: parsedMetadata,
      createdAt: activity.createdAt.toISOString(),
    };
  }
}

