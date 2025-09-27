// src/app/page.tsx

import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "../../supabase/server";
import { getUserServer } from "../../utils/auth/getUserServer";

export default async function HomePage() {
  const { user } = await getUserServer();

  if (!user) {
    redirect("/auth/login"); // 🚀 send to login page
  }

  const supabase = await createClient();
  const { data: userProfile } = await supabase
    .from("users")
    .select("email, project_name, created_at")
    .eq("id", user.id)
    .single();

  return (
    <main className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-white p-6">
      <h1 className="text-4xl font-extrabold text-gray-900 text-center">
        Welcome to <span className="text-blue-600">3 Storage App 🚀</span>
      </h1>
      <p className="mt-2 text-gray-600 text-center">
        A simple file storage system powered by Supabase &{" "}
        <span className="text-purple-600 font-bold text-2xl">ME</span>.
      </p>
      <p className="mt-2 text-gray-600 text-center italic font-thin">
        Your can only store{" "}
        <span className="text-green-600 font-bold">Three</span>. files for free.
      </p>

      <div className="mt-8 w-full max-w-md p-6 bg-white rounded-2xl shadow-xl border border-gray-100 text-center space-y-4">
        <h2 className="text-lg font-semibold text-gray-800">Your Profile</h2>
        <div className="space-y-2 text-gray-700">
          <p>
            <span className="font-medium">Email:</span> {userProfile?.email}
          </p>
          <p>
            <span className="font-medium">Project:</span>{" "}
            {userProfile?.project_name}
          </p>
          <p>
            <span className="font-medium">Joined:</span>{" "}
            {new Date(userProfile?.created_at).toLocaleDateString()}
          </p>
        </div>

        {/* Go to dashboard button */}
        <Link
          href="/dashboard"
          className="inline-block mt-4 px-5 py-2 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700 transition"
        >
          Go and Upload →
        </Link>
      </div>
    </main>
  );
}
