import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET - Fetch a single property by ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: 'Property ID is required' },
        { status: 400 }
      );
    }

    // Fetch property with all related data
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
        rentedBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        inspections: {
          include: {
            inspector: {
              include: {
                user: {
                  select: {
                    name: true,
                    email: true,
                    phone: true,
                  },
                },
              },
            },
            property: {
              select: {
                manager: {
                  include: {
                    user: {
                      select: {
                        name: true,
                      },
                    },
                  },
                },
                agency: {
                  select: {
                    name: true,
                    email: true,
                  },
                },
              },
            },
          },
          orderBy: {
            scheduledDate: 'desc',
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

    // Format property for public viewing
    const formattedProperty = {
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
      agency: property.agency
        ? {
            name: property.agency.name,
            email: property.agency.email,
          }
        : null,
      rentedBy: property.rentedBy
        ? {
            name: property.rentedBy.name,
            email: property.rentedBy.email,
          }
        : null,
      rentedAt: property.rentedAt?.toISOString() || null,
      createdAt: property.createdAt.toISOString().split('T')[0],
      inspections: property.inspections.map((inspection) => {
        // Parse findings if it's a JSON string, otherwise use empty array
        let findingsArray: Array<{ category: string; status: string; notes: string }> = [];
        if (inspection.findings) {
          try {
            const parsed = JSON.parse(inspection.findings);
            if (Array.isArray(parsed)) {
              findingsArray = parsed;
            }
          } catch (e) {
            // If parsing fails, treat findings as a single note
            findingsArray = [{
              category: 'General',
              status: 'pending',
              notes: inspection.findings,
            }];
          }
        }

        return {
          id: inspection.id,
          inspectorName: inspection.inspector.user.name,
          inspectorEmail: inspection.inspector.user.email,
          inspectorPhone: inspection.inspector.user.phone || '',
          inspectionDate: inspection.scheduledDate.toISOString().split('T')[0],
          inspectionTime: inspection.scheduledTime || '',
          propertyManager: inspection.property.manager?.user.name || 'Unassigned',
          agency: inspection.property.agency.name,
          agencyEmail: inspection.property.agency.email,
          status: inspection.status.toLowerCase(),
          report: inspection.notes || inspection.findings || '',
          images: Array.isArray(inspection.images) ? inspection.images : [],
          findings: findingsArray,
        };
      }),
    };

    return NextResponse.json({ property: formattedProperty }, { status: 200 });
  } catch (error) {
    console.error('Fetch property error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

