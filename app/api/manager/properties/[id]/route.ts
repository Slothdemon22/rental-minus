import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET - Fetch a single property for a manager
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const managerId = searchParams.get('managerId');

    if (!id) {
      return NextResponse.json(
        { error: 'Property ID is required' },
        { status: 400 }
      );
    }

    if (!managerId) {
      return NextResponse.json(
        { error: 'Manager ID is required' },
        { status: 400 }
      );
    }

    // Verify manager exists
    const manager = await prisma.propertyManager.findUnique({
      where: { id: managerId },
    });

    if (!manager) {
      return NextResponse.json(
        { error: 'Property manager not found' },
        { status: 404 }
      );
    }

    // Fetch property and verify it belongs to this manager
    const property = await prisma.property.findUnique({
      where: { id },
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
                phone: true,
              },
            },
          },
        },
        agency: {
          select: {
            id: true,
            name: true,
            email: true,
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

    // Verify the property is assigned to this manager
    if (property.managerId !== managerId) {
      return NextResponse.json(
        { error: 'You do not have permission to view this property' },
        { status: 403 }
      );
    }

    return NextResponse.json({ property }, { status: 200 });
  } catch (error) {
    console.error('Fetch property error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT - Update a property (manager can only update certain fields)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const managerId = searchParams.get('managerId');
    const body = await request.json();

    if (!id || !managerId) {
      return NextResponse.json(
        { error: 'Property ID and Manager ID are required' },
        { status: 400 }
      );
    }

    // Verify manager exists
    const manager = await prisma.propertyManager.findUnique({
      where: { id: managerId },
    });

    if (!manager) {
      return NextResponse.json(
        { error: 'Property manager not found' },
        { status: 404 }
      );
    }

    // Verify property exists and belongs to this manager
    const existingProperty = await prisma.property.findUnique({
      where: { id },
    });

    if (!existingProperty) {
      return NextResponse.json(
        { error: 'Property not found' },
        { status: 404 }
      );
    }

    if (existingProperty.managerId !== managerId) {
      return NextResponse.json(
        { error: 'You do not have permission to edit this property' },
        { status: 403 }
      );
    }

    // Update property (managers can update all property fields)
    const updatedProperty = await prisma.property.update({
      where: { id },
      data: {
        title: body.title !== undefined ? body.title : existingProperty.title,
        description: body.description !== undefined ? body.description : existingProperty.description,
        address: body.address !== undefined ? body.address : existingProperty.address,
        city: body.city !== undefined ? body.city : existingProperty.city,
        state: body.state !== undefined ? body.state : existingProperty.state,
        zipCode: body.zipCode !== undefined ? body.zipCode : existingProperty.zipCode,
        price: body.price !== undefined ? parseFloat(body.price) : existingProperty.price,
        bedrooms: body.bedrooms !== undefined ? parseInt(body.bedrooms) : existingProperty.bedrooms,
        bathrooms: body.bathrooms !== undefined ? parseFloat(body.bathrooms) : existingProperty.bathrooms,
        squareFeet: body.squareFeet !== undefined && body.squareFeet !== '' ? parseInt(body.squareFeet) : existingProperty.squareFeet,
        propertyType: body.propertyType !== undefined ? body.propertyType : existingProperty.propertyType,
        yearBuilt: body.yearBuilt !== undefined && body.yearBuilt !== '' ? parseInt(body.yearBuilt) : existingProperty.yearBuilt,
        status: body.status || existingProperty.status,
        parking: body.parking !== undefined ? body.parking : existingProperty.parking,
        petFriendly: body.petFriendly !== undefined ? body.petFriendly : existingProperty.petFriendly,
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
                phone: true,
              },
            },
          },
        },
        agency: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        message: 'Property updated successfully',
        property: updatedProperty,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Update property error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}


