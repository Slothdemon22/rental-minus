import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET - Fetch properties for an agency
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

    // Fetch properties owned by this agency
    const properties = await prisma.property.findMany({
      where: {
        ownerId: agencyId,
      },
      include: {
        images: {
          orderBy: {
            order: 'asc',
          },
        },
        manager: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
        units: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json(
      {
        properties,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Fetch properties error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST - Create a new property (agency admin only)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      title,
      description,
      address,
      city,
      state,
      zipCode,
      price,
      bedrooms,
      bathrooms,
      squareFeet,
      propertyType,
      yearBuilt,
      parking,
      petFriendly,
      status,
      agencyId,
      managerId,
      imageUrls,
    } = body;

    // Basic validation
    if (!title || !address || !city || !state || !zipCode || !price || !bedrooms || !bathrooms || !propertyType || !agencyId) {
      return NextResponse.json(
        { error: 'Required fields are missing' },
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

    if (agency.status !== 'APPROVED') {
      return NextResponse.json(
        { error: 'Agency must be approved to create properties' },
        { status: 403 }
      );
    }

    // Verify manager belongs to agency if provided
    if (managerId) {
      const manager = await prisma.propertyManager.findFirst({
        where: {
          id: managerId,
          agencyId: agencyId,
        },
      });

      if (!manager) {
        return NextResponse.json(
          { error: 'Property manager not found or does not belong to this agency' },
          { status: 404 }
        );
      }
    }

    // Create property
    const property = await prisma.property.create({
      data: {
        title,
        description: description || null,
        address,
        city,
        state,
        zipCode,
        price: parseFloat(price),
        bedrooms: parseInt(bedrooms),
        bathrooms: parseFloat(bathrooms),
        squareFeet: squareFeet ? parseInt(squareFeet) : null,
        propertyType,
        yearBuilt: yearBuilt ? parseInt(yearBuilt) : null,
        parking: parking || null,
        petFriendly: petFriendly || false,
        status: status || 'AVAILABLE',
        ownerId: agencyId, // Agency owns the property
        managerId: managerId || null, // Optional manager assignment
      },
    });

    // Add images if provided
    if (imageUrls && Array.isArray(imageUrls) && imageUrls.length > 0) {
      await prisma.propertyImage.createMany({
        data: imageUrls.map((url: string, index: number) => ({
          propertyId: property.id,
          url,
          order: index,
        })),
      });
    }

    // Fetch created property with relations
    const createdProperty = await prisma.property.findUnique({
      where: { id: property.id },
      include: {
        images: true,
        manager: {
          include: {
            user: true,
          },
        },
        agency: {
          include: {
            user: true,
          },
        },
      },
    });

    // Log activity
    if (createdProperty && createdProperty.agency?.user?.id) {
      await prisma.activityLog.create({
        data: {
          type: 'property_created',
          description: `Property "${title}" created and assigned to ${createdProperty.manager?.user.name || 'unassigned manager'}`,
          userId: createdProperty.agency.user.id,
          agencyId: agencyId,
          managerId: managerId || null,
          metadata: JSON.stringify({
            propertyId: property.id,
            propertyTitle: title,
            managerId: managerId || null,
          }),
        },
      });
    }

    return NextResponse.json(
      {
        message: 'Property created successfully',
        property: createdProperty,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create property error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

