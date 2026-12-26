import { NextResponse } from 'next/server';
import { askJainGPT } from '@/lib/jaingpt';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { message } = body;

    if (!message || typeof message !== 'string' || !message.trim()) {
      return NextResponse.json(
        { error: 'Message content is required.' },
        { status: 400 }
      );
    }

    const result = await askJainGPT(message);
    return NextResponse.json(result);
  } catch (err: any) {
    console.error('Error in /api/chat:', err);
    return NextResponse.json(
      { error: err.message || 'An error occurred processing your query.' },
      { status: 500 }
    );
  }
}
