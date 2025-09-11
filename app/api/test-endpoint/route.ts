import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json();
    
    if (!url) {
      return NextResponse.json({ 
        success: false, 
        error: 'URL is required' 
      });
    }

    // Test the API endpoint
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'User-Agent': 'FinBoard-Dashboard/1.0',
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      return NextResponse.json({
        success: false,
        error: `API returned ${response.status}: ${response.statusText}`
      });
    }

    const data = await response.json();
    
    return NextResponse.json({
      success: true,
      data,
      message: 'API connection successful'
    });

  } catch (error) {
    console.error('API test error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
