// src/app/dashboard/page.tsx

import { redirect } from "next/navigation";
import { createClient } from "../../../supabase/server";

import DashboardClient from "../../../components/DashboardClient";
import { getUserServer } from "../../../utils/auth/getUserServer";

export default async function DashboardPage() {
  const { user } = await getUserServer();
  console.log(user);
  if (!user) redirect("/auth/login");

  const supabase = await createClient();

  const { data: files } = await supabase
    .from("files")
    .select("id, file_name, file_path, uploaded_at")
    .eq("user_id", user.id)
    .order("uploaded_at", { ascending: false });

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12 px-4 ">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Title */}
        <div className="text-center">
          <h1 className="text-3xl font-extrabold text-gray-800 tracking-tight">
            Your File Manager 📂
          </h1>
          <p className="text-gray-500 mt-2">
            Upload, view, and manage your files seamlessly
          </p>
        </div>

        {/* File Manager */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <DashboardClient userId={user.id} initialFiles={files || []} />
        </div>
      </div>
    </main>
  );
}
