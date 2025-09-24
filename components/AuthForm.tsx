"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../supabase/client";
import Toast from "./Toast";

interface AuthFormProps {
  type: "login" | "signup";
}

const supabase = createClient();

export default function AuthForm({ type }: AuthFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (type === "signup") {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
        });
        if (signUpError) throw signUpError;

        if (data.user) {
          const { error: dbError } = await supabase.from("users").insert({
            id: data.user.id,
            email: data.user.email,
            project_name: "Simple File Storage",
          });
          if (dbError) throw dbError;
        }

        // ✅ Redirect to login with query param
        router.replace(
          `/auth/login?message=${encodeURIComponent(
            `📧 Check your email (${email}) to confirm your account!`
          )}`
        );
        return;
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) throw signInError;

        router.replace("/");
      }
    } catch (err: any) {
      setToast({ message: err.message, type: "error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-white px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white rounded-3xl shadow-lg p-8 space-y-6"
      >
        <h2 className="text-2xl font-bold text-center text-gray-800">
          {type === "signup" ? "Create Account" : "Welcome Back"}
        </h2>

        <div className="flex flex-col space-y-4">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold rounded-2xl shadow-md hover:from-blue-600 hover:to-blue-700 transition disabled:opacity-50"
        >
          {loading ? "Please wait..." : type === "signup" ? "Sign Up" : "Login"}
        </button>

        <p className="text-sm text-center text-gray-500">
          {type === "signup" ? (
            <>
              Already have an account?{" "}
              <a href="/auth/login" className="text-blue-600 hover:underline">
                Login
              </a>
            </>
          ) : (
            <>
              Don’t have an account?{" "}
              <a href="/auth/signup" className="text-blue-600 hover:underline">
                Sign Up
              </a>
            </>
          )}
        </p>
      </form>
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
