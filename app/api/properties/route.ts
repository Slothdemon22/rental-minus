/**
 * GET /api/properties - Public property listing endpoint
 * 
 * Refactored to use PropertyService for clean separation of concerns
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { PropertyService } from '@/lib/services';

// Instantiate service with dependency injection
const propertyService = new PropertyService(prisma);

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    // Build filter from query params
    const filter = {
      status: searchParams.get('status') || 'AVAILABLE',
      propertyType: searchParams.get('propertyType') || undefined,
      search: searchParams.get('search') || undefined,
    };

    // Use service to list properties
    const result = await propertyService.list(filter);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        properties: result.data,
        total: result.data?.length || 0,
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
