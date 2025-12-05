import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET - Fetch activities for a user/agency/manager/inspector
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const agencyId = searchParams.get('agencyId');
    const managerId = searchParams.get('managerId');
    const inspectorId = searchParams.get('inspectorId');
    const limit = parseInt(searchParams.get('limit') || '50');

    const where: any = {};

    if (agencyId) {
      where.agencyId = agencyId;
    }
    if (managerId) {
      where.managerId = managerId;
    }
    if (inspectorId) {
      where.inspectorId = inspectorId;
    }
    if (userId) {
      where.userId = userId;
    }

    const activities = await prisma.activityLog.findMany({
      where,
      include: {
        user: {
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
      take: limit,
    });

    const formattedActivities = activities.map((activity) => ({
      id: activity.id,
      type: activity.type,
      description: activity.description,
      userId: activity.userId,
      userName: activity.user?.name || 'System',
      userEmail: activity.user?.email || '',
      agencyId: activity.agencyId,
      managerId: activity.managerId,
      inspectorId: activity.inspectorId,
      metadata: activity.metadata ? JSON.parse(activity.metadata) : {},
      createdAt: activity.createdAt.toISOString(),
    }));

    return NextResponse.json({ activities: formattedActivities }, { status: 200 });
  } catch (error) {
    console.error('Fetch activities error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST - Create an activity log
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      type,
      description,
      userId,
      agencyId,
      managerId,
      inspectorId,
      metadata,
    } = body;

    if (!type || !description) {
      return NextResponse.json(
        { error: 'Type and description are required' },
        { status: 400 }
      );
    }

    const activity = await prisma.activityLog.create({
      data: {
        type,
        description,
        userId: userId || null,
        agencyId: agencyId || null,
        managerId: managerId || null,
        inspectorId: inspectorId || null,
        metadata: metadata ? JSON.stringify(metadata) : null,
      },
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        message: 'Activity logged successfully',
        activity: {
          ...activity,
          metadata: activity.metadata ? JSON.parse(activity.metadata) : {},
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create activity error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

