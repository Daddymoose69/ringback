import { NextRequest, NextResponse } from 'next/server'

export function middleware(req: NextRequest): NextResponse | undefined {
  const auth = req.headers.get('authorization') ?? ''
  const [scheme, encoded] = auth.split(' ')

  if (scheme !== 'Basic' || !encoded) {
    return new NextResponse('Unauthorized', {
      status: 401,
      headers: { 'WWW-Authenticate': 'Basic realm="Ringback Admin"' },
    })
  }

  let pass: string
  try {
    const decoded = atob(encoded)
    const colonIndex = decoded.indexOf(':')
    pass = colonIndex >= 0 ? decoded.slice(colonIndex + 1) : ''
  } catch {
    return new NextResponse('Unauthorized', {
      status: 401,
      headers: { 'WWW-Authenticate': 'Basic realm="Ringback Admin"' },
    })
  }

  if (!process.env.ADMIN_PASSWORD || pass !== process.env.ADMIN_PASSWORD) {
    return new NextResponse('Unauthorized', {
      status: 401,
      headers: { 'WWW-Authenticate': 'Basic realm="Ringback Admin"' },
    })
  }

  return undefined
}

export const config = {
  matcher: ['/admin', '/admin/:path*', '/api/admin/:path*'],
}
