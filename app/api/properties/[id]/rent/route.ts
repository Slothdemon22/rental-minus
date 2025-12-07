import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { logActivity } from '@/lib/activity-logger';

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
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    // Check if property exists and is available
    const property = await prisma.property.findUnique({
      where: { id },
      include: {
        agency: true,
        manager: {
          include: {
            user: true,
          },
        },
      },
    });

    if (!property) {
      return NextResponse.json(
        { error: 'Property not found' },
        { status: 404 }
      );
    }

    if (property.status !== 'AVAILABLE') {
      return NextResponse.json(
        { error: 'Property is not available for rent' },
        { status: 400 }
      );
    }

    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Update property status to RENTED
    const updatedProperty = await prisma.property.update({
      where: { id },
      data: {
        status: 'RENTED',
        rentedById: userId,
        rentedAt: new Date(),
      },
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
      type: 'property_rented',
      description: `Property "${property.title}" was rented by ${user.name}`,
      userId: userId,
      agencyId: property.ownerId,
      managerId: property.managerId || undefined,
      metadata: {
        propertyId: property.id,
        propertyTitle: property.title,
        renterId: userId,
        renterName: user.name,
        renterEmail: user.email,
      },
    });

    return NextResponse.json(
      {
        message: 'Property rented successfully',
        property: updatedProperty,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Rent property error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}


