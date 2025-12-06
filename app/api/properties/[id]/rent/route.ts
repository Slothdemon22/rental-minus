/**
 * POST /api/properties/[id]/rent - Property rental endpoint
 * 
 * Refactored to use PropertyService and ActivityService
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { PropertyService, ActivityService } from '@/lib/services';

// Instantiate services with dependency injection
const propertyService = new PropertyService(prisma);
const activityService = new ActivityService(prisma);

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

    // Use service to rent property
    const result = await propertyService.rent({
      propertyId: id,
      userId,
    });

    if (!result.success) {
      const status = result.error?.includes('not found') ? 404 : 400;
      return NextResponse.json(
        { error: result.error },
        { status }
      );
    }

    const { property, rentedBy } = result.data;

    // Log activity for the rental
    await activityService.logPropertyActivity(
      'property_rented',
      `Property "${property.title}" was rented by ${rentedBy.name} (${rentedBy.email})`,
      {
        propertyId: property.id,
        propertyTitle: property.title,
        userId: userId,
        agencyId: property.ownerId,
        managerId: property.managerId || undefined,
      }
    );

    return NextResponse.json({
      success: true,
      message: 'Property rented successfully!',
      property: {
        id: property.id,
        title: property.title,
        status: property.status,
        rentedBy: property.rentedBy
          ? { name: property.rentedBy.name, email: property.rentedBy.email }
          : null,
        rentedAt: property.rentedAt,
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
