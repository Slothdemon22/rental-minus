import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

    // Basic validation
    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        tenant: true,
        agency: true,
        propertyManager: {
          include: {
            agency: true,
          },
        },
        inspector: {
          include: {
            agency: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // Check if user is active
    if (user.status !== 'ACTIVE') {
      return NextResponse.json(
        { error: 'Account is not active' },
        { status: 403 }
      );
    }

    // Return user data (without password)
    const userData = {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      status: user.status,
      tenant: user.tenant,
      agency: user.agency ? {
        id: user.agency.id,
        name: user.agency.name,
        email: user.agency.email,
        status: user.agency.status,
      } : null,
      propertyManager: user.propertyManager ? {
        id: user.propertyManager.id,
        agencyId: user.propertyManager.agencyId,
        agency: user.propertyManager.agency ? {
          id: user.propertyManager.agency.id,
          name: user.propertyManager.agency.name,
          email: user.propertyManager.agency.email,
        } : null,
      } : null,
      inspector: user.inspector ? {
        id: user.inspector.id,
        agencyId: user.inspector.agencyId,
        specialization: user.inspector.specialization,
        certifications: user.inspector.certifications,
        agency: user.inspector.agency ? {
          id: user.inspector.agency.id,
          name: user.inspector.agency.name,
          email: user.inspector.agency.email,
        } : null,
      } : null,
    };

    return NextResponse.json(
      {
        message: 'Sign in successful',
        user: userData,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Signin error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

