import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { logActivity } from '@/lib/activity-logger';

// POST /api/properties/[id]/rent - Rent a property
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { userId } = body;

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required. Please log in to rent a property.' },
        { status: 400 }
      );
    }

    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'User not found. Please log in again.' },
        { status: 404 }
      );
    }

    // Get the property with manager info
    const property = await prisma.property.findUnique({
      where: { id },
      include: {
        manager: {
          include: {
            user: true,
            agency: true,
          },
        },
        agency: true,
      },
    });

    if (!property) {
      return NextResponse.json(
        { error: 'Property not found' },
        { status: 404 }
      );
    }

    // Check if property is available for rent
    if (property.status !== 'AVAILABLE') {
      return NextResponse.json(
        { error: `This property is not available for rent. Current status: ${property.status}` },
        { status: 400 }
      );
    }

    // Rent the property
    const updatedProperty = await prisma.property.update({
      where: { id },
      data: {
        status: 'RENTED',
        rentedById: userId,
        rentedAt: new Date(),
      },
      include: {
        manager: {
          include: {
            user: true,
          },
        },
        agency: true,
        rentedBy: true,
      },
    });

    // Log activity for the agency
    await logActivity({
      type: 'property_rented',
      description: `Property "${property.title}" was rented by ${user.name} (${user.email})`,
      userId: userId,
      agencyId: property.ownerId,
      managerId: property.managerId || undefined,
      metadata: JSON.stringify({
        propertyId: property.id,
        propertyTitle: property.title,
        rentedByName: user.name,
        rentedByEmail: user.email,
        price: property.price,
      }),
    });

    return NextResponse.json({
      success: true,
      message: 'Property rented successfully!',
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
    console.error('Error renting property:', error);
    return NextResponse.json(
      { error: 'Failed to rent property' },
      { status: 500 }
    );
  }
}

