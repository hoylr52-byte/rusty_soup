"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";

export default function Navbar() {
  const { data: session } = useSession();

  return (
    <nav className="border-b border-neutral-800 bg-neutral-900/80 backdrop-blur sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold tracking-tight hover:text-white transition">
          Media Library
        </Link>

        <div className="flex items-center gap-6">
          <Link href="/" className="text-sm text-neutral-300 hover:text-white transition">
            Browse
          </Link>

          {session?.user?.role === "ADMIN" && (
            <Link href="/admin" className="text-sm text-emerald-400 hover:text-emerald-300 transition font-medium">
              Admin
            </Link>
          )}

          {session ? (
            <div className="flex items-center gap-4">
              <span className="text-sm text-neutral-400">
                {session.user?.name || session.user?.email}
                {session.user?.role === "ADMIN" && (
                  <span className="ml-2 text-xs bg-emerald-900/50 text-emerald-300 px-2 py-0.5 rounded">
                    Admin
                  </span>
                )}
              </span>
              <button
                onClick={() => signOut()}
                className="text-sm text-neutral-400 hover:text-white transition"
              >
                Sign out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link href="/login" className="text-sm text-neutral-300 hover:text-white transition">
                Login
              </Link>
              <Link
                href="/register"
                className="text-sm bg-white text-black px-3 py-1.5 rounded-md font-medium hover:bg-neutral-200 transition"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
