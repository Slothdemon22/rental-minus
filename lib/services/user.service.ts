/**
 * UserService - Handles user management operations
 * 
 * Design Rationale:
 * - Single Responsibility: Only user CRUD operations
 * - Dependency Inversion: Prisma injected via constructor
 * - Clean async/await with try/catch
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { CreateUserDTO, UserResponse, ServiceResult } from '../types';

export class UserService {
  constructor(private prisma: PrismaClient) {}

  /**
   * Creates a new tenant user with hashed password
   */
  async createUser(data: CreateUserDTO): Promise<ServiceResult<UserResponse>> {
    try {
      // Check for existing user
      const existingUser = await this.prisma.user.findUnique({
        where: { email: data.email },
      });

      if (existingUser) {
        return { success: false, error: 'User with this email already exists' };
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(data.password, 10);

      // Create user
      const user = await this.prisma.user.create({
        data: {
          name: data.name,
          email: data.email,
          password: hashedPassword,
          phone: data.phone || null,
          role: 'TENANT',
          status: 'ACTIVE',
        },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          status: true,
          createdAt: true,
        },
      });

      // Create associated tenant record
      await this.prisma.tenant.create({
        data: { userId: user.id },
      });

      return { success: true, data: user };
    } catch (error) {
      console.error('UserService.createUser error:', error);
      return { success: false, error: 'Failed to create user' };
    }
  }

  /**
   * Finds a user by ID with all related data
   */
  async findById(userId: string): Promise<ServiceResult<UserResponse>> {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          status: true,
          createdAt: true,
        },
      });

      if (!user) {
        return { success: false, error: 'User not found' };
      }

      return { success: true, data: user };
    } catch (error) {
      console.error('UserService.findById error:', error);
      return { success: false, error: 'Failed to find user' };
    }
  }

  /**
   * Finds a user by email
   */
  async findByEmail(email: string): Promise<ServiceResult<UserResponse>> {
    try {
      const user = await this.prisma.user.findUnique({
        where: { email },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          status: true,
          createdAt: true,
        },
      });

      if (!user) {
        return { success: false, error: 'User not found' };
      }

      return { success: true, data: user };
    } catch (error) {
      console.error('UserService.findByEmail error:', error);
      return { success: false, error: 'Failed to find user' };
    }
  }

  /**
   * Lists all users with optional role filter
   */
  async listUsers(role?: string): Promise<ServiceResult<UserResponse[]>> {
    try {
      const where = role ? { role: role as any } : {};
      
      const users = await this.prisma.user.findMany({
        where,
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          status: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
      });

      return { success: true, data: users };
    } catch (error) {
      console.error('UserService.listUsers error:', error);
      return { success: false, error: 'Failed to list users' };
    }
  }

  /**
   * Updates user status (active/inactive/suspended)
   */
  async updateStatus(userId: string, status: string): Promise<ServiceResult<UserResponse>> {
    try {
      const user = await this.prisma.user.update({
        where: { id: userId },
        data: { status: status as any },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          status: true,
        },
      });

      return { success: true, data: user };
    } catch (error) {
      console.error('UserService.updateStatus error:', error);
      return { success: false, error: 'Failed to update user status' };
    }
  }
}

