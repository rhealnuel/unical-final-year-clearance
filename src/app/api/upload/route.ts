// app/api/upload/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { put } from '@vercel/blob';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    // Validate file type
    const fileType = file.type;
    const fileName = file.name;
    const isPdf = fileType === 'application/pdf' || fileName.toLowerCase().endsWith('.pdf');
    const isImage = fileType.startsWith('image/');

    if (!isPdf && !isImage) {
      return NextResponse.json({ 
        error: 'Only PDF and image files are allowed' 
      }, { status: 400 });
    }

    // Validate file size (10MB max)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      return NextResponse.json({ 
        error: 'File size exceeds 10MB limit' 
      }, { status: 400 });
    }

    console.log('File details:', {
      name: fileName,
      type: fileType,
      size: file.size,
      isPdf,
      isImage
    });

    // Generate unique filename
    const timestamp = Date.now();
    const cleanName = fileName.replace(/\s+/g, '_').replace(/[^a-zA-Z0-9._-]/g, '');
    const uniqueFileName = `student-clearance/${timestamp}_${cleanName}`;

    // Upload to Vercel Blob
    const blob = await put(uniqueFileName, file, {
      access: 'public',
      addRandomSuffix: false, // We're already adding timestamp
    });

    console.log('Upload successful:', {
      url: blob.url,
      pathname: blob.pathname,
      downloadUrl: blob.downloadUrl
    });

    // Return the blob response
    return NextResponse.json({
      url: blob.url,
      secure_url: blob.url, // For compatibility with existing code
      pathname: blob.pathname,
      size: file.size, // Use the original file size
      downloadUrl: blob.downloadUrl
    });

  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json({ 
      error: 'Upload failed', 
      details: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 });
  }
}