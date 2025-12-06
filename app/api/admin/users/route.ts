import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    // Fetch all users (tenants only for now, as agencies/managers/inspectors are managed separately)
    const users = await prisma.user.findMany({
      where: {
        role: 'TENANT',
      },
      include: {
        tenant: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    const formattedUsers = users.map((user) => ({
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone || '',
      status: user.status.toLowerCase(),
      createdAt: user.createdAt.toISOString().split('T')[0],
      propertiesViewed: 0, // TODO: Implement property view tracking
      applicationsCount: 0, // TODO: Implement application tracking
    }));

    return NextResponse.json({ users: formattedUsers }, { status: 200 });
  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}


