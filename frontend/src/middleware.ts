import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;
    const authPages = ["/auth/signin", "/auth/signup", "/auth/forgot-password"];

    if (token && authPages.includes(path)) {
      return NextResponse.redirect(new URL("/", req.url));
    }

    const response = NextResponse.next();
    response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
    response.headers.set("Pragma", "no-cache");
    response.headers.set("Expires", "0");
    
    return response;
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const path = req.nextUrl.pathname;
        const authPages = ["/auth/signin", "/auth/signup", "/auth/forgot-password"];

        if (authPages.includes(path)) return true;

        if (path.startsWith("/admin")) {
          return token?.role === "admin" || token?.role === "primary_admin";
        }
        
      
        return !!token;
      },
    },
  }
);

export const config = {
  matcher: [
    "/admin/:path*", 
    "/profile/:path*",
    "/recommendations/:path*",
    "/auth/:path*", 
  ],
};