import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET - Fetch a single inspection
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const inspectorId = searchParams.get('inspectorId');

    if (!id || !inspectorId) {
      return NextResponse.json(
        { error: 'Inspection ID and Inspector ID are required' },
        { status: 400 }
      );
    }

    // Fetch inspection and verify it belongs to this inspector
    const inspection = await prisma.inspection.findUnique({
      where: { id },
      include: {
        property: {
          select: {
            id: true,
            title: true,
            address: true,
            city: true,
            state: true,
            zipCode: true,
            description: true,
            price: true,
            bedrooms: true,
            bathrooms: true,
            squareFeet: true,
            propertyType: true,
            agency: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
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
      },
    });

    if (!inspection) {
      return NextResponse.json(
        { error: 'Inspection not found' },
        { status: 404 }
      );
    }

    if (inspection.inspectorId !== inspectorId) {
      return NextResponse.json(
        { error: 'You do not have permission to view this inspection' },
        { status: 403 }
      );
    }

    return NextResponse.json({ inspection }, { status: 200 });
  } catch (error) {
    console.error('Fetch inspection error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT - Update/Submit inspection
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const inspectorId = searchParams.get('inspectorId');
    const body = await request.json();

    if (!id || !inspectorId) {
      return NextResponse.json(
        { error: 'Inspection ID and Inspector ID are required' },
        { status: 400 }
      );
    }

    // Verify inspection exists and belongs to this inspector
    const existingInspection = await prisma.inspection.findUnique({
      where: { id },
    });

    if (!existingInspection) {
      return NextResponse.json(
        { error: 'Inspection not found' },
        { status: 404 }
      );
    }

    if (existingInspection.inspectorId !== inspectorId) {
      return NextResponse.json(
        { error: 'You do not have permission to update this inspection' },
        { status: 403 }
      );
    }

    // Parse findings if provided
    let findingsString: string | null = existingInspection.findings;
    if (body.findings !== undefined) {
      if (Array.isArray(body.findings)) {
        // If it's an array, stringify it (even if empty, we'll store it)
        findingsString = body.findings.length > 0 ? JSON.stringify(body.findings) : null;
      } else if (typeof body.findings === 'string') {
        // If it's already a string, use it directly
        try {
          // Try to parse it to validate it's valid JSON
          JSON.parse(body.findings);
          findingsString = body.findings.length > 0 ? body.findings : null;
        } catch (e) {
          // If it's not valid JSON, treat it as a plain string
          findingsString = body.findings.length > 0 ? body.findings : null;
        }
      }
    }

    console.log('Updating inspection:', {
      id,
      inspectorId,
      status: body.status,
      hasNotes: !!body.notes,
      findingsType: Array.isArray(body.findings) ? 'array' : typeof body.findings,
      findingsLength: Array.isArray(body.findings) ? body.findings.length : 0,
      findingsString: findingsString ? (findingsString.length > 100 ? findingsString.substring(0, 100) + '...' : findingsString) : null,
      completedDate: body.completedDate,
      completedTime: body.completedTime,
    });

    // Update inspection
    const updatedInspection = await prisma.inspection.update({
      where: { id },
      data: {
        status: body.status ? body.status.toUpperCase() : existingInspection.status,
        notes: body.notes !== undefined ? body.notes : existingInspection.notes,
        findings: findingsString,
        images: body.images !== undefined ? body.images : existingInspection.images,
        completedDate: body.completedDate ? new Date(body.completedDate) : existingInspection.completedDate,
        completedTime: body.completedTime !== undefined ? body.completedTime : existingInspection.completedTime,
      },
      include: {
        property: {
          select: {
            title: true,
            address: true,
            agency: {
              select: {
                name: true,
                email: true,
              },
            },
          },
        },
        manager: {
          include: {
            user: {
              select: {
                name: true,
                email: true,
              },
            },
          },
        },
      },
    });

    // Log activity if inspection was completed
    if (body.status === 'COMPLETED' && existingInspection.status !== 'COMPLETED') {
      const inspector = await prisma.inspector.findUnique({
        where: { id: inspectorId },
        include: {
          user: true,
          agency: true,
        },
      });

      if (inspector) {
        await prisma.activityLog.create({
          data: {
            type: 'inspection_completed',
            description: `Inspection completed for "${updatedInspection.property.title}"`,
            userId: inspector.user.id,
            agencyId: inspector.agencyId,
            managerId: existingInspection.managerId,
            inspectorId: inspectorId,
            metadata: JSON.stringify({
              inspectionId: id,
              propertyId: existingInspection.propertyId,
              completedDate: body.completedDate,
            }),
          },
        });
      }
    }

    return NextResponse.json(
      {
        message: 'Inspection updated successfully',
        inspection: updatedInspection,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Update inspection error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

