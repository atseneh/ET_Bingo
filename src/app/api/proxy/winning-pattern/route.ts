// app/api/proxy/winning-pattern/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const authCookie = req.cookies.get('.AspNetCore.Identity.Application')?.value;

  if (!authCookie) {
    return NextResponse.json({ error: 'Missing .AspNetCore.Identity.Application cookie' }, { status: 401 });
  }

  const targetURL = 'http://ethiopianbingo-001-site1.ntempurl.com/check/getwinningpattern';

  const backendRes = await fetch(targetURL, {
    method: 'GET',
    headers: {
      'Cookie': `.AspNetCore.Identity.Application=${authCookie}`,
    },
  });

  const data = await backendRes.json();

  return NextResponse.json(data, { status: backendRes.status });
}
