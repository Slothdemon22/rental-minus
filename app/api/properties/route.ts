import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET - Fetch all public properties (for browsing)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') || 'AVAILABLE';
    const propertyType = searchParams.get('propertyType');
    const search = searchParams.get('search');

    // Build where clause
    const where: any = {
      status: status === 'all' ? undefined : status,
    };

    if (propertyType && propertyType !== 'all') {
      where.propertyType = propertyType;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { address: { contains: search, mode: 'insensitive' } },
        { city: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    // Fetch properties with images and manager info
    const properties = await prisma.property.findMany({
      where,
      include: {
        images: {
          orderBy: {
            order: 'asc',
          },
          take: 1, // Only get first image for listing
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
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Format properties for public viewing
    const formattedProperties = properties.map((property) => ({
      id: property.id,
      title: property.title,
      address: property.address,
      city: property.city,
      state: property.state,
      zipCode: property.zipCode,
      price: property.price,
      bedrooms: property.bedrooms,
      bathrooms: property.bathrooms,
      squareFeet: property.squareFeet,
      propertyType: property.propertyType,
      status: property.status.toLowerCase(),
      description: property.description || '',
      yearBuilt: property.yearBuilt,
      parking: property.parking,
      petFriendly: property.petFriendly,
      images: property.images.map((img) => img.url),
      manager: property.manager
        ? {
            name: property.manager.user.name,
            email: property.manager.user.email,
            phone: property.manager.user.phone,
          }
        : null,
      agency: property.agency ? property.agency.name : null,
      createdAt: property.createdAt.toISOString().split('T')[0],
    }));

    return NextResponse.json(
      {
        properties: formattedProperties,
        total: formattedProperties.length,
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


