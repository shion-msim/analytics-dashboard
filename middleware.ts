import { withAuth } from "next-auth/middleware";

export default withAuth({
  pages: {
    signIn: "/login",
  },
});

export const config = {
  matcher: [
    // Protect the dashboard and its sub-routes
    "/dashboard/:path*",
    // Also protect the root route if it's considered part of the dashboard
    "/"
  ],
};
