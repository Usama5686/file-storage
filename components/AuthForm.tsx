// components/AuthForm.tsx

"use client";

import Image from "next/image";
import { createClient } from "../supabase/client";

export default function AuthForm({ type }: { type: "login" | "signup" }) {
  const supabase = createClient();

  const loginWithGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) console.error("Login error:", error.message);
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-white px-4">
      <div
        // onSubmit={handleSubmit}
        className="w-full max-w-md bg-white rounded-3xl shadow-lg p-8 space-y-6"
      >
        <div className="flex items-center justify-center ">
          <Image
            src="/3.png"
            alt="3 storage logo"
            width={170}
            height={170}
            sizes="(max-width: 768px) 100vw, 33vw"
            className="max-w-xs h-auto"
            priority
          />
          <span className="sm:text-6xl text-4xl font-extrabold text-blue-900">
            Storage
            <br />
            App
          </span>
        </div>
        <p className="text-center -mt-8 text-gray-400 italic font-medium">
          Upload and Store your 3 desire Images
        </p>

        <button
          onClick={loginWithGoogle}
          className="w-full py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold rounded-2xl shadow-md hover:from-blue-600 hover:to-blue-700 transition disabled:opacity-50"
        >
          Sign-In With Google
        </button>
      </div>
    </div>
  );
}
