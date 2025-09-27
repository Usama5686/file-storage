// components/Headers.tsx

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../supabase/client";

const supabase = createClient();

export default function Header() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // ✅ Load session immediately
    const getUser = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      setUser(session?.user ?? null);
    };
    getUser();

    // ✅ Keep state in sync with Supabase auth
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    setLoading(true);
    await supabase.auth.signOut();
    setLoading(false);
    router.push("/auth/login");
  };

  if (!user) return null;

  return (
    <header className="fixed top-4 right-4 z-50">
      <button
        onClick={handleLogout}
        disabled={loading}
        className="flex items-center justify-center w-10 h-10 bg-red-600 text-white rounded-full shadow hover:bg-red-700 transition disabled:opacity-50"
        title="Logout"
      >
        {loading ? (
          <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
        ) : (
          <span className="text-xl cursor-pointer">🔒</span>
        )}
      </button>
    </header>
  );
}
