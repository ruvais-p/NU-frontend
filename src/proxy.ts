import {NextResponse, type NextRequest} from 'next/server';

export function proxy(request: NextRequest) {
  const target = new URL(process.env.API_ORIGIN || 'http://127.0.0.1:4000');
  target.pathname = request.nextUrl.pathname;
  target.search = request.nextUrl.search;
  return NextResponse.rewrite(target);
}

export const config = {matcher: '/api/v1/:path*'};
