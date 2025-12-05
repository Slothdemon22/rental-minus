import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { sendAgencyApprovalEmail } from '@/lib/email';

// Generate a simple password (8 characters: 3 uppercase, 3 lowercase, 2 numbers)
function generatePassword(): string {
  const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lowercase = 'abcdefghijklmnopqrstuvwxyz';
  const numbers = '0123456789';
  
  const getRandomChar = (str: string) => str[Math.floor(Math.random() * str.length)];
  
  let password = '';
  password += getRandomChar(uppercase);
  password += getRandomChar(uppercase);
  password += getRandomChar(uppercase);
  password += getRandomChar(lowercase);
  password += getRandomChar(lowercase);
  password += getRandomChar(lowercase);
  password += getRandomChar(numbers);
  password += getRandomChar(numbers);
  
  // Shuffle the password
  return password.split('').sort(() => Math.random() - 0.5).join('');
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    // Handle both sync and async params
    const params = context.params;
    const agencyId = params instanceof Promise ? (await params).id : params.id;

    if (!agencyId || typeof agencyId !== 'string') {
      return NextResponse.json(
        { error: 'Agency ID is required' },
        { status: 400 }
      );
    }

    // Find agency
    const agency = await prisma.agency.findUnique({
      where: { id: agencyId },
      include: { user: true },
    });

    if (!agency) {
      return NextResponse.json(
        { error: 'Agency not found' },
        { status: 404 }
      );
    }

    if (agency.status === 'APPROVED') {
      return NextResponse.json(
        { error: 'Agency is already approved' },
        { status: 400 }
      );
    }

    // Generate password
    const password = generatePassword();
    const hashedPassword = await bcrypt.hash(password, 10);

    // Update agency status
    await prisma.agency.update({
      where: { id: agencyId },
      data: { status: 'APPROVED' },
    });

    // Update user password and status
    await prisma.user.update({
      where: { id: agency.userId },
      data: {
        password: hashedPassword,
        status: 'ACTIVE',
      },
    });

    // Send approval email with credentials
    try {
      await sendAgencyApprovalEmail(agency.email, agency.name, password);
    } catch (emailError) {
      console.error('Failed to send approval email:', emailError);
      // Continue even if email fails - password is already set
    }

    return NextResponse.json(
      {
        message: 'Agency approved successfully. Credentials have been sent via email.',
        agency: {
          id: agency.id,
          name: agency.name,
          email: agency.email,
          status: 'APPROVED',
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Agency approval error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

