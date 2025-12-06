/**
 * Activity Logger - Server-side activity logging utility
 * 
 * This is a convenience wrapper for logging activities.
 * For client-side logging, use the /api/activities endpoint.
 * For server-side logging, use ActivityService directly.
 */

import { prisma } from './prisma';
import { ActivityService } from './services';

// Singleton service instance for server-side logging
const activityService = new ActivityService(prisma);

/**
 * Logs an activity to the database
 * 
 * For server-side use in API routes.
 * This is a convenience function that wraps ActivityService.
 */
export async function logActivity(data: {
  type: string;
  description: string;
  userId?: string;
  agencyId?: string;
  managerId?: string;
  inspectorId?: string;
  metadata?: Record<string, unknown>;
}) {
  try {
    const result = await activityService.log(data);
    
    if (!result.success) {
      console.error('Failed to log activity:', result.error);
    }
    
    return result;
  } catch (error) {
    console.error('Error logging activity:', error);
    // Don't throw - activity logging should not break the main flow
    return { success: false, error: 'Failed to log activity' };
  }
}

/**
 * Logs a property-related activity
 */
export async function logPropertyActivity(
  type: string,
  description: string,
  propertyData: {
    propertyId: string;
    propertyTitle: string;
    userId?: string;
    agencyId?: string;
    managerId?: string;
  }
) {
  return activityService.logPropertyActivity(type, description, propertyData);
}

/**
 * Logs an inspection-related activity
 */
export async function logInspectionActivity(
  type: string,
  description: string,
  inspectionData: {
    inspectionId: string;
    propertyId: string;
    agencyId?: string;
    managerId?: string;
    inspectorId?: string;
  }
) {
  return activityService.logInspectionActivity(type, description, inspectionData);
}

// Re-export the service for direct usage
export { activityService };
