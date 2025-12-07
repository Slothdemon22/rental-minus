import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { logActivity } from '@/lib/activity-logger';

const VALID_STATUSES = [
  'AVAILABLE',
  'RENTED',
  'PENDING',
  'INACTIVE',
  'INSPECTION_PENDING',
  'MAINTENANCE',
  'RESERVED',
];

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const managerId = searchParams.get('managerId');
    const body = await request.json();
    const { status, notes } = body;

    if (!managerId) {
      return NextResponse.json(
        { error: 'Manager ID is required' },
        { status: 400 }
      );
    }

    if (!status) {
      return NextResponse.json(
        { error: 'Status is required' },
        { status: 400 }
      );
    }

    if (!VALID_STATUSES.includes(status)) {
      return NextResponse.json(
        { error: `Invalid status. Valid statuses are: ${VALID_STATUSES.join(', ')}` },
        { status: 400 }
      );
    }

    // Verify manager exists and has access to this property
    const manager = await prisma.propertyManager.findUnique({
      where: { id: managerId },
      include: {
        user: true,
        agency: true,
      },
    });

    if (!manager) {
      return NextResponse.json(
        { error: 'Manager not found' },
        { status: 404 }
      );
    }

    // Get property and verify manager has access
    const property = await prisma.property.findUnique({
      where: { id },
      include: {
        agency: true,
      },
    });

    if (!property) {
      return NextResponse.json(
        { error: 'Property not found' },
        { status: 404 }
      );
    }

    // Check if manager belongs to the same agency as the property
    if (property.ownerId !== manager.agencyId) {
      return NextResponse.json(
        { error: 'You do not have permission to update this property' },
        { status: 403 }
      );
    }

    const oldStatus = property.status;

    // Prepare update data
    const updateData: Record<string, unknown> = {
      status: status,
    };

    // If status is changed to AVAILABLE, clear rental info
    if (status === 'AVAILABLE') {
      updateData.rentedById = null;
      updateData.rentedAt = null;
    }

    // Update property status
    const updatedProperty = await prisma.property.update({
      where: { id },
      data: updateData,
      include: {
        agency: true,
        manager: {
          include: {
            user: true,
          },
        },
        rentedBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    // Log activity
    await logActivity({
      type: 'property_status_changed',
      description: `Property "${property.title}" status changed from ${oldStatus} to ${status}${notes ? ` - ${notes}` : ''}`,
      userId: manager.userId,
      agencyId: manager.agencyId,
      managerId: managerId,
      metadata: {
        propertyId: property.id,
        propertyTitle: property.title,
        oldStatus: oldStatus,
        newStatus: status,
        notes: notes,
      },
    });

    return NextResponse.json(
      {
        message: 'Property status updated successfully',
        property: updatedProperty,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Update property status error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}


