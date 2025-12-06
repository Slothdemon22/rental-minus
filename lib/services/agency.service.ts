/**
 * AgencyService - Handles agency management operations
 * 
 * Design Rationale:
 * - Single Responsibility: Agency CRUD and role management
 * - Handles agency approval workflow
 * - Creates staff roles (managers, inspectors) for agencies
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import {
  CreateAgencyDTO,
  AgencyResponse,
  CreateRoleDTO,
  ServiceResult,
} from '../types';

export class AgencyService {
  constructor(private prisma: PrismaClient) {}

  /**
   * Registers a new agency with owner account
   */
  async register(data: CreateAgencyDTO): Promise<ServiceResult<any>> {
    try {
      // Check if agency email already exists
      const existingAgency = await this.prisma.agency.findUnique({
        where: { email: data.email },
      });

      if (existingAgency) {
        return { success: false, error: 'Agency with this email already exists' };
      }

      // Check if license number already exists
      const existingLicense = await this.prisma.agency.findUnique({
        where: { licenseNumber: data.licenseNumber },
      });

      if (existingLicense) {
        return { success: false, error: 'Agency with this license number already exists' };
      }

      // Check if owner email already exists
      const existingUser = await this.prisma.user.findUnique({
        where: { email: data.ownerEmail },
      });

      if (existingUser) {
        return { success: false, error: 'User with this email already exists' };
      }

      // Hash owner password
      const hashedPassword = await bcrypt.hash(data.ownerPassword, 10);

      // Create owner user
      const ownerUser = await this.prisma.user.create({
        data: {
          name: data.ownerName,
          email: data.ownerEmail,
          password: hashedPassword,
          phone: data.ownerPhone || null,
          role: 'OWNER',
          status: 'ACTIVE',
        },
      });

      // Create agency (pending approval)
      const agency = await this.prisma.agency.create({
        data: {
          name: data.name,
          email: data.email,
          phone: data.phone || null,
          licenseNumber: data.licenseNumber,
          description: data.description || null,
          status: 'PENDING',
          userId: ownerUser.id,
        },
        include: {
          user: { select: { id: true, name: true, email: true } },
        },
      });

      return { success: true, data: { agency, owner: ownerUser } };
    } catch (error) {
      console.error('AgencyService.register error:', error);
      return { success: false, error: 'Failed to register agency' };
    }
  }

  /**
   * Finds an agency by ID
   */
  async findById(agencyId: string): Promise<ServiceResult<any>> {
    try {
      const agency = await this.prisma.agency.findUnique({
        where: { id: agencyId },
        include: {
          user: { select: { id: true, name: true, email: true, phone: true } },
          properties: true,
          propertyManagers: { include: { user: true } },
          inspectors: { include: { user: true } },
        },
      });

      if (!agency) {
        return { success: false, error: 'Agency not found' };
      }

      return { success: true, data: agency };
    } catch (error) {
      console.error('AgencyService.findById error:', error);
      return { success: false, error: 'Failed to find agency' };
    }
  }

  /**
   * Lists all agencies with optional status filter
   */
  async list(status?: string): Promise<ServiceResult<AgencyResponse[]>> {
    try {
      const where = status ? { status: status.toUpperCase() as any } : {};

      const agencies = await this.prisma.agency.findMany({
        where,
        include: {
          user: { select: { id: true, name: true, email: true, phone: true, status: true } },
          _count: { select: { properties: true } },
        },
        orderBy: { createdAt: 'desc' },
      });

      const formattedAgencies = agencies.map((agency) => ({
        id: agency.id,
        name: agency.name,
        email: agency.email,
        phone: agency.phone || '',
        licenseNumber: agency.licenseNumber,
        description: agency.description || '',
        status: agency.status.toLowerCase(),
        createdAt: agency.createdAt.toISOString().split('T')[0],
        propertiesCount: agency._count.properties,
      }));

      return { success: true, data: formattedAgencies };
    } catch (error) {
      console.error('AgencyService.list error:', error);
      return { success: false, error: 'Failed to list agencies' };
    }
  }

  /**
   * Approves a pending agency
   */
  async approve(agencyId: string): Promise<ServiceResult<any>> {
    try {
      const agency = await this.prisma.agency.findUnique({
        where: { id: agencyId },
        include: { user: true },
      });

      if (!agency) {
        return { success: false, error: 'Agency not found' };
      }

      if (agency.status !== 'PENDING') {
        return { success: false, error: 'Agency is not pending approval' };
      }

      const updatedAgency = await this.prisma.agency.update({
        where: { id: agencyId },
        data: { status: 'APPROVED' },
        include: { user: true },
      });

      return { success: true, data: updatedAgency };
    } catch (error) {
      console.error('AgencyService.approve error:', error);
      return { success: false, error: 'Failed to approve agency' };
    }
  }

  /**
   * Rejects a pending agency
   */
  async reject(agencyId: string): Promise<ServiceResult<any>> {
    try {
      const agency = await this.prisma.agency.findUnique({
        where: { id: agencyId },
      });

      if (!agency) {
        return { success: false, error: 'Agency not found' };
      }

      const updatedAgency = await this.prisma.agency.update({
        where: { id: agencyId },
        data: { status: 'REJECTED' },
      });

      return { success: true, data: updatedAgency };
    } catch (error) {
      console.error('AgencyService.reject error:', error);
      return { success: false, error: 'Failed to reject agency' };
    }
  }

  /**
   * Creates a new role (manager or inspector) for an agency
   */
  async createRole(data: CreateRoleDTO, generatedPassword: string): Promise<ServiceResult<any>> {
    try {
      // Verify agency exists and is approved
      const agency = await this.prisma.agency.findUnique({
        where: { id: data.agencyId },
      });

      if (!agency) {
        return { success: false, error: 'Agency not found' };
      }

      if (agency.status !== 'APPROVED') {
        return { success: false, error: 'Agency must be approved to create roles' };
      }

      // Check if email already exists
      const existingUser = await this.prisma.user.findUnique({
        where: { email: data.email },
      });

      if (existingUser) {
        return { success: false, error: 'User with this email already exists' };
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(generatedPassword, 10);

      // Create user with appropriate role
      const user = await this.prisma.user.create({
        data: {
          name: data.name,
          email: data.email,
          password: hashedPassword,
          phone: data.phone || null,
          role: data.role,
          status: 'ACTIVE',
        },
      });

      let roleRecord;

      if (data.role === 'MANAGER') {
        roleRecord = await this.prisma.propertyManager.create({
          data: {
            userId: user.id,
            agencyId: data.agencyId,
          },
          include: { user: true, agency: true },
        });
      } else if (data.role === 'INSPECTOR') {
        roleRecord = await this.prisma.inspector.create({
          data: {
            userId: user.id,
            agencyId: data.agencyId,
            specialization: data.specialization || null,
            certifications: data.certifications || [],
          },
          include: { user: true, agency: true },
        });
      }

      return {
        success: true,
        data: {
          user,
          roleRecord,
          generatedPassword,
        },
      };
    } catch (error) {
      console.error('AgencyService.createRole error:', error);
      return { success: false, error: 'Failed to create role' };
    }
  }

  /**
   * Lists property managers for an agency
   */
  async listPropertyManagers(agencyId: string): Promise<ServiceResult<any[]>> {
    try {
      const managers = await this.prisma.propertyManager.findMany({
        where: { agencyId },
        include: {
          user: { select: { id: true, name: true, email: true, phone: true, status: true } },
          properties: { select: { id: true, title: true } },
        },
        orderBy: { createdAt: 'desc' },
      });

      return { success: true, data: managers };
    } catch (error) {
      console.error('AgencyService.listPropertyManagers error:', error);
      return { success: false, error: 'Failed to list property managers' };
    }
  }

  /**
   * Lists inspectors for an agency
   */
  async listInspectors(agencyId: string): Promise<ServiceResult<any[]>> {
    try {
      const inspectors = await this.prisma.inspector.findMany({
        where: { agencyId },
        include: {
          user: { select: { id: true, name: true, email: true, phone: true, status: true } },
        },
        orderBy: { createdAt: 'desc' },
      });

      return { success: true, data: inspectors };
    } catch (error) {
      console.error('AgencyService.listInspectors error:', error);
      return { success: false, error: 'Failed to list inspectors' };
    }
  }
}

