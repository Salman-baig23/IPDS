import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const res = await fetch('https://api.frankfurter.app/latest?from=USD', {
      headers: { 'Accept': 'application/json' }
    });
    const data = await res.json();
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}