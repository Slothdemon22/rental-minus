import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

interface Activity {
  id: string;
  type: string;
  description: string;
  user: string;
  timestamp: string;
  status: string;
}

export async function GET(request: NextRequest) {
  try {
    // Fetch recent activities from various sources
    const activities: Activity[] = [];

    // Recent agency signups
    const recentAgencies = await prisma.agency.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });

    recentAgencies.forEach((agency) => {
      activities.push({
        id: `agency-${agency.id}`,
        type: 'agency_signup',
        description: `New agency registered: ${agency.name}`,
        user: 'System',
        timestamp: agency.createdAt.toISOString(),
        status: agency.status === 'APPROVED' ? 'success' : agency.status === 'REJECTED' ? 'warning' : 'info',
      });
    });

    // Recent user signups
    const recentUsers = await prisma.user.findMany({
      where: {
        role: 'TENANT',
      },
      take: 10,
      orderBy: { createdAt: 'desc' },
    });

    recentUsers.forEach((user) => {
      activities.push({
        id: `user-${user.id}`,
        type: 'user_signup',
        description: `New user registered: ${user.name}`,
        user: 'System',
        timestamp: user.createdAt.toISOString(),
        status: user.status === 'ACTIVE' ? 'success' : 'info',
      });
    });

    // Recent property additions
    const recentProperties = await prisma.property.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        agency: {
          select: {
            name: true,
          },
        },
      },
    });

    recentProperties.forEach((property) => {
      activities.push({
        id: `property-${property.id}`,
        type: 'property_added',
        description: `Property added: ${property.title}`,
        user: property.agency?.name || 'Unknown',
        timestamp: property.createdAt.toISOString(),
        status: 'success',
      });
    });

    // Recent agency status changes (from user status changes)
    const statusChangedUsers = await prisma.user.findMany({
      where: {
        role: 'OWNER',
        updatedAt: {
          not: undefined,
        },
      },
      take: 10,
      orderBy: { updatedAt: 'desc' },
      include: {
        agency: {
          select: {
            name: true,
            status: true,
          },
        },
      },
    });

    statusChangedUsers.forEach((user) => {
      if (user.agency) {
        activities.push({
          id: `status-${user.id}`,
          type: 'status_change',
          description: `Agency status changed: ${user.agency.name} → ${user.agency.status}`,
          user: 'Admin',
          timestamp: user.updatedAt.toISOString(),
          status: user.agency.status === 'APPROVED' ? 'success' : user.agency.status === 'REJECTED' ? 'warning' : 'info',
        });
      }
    });

    // Sort by timestamp (most recent first) and limit to 50
    activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    const limitedActivities = activities.slice(0, 50);

    // Format timestamps
    const formattedActivities = limitedActivities.map((activity) => ({
      ...activity,
      timestamp: new Date(activity.timestamp).toLocaleString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }),
    }));

    return NextResponse.json({ activities: formattedActivities }, { status: 200 });
  } catch (error) {
    console.error('Error fetching activities:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}


