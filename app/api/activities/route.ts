/**
 * /api/activities - Activity log endpoints
 * 
 * Refactored to use ActivityService for clean separation of concerns
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ActivityService } from '@/lib/services';

// Instantiate service with dependency injection
const activityService = new ActivityService(prisma);

/**
 * GET - Fetch activities with filters
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    // Build filter from query params
    const filter = {
      userId: searchParams.get('userId') || undefined,
      agencyId: searchParams.get('agencyId') || undefined,
      managerId: searchParams.get('managerId') || undefined,
      inspectorId: searchParams.get('inspectorId') || undefined,
      limit: parseInt(searchParams.get('limit') || '50'),
    };

    // Use service to list activities
    const result = await activityService.list(filter);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { activities: result.data },
      { status: 200 }
    );
  } catch (error) {
    console.error('Fetch activities error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: 'Internal server error', details: errorMessage },
      { status: 500 }
    );
  }
}

/**
 * POST - Create a new activity log entry
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { type, description, userId, agencyId, managerId, inspectorId, metadata } = body;

    if (!type || !description) {
      return NextResponse.json(
        { error: 'Type and description are required' },
        { status: 400 }
      );
    }

    // Use service to log activity
    const result = await activityService.log({
      type,
      description,
      userId,
      agencyId,
      managerId,
      inspectorId,
      metadata,
    });

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        message: 'Activity logged successfully',
        activity: result.data,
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
