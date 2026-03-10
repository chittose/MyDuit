import { NextResponse } from 'next/server'
import { getUsdToIdr } from '@/lib/prices'

export const revalidate = 1800 // 30 minutes

export async function GET() {
  const rate = await getUsdToIdr()
  return NextResponse.json({ rate })
}
