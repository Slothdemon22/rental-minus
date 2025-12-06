import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET - Fetch inspections for an inspector
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const inspectorId = searchParams.get('inspectorId');
    const status = searchParams.get('status');

    if (!inspectorId) {
      return NextResponse.json(
        { error: 'Inspector ID is required' },
        { status: 400 }
      );
    }

    // Verify inspector exists
    const inspector = await prisma.inspector.findUnique({
      where: { id: inspectorId },
      include: {
        agency: true,
      },
    });

    if (!inspector) {
      return NextResponse.json(
        { error: 'Inspector not found' },
        { status: 404 }
      );
    }

    // Build where clause
    const where: any = {
      inspectorId: inspectorId,
    };

    if (status && status !== 'all') {
      where.status = status.toUpperCase();
    }

    // Fetch inspections
    const inspections = await prisma.inspection.findMany({
      where,
      include: {
        property: {
          select: {
            id: true,
            title: true,
            address: true,
            city: true,
            state: true,
            zipCode: true,
            agency: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
        manager: {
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
        },
      },
      orderBy: {
        scheduledDate: 'desc',
      },
    });

    // Format inspections for response
    const formattedInspections = inspections.map((inspection) => ({
      id: inspection.id,
      propertyId: inspection.propertyId,
      propertyTitle: inspection.property.title,
      propertyAddress: `${inspection.property.address}, ${inspection.property.city}, ${inspection.property.state} ${inspection.property.zipCode}`,
      scheduledDate: inspection.scheduledDate.toISOString().split('T')[0],
      scheduledTime: inspection.scheduledTime || '',
      inspectionType: inspection.inspectionType,
      priority: inspection.priority.toLowerCase(),
      status: inspection.status.toLowerCase(),
      propertyManager: inspection.manager?.user.name || 'Unassigned',
      propertyManagerEmail: inspection.manager?.user.email || '',
      propertyManagerPhone: inspection.manager?.user.phone || '',
      agency: inspection.property.agency?.name || '',
      agencyEmail: inspection.property.agency?.email || '',
      notes: inspection.notes || '',
          findings: inspection.findings || '',
          focusAreas: inspection.focusAreas || null,
          images: inspection.images || [],
      completedDate: inspection.completedDate?.toISOString().split('T')[0] || '',
      completedTime: inspection.completedTime || '',
      reportUrl: null, // Can be added later if needed
    }));

    return NextResponse.json(
      {
        inspections: formattedInspections,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Fetch inspections error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

