"use client";

import { SessionProvider } from "next-auth/react";
import CartAuthSync from "@/components/cart/CartAuthSync";

interface AppSessionProviderProps {
  children: React.ReactNode;
}

export default function AppSessionProvider({
  children,
}: AppSessionProviderProps) {
  return (
    <SessionProvider>
      <CartAuthSync />
      {children}
    </SessionProvider>
  );
}
