/**
 * EmailService - Handles email notification operations
 * 
 * Design Rationale:
 * - Single Responsibility: Only email sending logic
 * - Abstracts email provider (Resend) behind clean interface
 * - Provides typed methods for specific email types
 */

import { Resend } from 'resend';
import { ApprovalEmailDTO, RoleCreationEmailDTO, PasswordResetEmailDTO, ServiceResult } from '../types';

export class EmailService {
  private resend: Resend;
  private fromEmail: string;
  private appUrl: string;

  constructor(apiKey?: string) {
    this.resend = new Resend(apiKey || process.env.RESEND_API_KEY);
    this.fromEmail = 'onboarding@zalnex.me';
    this.appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  }

  /**
   * Sends agency approval email with login credentials
   */
  async sendAgencyApprovalEmail(data: ApprovalEmailDTO): Promise<ServiceResult<any>> {
    try {
      const { data: result, error } = await this.resend.emails.send({
        from: this.fromEmail,
        to: data.email,
        subject: 'Your Agency Account Has Been Approved',
        html: this.buildAgencyApprovalHtml(data),
      });

      if (error) {
        console.error('EmailService.sendAgencyApprovalEmail error:', error);
        return { success: false, error: 'Failed to send approval email' };
      }

      return { success: true, data: result };
    } catch (error) {
      console.error('EmailService.sendAgencyApprovalEmail error:', error);
      return { success: false, error: 'Failed to send approval email' };
    }
  }

  /**
   * Sends role creation email with login credentials
   */
  async sendRoleCreationEmail(data: RoleCreationEmailDTO): Promise<ServiceResult<any>> {
    try {
      const roleDisplayName = this.getRoleDisplayName(data.role);

      const { data: result, error } = await this.resend.emails.send({
        from: this.fromEmail,
        to: data.email,
        subject: `Welcome to ${data.agencyName} - Your ${roleDisplayName} Account`,
        html: this.buildRoleCreationHtml(data, roleDisplayName),
      });

      if (error) {
        console.error('EmailService.sendRoleCreationEmail error:', error);
        return { success: false, error: 'Failed to send role creation email' };
      }

      return { success: true, data: result };
    } catch (error) {
      console.error('EmailService.sendRoleCreationEmail error:', error);
      return { success: false, error: 'Failed to send role creation email' };
    }
  }

  /**
   * Sends password reset email with new password
   */
  async sendPasswordResetEmail(data: PasswordResetEmailDTO): Promise<ServiceResult<any>> {
    try {
      const { data: result, error } = await this.resend.emails.send({
        from: this.fromEmail,
        to: data.email,
        subject: 'Your Password Has Been Reset',
        html: this.buildPasswordResetHtml(data),
      });

      if (error) {
        console.error('EmailService.sendPasswordResetEmail error:', error);
        return { success: false, error: 'Failed to send password reset email' };
      }

      return { success: true, data: result };
    } catch (error) {
      console.error('EmailService.sendPasswordResetEmail error:', error);
      return { success: false, error: 'Failed to send password reset email' };
    }
  }

  /**
   * Sends a generic notification email
   */
  async sendNotification(
    to: string,
    subject: string,
    message: string
  ): Promise<ServiceResult<any>> {
    try {
      const { data: result, error } = await this.resend.emails.send({
        from: this.fromEmail,
        to,
        subject,
        html: this.buildNotificationHtml(subject, message),
      });

      if (error) {
        console.error('EmailService.sendNotification error:', error);
        return { success: false, error: 'Failed to send notification' };
      }

      return { success: true, data: result };
    } catch (error) {
      console.error('EmailService.sendNotification error:', error);
      return { success: false, error: 'Failed to send notification' };
    }
  }

  /**
   * Gets display name for a role
   */
  private getRoleDisplayName(role: string): string {
    const displayNames: Record<string, string> = {
      MANAGER: 'Property Manager',
      INSPECTOR: 'Inspector',
      ADMIN: 'Agency Admin',
    };
    return displayNames[role] || role;
  }

