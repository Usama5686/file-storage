"use client";

import { useState } from "react";
import { createClient } from "../supabase/client";

export default function DeleteFileButton({
  filePath,
  userId,
  onDeleted,
}: {
  filePath: string;
  userId: string;
  onDeleted: (filePath: string) => void;
}) {
  const supabase = createClient();
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this file?")) return;
    setLoading(true);

    // 1. Remove from storage
    const { error: storageError } = await supabase.storage
      .from("user-files")
      .remove([filePath]);

    if (storageError) {
      alert("Error deleting from storage: " + storageError.message);
      setLoading(false);
      return;
    }

    // 2. Remove from files table
    const { error: dbError } = await supabase
      .from("files")
      .delete()
      .eq("user_id", userId)
      .eq("file_path", filePath);

    if (dbError) {
      alert("Error deleting from database: " + dbError.message);
      setLoading(false);
      return;
    }

    // Update UI
    onDeleted(filePath);
    setLoading(false);
  };

  return (
    <button
      onClick={handleDelete}
      disabled={loading}
      className="text-red-500 hover:underline text-sm disabled:opacity-50"
    >
      {loading ? "Deleting..." : "Delete"}
    </button>
  );
}
