/**
 * POST /api/auth/signin - User authentication endpoint
 * 
 * Refactored to use AuthService for clean separation of concerns
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { AuthService } from '@/lib/services';

// Instantiate service with dependency injection
const authService = new AuthService(prisma);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

    // Basic validation
    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Use service to authenticate
    const result = await authService.signIn({ email, password });

    if (!result.success) {
      // Determine appropriate status code
      const status = result.error === 'Account is not active' ? 403 : 401;
      return NextResponse.json(
        { error: result.error },
        { status }
      );
    }

    return NextResponse.json(
      {
        message: 'Sign in successful',
        user: result.data,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Signin error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
