import { NextResponse } from 'next/server';
import { clearJainGPTMemory } from '@/lib/jaingpt';

export async function POST() {
  try {
    const message = await clearJainGPTMemory();
    return NextResponse.json({ message });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Failed to clear memory' },
      { status: 500 }
    );
  }
}
