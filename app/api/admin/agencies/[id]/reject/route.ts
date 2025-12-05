import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    // Handle both sync and async params
    const params = context.params;
    const agencyId = params instanceof Promise ? (await params).id : params.id;

    if (!agencyId || typeof agencyId !== 'string') {
      return NextResponse.json(
        { error: 'Agency ID is required' },
        { status: 400 }
      );
    }
    const body = await request.json();
    const { reason } = body;

    // Find agency
    const agency = await prisma.agency.findUnique({
      where: { id: agencyId },
    });

    if (!agency) {
      return NextResponse.json(
        { error: 'Agency not found' },
        { status: 404 }
      );
    }

    if (agency.status === 'REJECTED') {
      return NextResponse.json(
        { error: 'Agency is already rejected' },
        { status: 400 }
      );
    }

    // Update agency status
    await prisma.agency.update({
      where: { id: agencyId },
      data: { status: 'REJECTED' },
    });

    // Optionally update user status to inactive
    await prisma.user.update({
      where: { id: agency.userId },
      data: { status: 'INACTIVE' },
    });

    return NextResponse.json(
      {
        message: 'Agency rejected successfully',
        agency: {
          id: agency.id,
          name: agency.name,
          email: agency.email,
          status: 'REJECTED',
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Agency rejection error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

