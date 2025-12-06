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

// PUT /api/manager/properties/[id]/status - Change property status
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

    // Validate status
    if (!VALID_STATUSES.includes(status)) {
      return NextResponse.json(
        { error: `Invalid status. Valid statuses are: ${VALID_STATUSES.join(', ')}` },
        { status: 400 }
      );
    }

    // Verify manager exists and get their info
    const manager = await prisma.propertyManager.findUnique({
      where: { id: managerId },
      include: {
        user: true,
        agency: true,
      },
    });

    if (!manager) {
      return NextResponse.json(
        { error: 'Property manager not found' },
        { status: 404 }
      );
    }

    // Get the property
    const property = await prisma.property.findUnique({
      where: { id },
      include: {
        rentedBy: true,
      },
    });

    if (!property) {
      return NextResponse.json(
        { error: 'Property not found' },
        { status: 404 }
      );
    }

    // Verify the property belongs to the manager's agency
    if (property.ownerId !== manager.agencyId) {
      return NextResponse.json(
        { error: 'You do not have permission to modify this property' },
        { status: 403 }
      );
    }

    // Check if this manager manages this property
    if (property.managerId !== managerId) {
      return NextResponse.json(
        { error: 'You are not the manager of this property' },
        { status: 403 }
      );
    }

    const oldStatus = property.status;

    // Prepare update data
    const updateData: any = {
      status: status,
    };

    // If changing to AVAILABLE, clear rental info
    if (status === 'AVAILABLE') {
      updateData.rentedById = null;
      updateData.rentedAt = null;
    }

    // Update property status
    const updatedProperty = await prisma.property.update({
      where: { id },
      data: updateData,
      include: {
        rentedBy: true,
        manager: {
          include: {
            user: true,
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
      metadata: JSON.stringify({
        propertyId: property.id,
        propertyTitle: property.title,
        oldStatus: oldStatus,
        newStatus: status,
        notes: notes,
      }),
    });

    return NextResponse.json({
      success: true,
      message: `Property status changed to ${status}`,
      property: {
        id: updatedProperty.id,
        title: updatedProperty.title,
        status: updatedProperty.status,
        rentedBy: updatedProperty.rentedBy ? {
          name: updatedProperty.rentedBy.name,
          email: updatedProperty.rentedBy.email,
        } : null,
        rentedAt: updatedProperty.rentedAt,
      },
    });
  } catch (error) {
    console.error('Error changing property status:', error);
    return NextResponse.json(
      { error: 'Failed to change property status' },
      { status: 500 }
    );
  }
}

