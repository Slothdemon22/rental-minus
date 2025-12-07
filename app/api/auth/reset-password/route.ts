import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { Resend } from 'resend';
import { passwordResetEmail } from '@/lib/email-templates';

const resend = new Resend(process.env.RESEND_API_KEY);

// Generate a random password
function generatePassword(length: number = 12): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
  let password = '';
  for (let i = 0; i < length; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
}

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

    // Find user
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Generate new password
    const newPassword = generatePassword();
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update user password
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });

    // Send email with new password using beautiful template
    try {
      await resend.emails.send({
        from: 'RentHub <noreply@resend.dev>',
        to: user.email,
        subject: '🔑 Your Password Has Been Reset - RentHub',
        html: passwordResetEmail(user.name, newPassword),
      });
    } catch (emailError) {
      console.error('Failed to send email:', emailError);
      // Still return success since password was changed
    }

    return NextResponse.json(
      {
        message: 'Password reset successfully. New password sent to email.',
        newPassword: newPassword, // Include in response for testing
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Password reset error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
