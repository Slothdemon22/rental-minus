import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      agencyName,
      email,
      phone,
      licenseNumber,
      description,
      address,
      city,
      state,
      zipCode,
      website,
      contactPerson,
    } = body;

    // Basic validation
    if (!agencyName || !email || !phone || !licenseNumber) {
      return NextResponse.json(
        { error: 'Agency name, email, phone, and license number are required' },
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

    // Check if license number already exists
    const existingAgency = await prisma.agency.findUnique({
      where: { licenseNumber },
    });

    if (existingAgency) {
      return NextResponse.json(
        { error: 'Agency with this license number already exists' },
        { status: 400 }
      );
    }

    // Create user first (without password - will be set on approval)
    const user = await prisma.user.create({
      data: {
        name: contactPerson || agencyName,
        email,
        password: '', // Password will be generated and set on approval
        phone: phone || null,
        role: 'OWNER', // Agency owner role
        status: 'INACTIVE', // Inactive until approved
      },
    });

    // Create agency with PENDING status
    const agency = await prisma.agency.create({
      data: {
        name: agencyName,
        email,
        phone: phone || null,
        licenseNumber,
        description: description || null,
        status: 'PENDING',
        userId: user.id,
      },
    });

    return NextResponse.json(
      {
        message: 'Agency registration submitted successfully. Your application is pending approval.',
        agency: {
          id: agency.id,
          name: agency.name,
          email: agency.email,
          status: agency.status,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Agency signup error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}


