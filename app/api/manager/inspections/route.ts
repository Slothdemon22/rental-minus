import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { InspectionPriority } from '@prisma/client';

// GET - Fetch inspections created by a property manager
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const managerId = searchParams.get('managerId');
    const status = searchParams.get('status');

    if (!managerId) {
      return NextResponse.json(
        { error: 'Manager ID is required' },
        { status: 400 }
      );
    }

    // Verify manager exists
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

    // Build where clause
    const where: any = {
      managerId: managerId,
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
        inspector: {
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
      inspectorName: inspection.inspector?.user.name || 'Unassigned',
      inspectorEmail: inspection.inspector?.user.email || '',
      inspectorPhone: inspection.inspector?.user.phone || '',
      agency: inspection.property?.agency?.name || '',
      agencyEmail: inspection.property?.agency?.email || '',
      notes: inspection.notes || '',
      findings: inspection.findings || '',
      images: inspection.images || [],
      completedDate: inspection.completedDate?.toISOString().split('T')[0] || '',
      completedTime: inspection.completedTime || '',
      createdAt: inspection.createdAt.toISOString().split('T')[0],
    }));

    return NextResponse.json(
      {
        inspections: formattedInspections,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Fetch manager inspections error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST - Create a new inspection
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      propertyId,
      inspectorId,
      managerId,
      scheduledDate,
      scheduledTime,
      inspectionType,
      priority,
      notes,
      focusAreas,
    } = body;

    // Basic validation
    if (!propertyId || !inspectorId || !managerId || !scheduledDate || !inspectionType) {
      return NextResponse.json(
        { error: 'Required fields are missing' },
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

    // Verify property exists and belongs to this manager
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
    });

    if (!property) {
      return NextResponse.json(
        { error: 'Property not found' },
        { status: 404 }
      );
    }

    if (property.managerId !== managerId) {
      return NextResponse.json(
        { error: 'You do not have permission to create inspections for this property' },
        { status: 403 }
      );
    }

    // Verify inspector exists and belongs to the same agency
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

    if (inspector.agencyId !== manager.agencyId) {
      return NextResponse.json(
        { error: 'Inspector does not belong to your agency' },
        { status: 403 }
      );
    }

    // Validate priority against enum
    const validatedPriority = (priority?.toUpperCase() || 'NORMAL') as InspectionPriority;
    if (!Object.values(InspectionPriority).includes(validatedPriority)) {
      return NextResponse.json(
        { error: `Invalid priority value. Must be one of: ${Object.values(InspectionPriority).join(', ')}` },
        { status: 400 }
      );
    }

    // Create inspection
    const inspection = await prisma.inspection.create({
      data: {
        propertyId,
        inspectorId,
        managerId,
        scheduledDate: new Date(scheduledDate),
        scheduledTime: scheduledTime || null,
        inspectionType,
        priority: validatedPriority,
        notes: notes || null,
        findings: (Array.isArray(focusAreas) && focusAreas.length > 0)
          ? JSON.stringify(focusAreas.map((area: string) => ({
              category: area,
              status: 'pending',
              notes: '',
            })))
          : null,
        focusAreas: (Array.isArray(focusAreas) && focusAreas.length > 0) ? JSON.stringify(focusAreas) : null,
        images: [],
        status: 'PENDING',
      },
      include: {
        property: {
          select: {
            title: true,
            address: true,
          },
        },
        inspector: {
          include: {
            user: {
              select: {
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
                name: true,
              },
            },
          },
        },
      },
    });

    // Log activity
    if (manager.user?.id) {
      await prisma.activityLog.create({
        data: {
          type: 'inspection_created',
          description: `Inspection scheduled for "${inspection.property.title}" on ${scheduledDate} with inspector ${inspection.inspector.user.name}`,
          userId: manager.user.id,
          agencyId: manager.agencyId,
          managerId: managerId,
          inspectorId: inspectorId,
          metadata: JSON.stringify({
            inspectionId: inspection.id,
            propertyId: propertyId,
            inspectionType: inspectionType,
          }),
        },
      });
    }

    return NextResponse.json(
      {
        message: 'Inspection created successfully',
        inspection,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create inspection error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
