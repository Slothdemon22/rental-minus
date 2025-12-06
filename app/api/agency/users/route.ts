import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

interface AgencyUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  status: string;
  createdAt: string;
  propertiesAssigned: number;
}

// GET - Fetch all users for an agency
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const agencyId = searchParams.get('agencyId');

    if (!agencyId) {
      return NextResponse.json(
        { error: 'Agency ID is required' },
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

    // Fetch all users associated with this agency
    // This includes: agency owner, agency admins, property managers, inspectors
    const agencyOwners = await prisma.user.findMany({
      where: {
        agency: {
          id: agencyId,
        },
        role: {
          in: ['OWNER', 'ADMIN'],
        },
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

    const propertyManagers = await prisma.propertyManager.findMany({
      where: {
        agencyId: agencyId,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            role: true,
            status: true,
            createdAt: true,
          },
        },
        _count: {
          select: {
            properties: true,
          },
        },
      },
    });

    const inspectors = await prisma.inspector.findMany({
      where: {
        agencyId: agencyId,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            role: true,
            status: true,
            createdAt: true,
          },
        },
      },
    });

    // Combine all users
    const users: AgencyUser[] = [];
    
    // Add agency owners and admins
    agencyOwners.forEach((owner) => {
      users.push({
        id: owner.id,
        name: owner.name,
        email: owner.email,
        phone: owner.phone || '',
        role: owner.role.toLowerCase(), // Convert to lowercase
        status: owner.status.toLowerCase(), // Convert to lowercase
        createdAt: owner.createdAt.toISOString(),
        propertiesAssigned: 0, // Agency owners/admins don't manage properties directly
      });
    });

    propertyManagers.forEach((pm) => {
      users.push({
        id: pm.user.id,
        name: pm.user.name,
        email: pm.user.email,
        phone: pm.user.phone || '',
        role: pm.user.role.toLowerCase(), // Convert to lowercase
        status: pm.user.status.toLowerCase(), // Convert to lowercase
        createdAt: pm.user.createdAt.toISOString(),
        propertiesAssigned: pm._count.properties,
      });
    });

    inspectors.forEach((inspector) => {
      users.push({
        id: inspector.user.id,
        name: inspector.user.name,
        email: inspector.user.email,
        phone: inspector.user.phone || '',
        role: inspector.user.role.toLowerCase(), // Convert to lowercase
        status: inspector.user.status.toLowerCase(), // Convert to lowercase
        createdAt: inspector.user.createdAt.toISOString(),
        propertiesAssigned: 0,
      });
    });

    return NextResponse.json(
      {
        users,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Fetch agency users error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

