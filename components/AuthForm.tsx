// components/AuthForm.tsx

"use client";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { signupAction, loginAction } from "../src/actions/authActions";
import { showToast } from "../src/store/toastSlice";
import { useRouter } from "next/navigation";

export default function AuthForm({ type }: { type: "login" | "signup" }) {
  const router = useRouter();
  const dispatch = useDispatch();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (type === "signup") {
        const res = await signupAction(email, password);
        if ("error" in res) throw new Error(res.error);

        dispatch(
          showToast({
            message: `📧 Check your email (${email}) to confirm your account!`,
            type: "success",
          })
        );
        router.push("/auth/login");
      } else {
        const res = await loginAction(email, password);
        if ("error" in res) throw new Error(res.error);

        dispatch(showToast({ message: "✅ Logged in", type: "success" }));

        router.push("/");
      }
    } catch (err) {
      dispatch(
        showToast({
          message: err instanceof Error ? err.message : "Something went wrong",
          type: "error",
        })
      );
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
    </div>
  );
}
