/**
 * POST /api/auth/reset-password - Password reset endpoint
 * 
 * Generates a new password and sends it via email
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { AuthService, EmailService } from '@/lib/services';

const authService = new AuthService(prisma);
const emailService = new EmailService();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId } = body;

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    // Find the user
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Generate new password
    const newPassword = authService.generateRandomPassword(12);

    // Hash and update password
    const hashedPassword = await authService.hashPassword(newPassword);
    
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });

    // Send password reset email
    const emailResult = await emailService.sendPasswordResetEmail({
      email: user.email,
      name: user.name,
      password: newPassword,
    });

    if (!emailResult.success) {
      console.error('Failed to send password reset email:', emailResult.error);
      // Password was updated but email failed
      return NextResponse.json(
        { 
          success: true,
          message: 'Password reset successfully. However, email delivery failed. Please contact support.',
          emailSent: false,
        },
        { status: 200 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Password reset successfully. New password has been sent to your email.',
        emailSent: true,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Password reset error:', error);
    return NextResponse.json(
      { error: 'Failed to reset password' },
      { status: 500 }
    );
  }
}

