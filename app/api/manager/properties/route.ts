import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET - Fetch properties for a property manager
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

    // Fetch properties managed by this manager
    const properties = await prisma.property.findMany({
      where: {
        managerId: managerId,
      },
      include: {
        images: {
          orderBy: {
            order: 'asc',
          },
        },
        units: true,
        rentedBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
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

// POST - Create a new property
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
      managerId,
      imageUrls,
    } = body;

    // Basic validation
    if (!title || !address || !city || !state || !zipCode || !price || !bedrooms || !bathrooms || !propertyType || !managerId) {
      return NextResponse.json(
        { error: 'Required fields are missing' },
        { status: 400 }
      );
    }

    // Verify manager exists and get agency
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
        ownerId: manager.agency.id, // Agency owns the property
        managerId: managerId,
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
        agency: true,
      },
    });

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


