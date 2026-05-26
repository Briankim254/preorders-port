"use client";

import { createAuthClient } from "better-auth/react";
import { adminClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  // Falls back to current origin in the browser so port mismatches never break login
  baseURL: process.env.NEXT_PUBLIC_APP_URL ??
    (typeof window !== "undefined" ? window.location.origin : "http://localhost:3000"),
  plugins: [adminClient()],
});

export const {
  signIn,
  signOut,
  useSession,
  getSession,
} = authClient;
