import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  try {
    // Check if Supabase is configured (support multiple naming conventions)
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 
                       process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 
                       process.env.SUPABASE_ANON_KEY;
    const bucketName = process.env.SUPABASE_BUCKET_NAME || 
                      process.env.NEXT_PUBLIC_SUPABASE_BUCKET_NAME || 
                      process.env.SUPABASE_BUCKET || 
                      'property-images';
    
    console.log('=== IMAGE UPLOAD START ===');
    console.log('Supabase URL:', supabaseUrl ? `✅ Set (${supabaseUrl.substring(0, 30)}...)` : '❌ Missing');
    console.log('Supabase Key:', supabaseKey ? `✅ Set (${supabaseKey.substring(0, 20)}...)` : '❌ Missing');
    console.log('Bucket Name:', bucketName);
    console.log('Environment check:');
    console.log('  - NEXT_PUBLIC_SUPABASE_URL:', process.env.NEXT_PUBLIC_SUPABASE_URL ? '✅' : '❌');
    console.log('  - SUPABASE_URL:', process.env.SUPABASE_URL ? '✅' : '❌');
    console.log('  - SUPABASE_SERVICE_ROLE_KEY:', process.env.SUPABASE_SERVICE_ROLE_KEY ? '✅' : '❌');
    console.log('  - NEXT_PUBLIC_SUPABASE_ANON_KEY:', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? '✅' : '❌');
    console.log('  - SUPABASE_ANON_KEY:', process.env.SUPABASE_ANON_KEY ? '✅' : '❌');
    console.log('  - SUPABASE_BUCKET_NAME:', process.env.SUPABASE_BUCKET_NAME ? '✅' : '❌');
    console.log('  - NEXT_PUBLIC_SUPABASE_BUCKET_NAME:', process.env.NEXT_PUBLIC_SUPABASE_BUCKET_NAME ? '✅' : '❌');
    console.log('  - SUPABASE_BUCKET:', process.env.SUPABASE_BUCKET ? '✅' : '❌');
    
    if (!supabaseUrl || !supabaseKey) {
      const missingVars = [];
      if (!supabaseUrl) missingVars.push('NEXT_PUBLIC_SUPABASE_URL');
      if (!supabaseKey) {
        if (!process.env.SUPABASE_SERVICE_ROLE_KEY && !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
          missingVars.push('SUPABASE_SERVICE_ROLE_KEY or NEXT_PUBLIC_SUPABASE_ANON_KEY');
        }
      }
      
      console.error('❌ Missing Supabase configuration');
      console.error('Missing variables:', missingVars.join(', '));
      
      return NextResponse.json(
        { 
          error: 'Image upload is not configured. Please set Supabase environment variables.',
          missing: missingVars,
          details: {
            NEXT_PUBLIC_SUPABASE_URL: supabaseUrl ? 'Set' : 'Missing',
            SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY ? 'Set' : 'Missing',
            NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'Set' : 'Missing',
            SUPABASE_BUCKET_NAME: process.env.SUPABASE_BUCKET_NAME || 'Using default: property-images',
          }
        },
        { status: 503 }
      );
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;
    const folder = formData.get('folder') as string || 'properties';

    if (!file) {
      console.error('❌ No file provided');
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    console.log('File received:', {
      name: file.name,
      type: file.type,
      size: `${(file.size / 1024).toFixed(2)} KB`,
    });

    // Validate file type
    if (!file.type.startsWith('image/')) {
      console.error('❌ Invalid file type:', file.type);
      return NextResponse.json(
        { error: 'File must be an image' },
        { status: 400 }
      );
    }

    // Validate file size (5MB max)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      console.error('❌ File too large:', `${(file.size / 1024 / 1024).toFixed(2)} MB`);
      return NextResponse.json(
        { error: 'File size must be less than 5MB' },
        { status: 400 }
      );
    }

    const supabase = createServerClient();

    // Generate unique filename
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
    const filePath = `${folder}/${fileName}`;

    console.log('Uploading to path:', filePath);

    // Convert File to ArrayBuffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    console.log('Buffer size:', `${(buffer.length / 1024).toFixed(2)} KB`);
    
    // Upload to Supabase Storage
    console.log('Uploading to bucket:', bucketName);
    const { data, error } = await supabase.storage
      .from(bucketName)
      .upload(filePath, buffer, {
        contentType: file.type,
        upsert: false,
      });

    if (error) {
      console.error('❌ Supabase upload error:', {
        message: error.message,
        statusCode: error.statusCode,
        error: error,
      });
      return NextResponse.json(
        { error: `Failed to upload image: ${error.message}` },
        { status: 500 }
      );
    }

    console.log('✅ Upload successful! Data:', data);

    // Get public URL
    const { data: urlData } = supabase.storage
      .from(bucketName)
      .getPublicUrl(filePath);

    console.log('✅ Public URL generated:', urlData.publicUrl);
    console.log('=== IMAGE UPLOAD SUCCESS ===');

    return NextResponse.json(
      {
        url: urlData.publicUrl,
        path: filePath,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('❌ Upload error:', error);
    if (error instanceof Error) {
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
    }
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

