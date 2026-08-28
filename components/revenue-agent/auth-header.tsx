"use client";

import { useState } from "react";
import {
  LogIn,
  UserPlus,
  LogOut,
  Bookmark,
  Sparkles,
  LayoutDashboard,
} from "lucide-react";
import { useAuth } from "@/lib/auth/context";
import AuthModal from "./auth-modal";
import Link from "next/link";

export default function AuthHeader() {
  const { user, loading, logout } = useAuth();
  const [showModal, setShowModal] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 text-sm font-semibold text-slate-100">
            <Sparkles className="h-4 w-4 text-emerald-400" />
            Revenue Agent
          </Link>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {loading ? (
              <div className="h-8 w-20 animate-pulse rounded-full bg-slate-800" />
            ) : user ? (
              <div className="relative">
                <button
                  onClick={() => setShowMenu((s) => !s)}
                  className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-800/60 px-4 py-1.5 text-sm font-medium text-slate-200 transition hover:border-slate-500"
                >
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/20 text-xs font-bold text-emerald-300">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  {user.name}
                </button>

                {showMenu && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
                    <div className="absolute right-0 top-10 z-20 w-52 rounded-2xl border border-slate-700 bg-slate-900 p-2 shadow-xl">
                      <Link
                        href="/dashboard"
                        onClick={() => setShowMenu(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-slate-300 transition hover:bg-slate-800"
                      >
                        <LayoutDashboard className="h-4 w-4 text-emerald-400" />
                        My Dashboard
                      </Link>
                      <button
                        onClick={() => {
                          setShowMenu(false);
                          logout();
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-slate-300 transition hover:bg-slate-800"
                      >
                        <LogOut className="h-4 w-4 text-rose-400" />
                        Sign out
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <>
                <button
                  onClick={() => setShowModal(true)}
                  className="inline-flex items-center gap-2 rounded-full border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 transition hover:border-slate-500"
                >
                  <LogIn className="h-4 w-4" />
                  Sign in
                </button>
                <button
                  onClick={() => setShowModal(true)}
                  className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
                >
                  <UserPlus className="h-4 w-4" />
                  Sign up
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {showModal && <AuthModal onClose={() => setShowModal(false)} />}
    </>
  );
}