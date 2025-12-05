import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { sendRoleCreationEmail } from '@/lib/email';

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

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, phone, role, specialization, certifications, agencyId, userId } = body;

    // Basic validation
    if (!name || !email || !role || !agencyId) {
      return NextResponse.json(
        { error: 'Name, email, role, and agency ID are required' },
        { status: 400 }
      );
    }

    // Validate role
    if (!['MANAGER', 'INSPECTOR', 'ADMIN'].includes(role)) {
      return NextResponse.json(
        { error: 'Invalid role. Must be MANAGER, INSPECTOR, or ADMIN' },
        { status: 400 }
      );
    }

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 400 }
      );
    }

    // Verify agency exists
    const agency = await prisma.agency.findUnique({
      where: { id: agencyId },
    });

    if (!agency) {
      return NextResponse.json(
        { error: 'Agency not found' },
        { status: 404 }
      );
    }

    if (agency.status !== 'APPROVED') {
      return NextResponse.json(
        { error: 'Agency must be approved to create roles' },
        { status: 403 }
      );
    }

    // Generate password
    const password = generatePassword();
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        phone: phone || null,
        role: role as 'MANAGER' | 'INSPECTOR' | 'ADMIN',
        status: 'ACTIVE',
      },
    });

    // Create role-specific record
    if (role === 'MANAGER') {
      await prisma.propertyManager.create({
        data: {
          userId: user.id,
          agencyId: agencyId,
        },
      });
    } else if (role === 'INSPECTOR') {
      await prisma.inspector.create({
        data: {
          userId: user.id,
          agencyId: agencyId,
          specialization: specialization || null,
          certifications: certifications || [],
        },
      });
    }
    // For ADMIN role, we don't create a separate record - they're just users with ADMIN role
    // but they belong to the agency through the user's role

    // Send email with credentials
    try {
      await sendRoleCreationEmail(
        email,
        name,
        role,
        agency.name,
        password
      );
    } catch (emailError) {
      console.error('Failed to send credentials email:', emailError);
      // Continue even if email fails
    }

    // Log activity
    if (userId) {
      const roleRecord = role === 'MANAGER' 
        ? await prisma.propertyManager.findUnique({ where: { userId: user.id }, include: { user: true } })
        : role === 'INSPECTOR'
        ? await prisma.inspector.findUnique({ where: { userId: user.id }, include: { user: true } })
        : null;

      await prisma.activityLog.create({
        data: {
          type: 'role_created',
          description: `${role} "${name}" created and added to agency`,
          userId: userId,
          agencyId: agencyId,
          managerId: role === 'MANAGER' ? roleRecord?.id : null,
          inspectorId: role === 'INSPECTOR' ? roleRecord?.id : null,
          metadata: JSON.stringify({
            newUserId: user.id,
            newUserName: name,
            role: role,
          }),
        },
      });
    }

    return NextResponse.json(
      {
        message: 'Role created successfully. Credentials have been sent via email.',
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create role error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

