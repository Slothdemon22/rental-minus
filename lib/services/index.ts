/**
 * Services Index - Central export point for all service classes
 * 
 * Design Rationale:
 * - Single import point for all services
 * - Factory function creates services with shared Prisma instance
 * - Follows Dependency Inversion: services receive their dependencies
 * 
 * Usage:
 * 
 *   import { createServices } from '@/lib/services';
 *   import { prisma } from '@/lib/prisma';
 *   
 *   const services = createServices(prisma);
 *   const result = await services.user.createUser({ ... });
 * 
 * Or import individual services:
 * 
 *   import { UserService } from '@/lib/services';
 *   const userService = new UserService(prisma);
 */

import { PrismaClient } from '@prisma/client';

// Export all service classes
export { UserService } from './user.service';
export { AuthService } from './auth.service';
export { PropertyService } from './property.service';
export { AgencyService } from './agency.service';
export { InspectionService } from './inspection.service';
export { ActivityService } from './activity.service';
export { EmailService } from './email.service';

// Import for factory function
import { UserService } from './user.service';
import { AuthService } from './auth.service';
import { PropertyService } from './property.service';
import { AgencyService } from './agency.service';
import { InspectionService } from './inspection.service';
import { ActivityService } from './activity.service';
import { EmailService } from './email.service';

/**
 * Service container type
 */
export interface ServiceContainer {
  user: UserService;
  auth: AuthService;
  property: PropertyService;
  agency: AgencyService;
  inspection: InspectionService;
  activity: ActivityService;
  email: EmailService;
}

/**
 * Factory function to create all services with a shared Prisma instance
 * 
 * This follows Dependency Inversion Principle:
 * - Services depend on abstractions (PrismaClient interface)
 * - High-level modules (API routes) don't create service dependencies directly
 */
export function createServices(prisma: PrismaClient): ServiceContainer {
  return {
    user: new UserService(prisma),
    auth: new AuthService(prisma),
    property: new PropertyService(prisma),
    agency: new AgencyService(prisma),
    inspection: new InspectionService(prisma),
    activity: new ActivityService(prisma),
    email: new EmailService(),
  };
}

// Re-export types for convenience
export * from '../types';

