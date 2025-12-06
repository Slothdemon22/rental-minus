import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const agencies = await prisma.agency.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            status: true,
            createdAt: true,
          },
        },
        _count: {
          select: {
            properties: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    const formattedAgencies = agencies.map((agency) => ({
      id: agency.id,
      name: agency.name,
      email: agency.email,
      phone: agency.phone || '',
      licenseNumber: agency.licenseNumber,
      description: agency.description || '',
      status: agency.status.toLowerCase(),
      createdAt: agency.createdAt.toISOString().split('T')[0],
      propertiesCount: agency._count.properties,
    }));

    return NextResponse.json({ agencies: formattedAgencies }, { status: 200 });
  } catch (error) {
    console.error('Error fetching agencies:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}


