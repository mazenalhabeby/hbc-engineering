// proxy.ts (renamed from middleware.ts in Next.js 16)
import createMiddleware from 'next-intl/middleware';
import {routing} from '@/i18n/routing';

export default createMiddleware(routing);
export const config = {
  matcher: ['/((?!_next|.*\\..*|api).*)']
};
