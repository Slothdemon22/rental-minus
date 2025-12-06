import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET - Fetch inspectors from a manager's agency
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const managerId = searchParams.get('managerId');

    if (!managerId) {
      return NextResponse.json(
        { error: 'Manager ID is required' },
        { status: 400 }
      );
    }

    // Verify manager exists and get their agency
    const manager = await prisma.propertyManager.findUnique({
      where: { id: managerId },
      include: {
        agency: true,
      },
    });

    if (!manager) {
      return NextResponse.json(
        { error: 'Property manager not found' },
        { status: 404 }
      );
    }

    if (!manager.agency) {
      return NextResponse.json(
        { error: 'Manager agency not found' },
        { status: 404 }
      );
    }

    // Fetch all inspectors from the same agency
    const inspectors = await prisma.inspector.findMany({
      where: {
        agencyId: manager.agency.id,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Format inspectors for response
    const formattedInspectors = inspectors.map((inspector) => ({
      id: inspector.id,
      name: inspector.user.name,
      email: inspector.user.email,
      phone: inspector.user.phone || '',
      specialization: inspector.specialization || '',
      certifications: inspector.certifications || [],
    }));

    return NextResponse.json(
      {
        inspectors: formattedInspectors,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Fetch inspectors error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}