  /**
   * Builds HTML for agency approval email
   */
  private buildAgencyApprovalHtml(data: ApprovalEmailDTO): string {
    return `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #2563eb;">Congratulations, ${data.agencyName}!</h2>
        <p>Your agency registration has been approved. You can now access your agency dashboard.</p>
        
        <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin-top: 0;">Your Login Credentials:</h3>
          <p><strong>Email:</strong> ${data.email}</p>
          <p><strong>Password:</strong> ${data.password}</p>
        </div>
        
        <p style="color: #64748b; font-size: 14px;">
          <strong>Important:</strong> Please change your password after your first login for security purposes.
        </p>
        
        <a href="${this.appUrl}/login" 
           style="display: inline-block; background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin-top: 20px;">
          Login to Dashboard
        </a>
        
        <p style="color: #64748b; font-size: 12px; margin-top: 30px;">
          If you have any questions, please contact our support team.
        </p>
      </div>
    `;
  }

  /**
   * Builds HTML for role creation email
   */
  private buildRoleCreationHtml(data: RoleCreationEmailDTO, roleDisplayName: string): string {
    return `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #2563eb;">Welcome, ${data.name}!</h2>
        <p>You have been added as a <strong>${roleDisplayName}</strong> to <strong>${data.agencyName}</strong>.</p>
        
        <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin-top: 0;">Your Login Credentials:</h3>
          <p><strong>Email:</strong> ${data.email}</p>
          <p><strong>Password:</strong> ${data.password}</p>
        </div>
        
        <p style="color: #64748b; font-size: 14px;">
          <strong>Important:</strong> Please change your password after your first login for security purposes.
        </p>
        
        <a href="${this.appUrl}/login" 
           style="display: inline-block; background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin-top: 20px;">
          Login to Dashboard
        </a>
        
        <p style="color: #64748b; font-size: 12px; margin-top: 30px;">
          If you have any questions, please contact your agency administrator.
        </p>
      </div>
    `;
  }

  /**
   * Builds HTML for password reset email
   */
  private buildPasswordResetHtml(data: PasswordResetEmailDTO): string {
    return `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #2563eb;">Password Reset Successful</h2>
        <p>Hello ${data.name},</p>
        <p>Your password has been successfully reset. Please use the new credentials below to log in to your account.</p>
        
        <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0; border: 1px solid #e2e8f0;">
          <h3 style="margin-top: 0; color: #1a1a1a;">Your New Login Credentials:</h3>
          <p><strong>Email:</strong> ${data.email}</p>
          <p><strong>New Password:</strong> <code style="background-color: #e2e8f0; padding: 4px 8px; border-radius: 4px;">${data.password}</code></p>
        </div>
        
        <div style="background-color: #fef3c7; padding: 15px; border-radius: 8px; margin: 20px 0; border: 1px solid #fcd34d;">
          <p style="margin: 0; color: #92400e; font-size: 14px;">
            <strong>⚠️ Security Notice:</strong> For your security, we recommend changing this password after logging in.
          </p>
        </div>
        
        <a href="${this.appUrl}/login" 
           style="display: inline-block; background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin-top: 20px;">
          Login Now
        </a>
        
        <p style="color: #64748b; font-size: 12px; margin-top: 30px;">
          If you did not request this password reset, please contact support immediately.
        </p>
      </div>
    `;
  }

  /**
   * Builds HTML for generic notification email
   */
  private buildNotificationHtml(subject: string, message: string): string {
    return `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #2563eb;">${subject}</h2>
        <p>${message}</p>
        
        <a href="${this.appUrl}/login" 
           style="display: inline-block; background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin-top: 20px;">
          Go to Dashboard
        </a>
        
        <p style="color: #64748b; font-size: 12px; margin-top: 30px;">
          This is an automated notification from the Property Management System.
        </p>
      </div>
    `;
  }
}

