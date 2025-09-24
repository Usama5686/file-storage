// components/UploadFile.tsx

"use client";

import { useState } from "react";
import { createClient } from "../supabase/client";

const supabase = createClient();

export default function UploadFile({
  userId,
  onFileUploaded,
}: {
  userId: string;
  onFileUploaded: (file: any) => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) setFile(selectedFile);
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);

    try {
      const filePath = `${userId}/${Date.now()}-${file.name}`;

      const { error: uploadError } = await supabase.storage
        .from("user-files")
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data, error: dbError } = await supabase
        .from("files")
        .insert({
          user_id: userId,
          file_name: file.name,
          file_path: filePath,
        })
        .select()
        .single();

      if (dbError) throw dbError;

      // ✅ Update parent state
      onFileUploaded(data);

      setFile(null);
    } catch (err: any) {
      alert("Upload failed: " + err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="p-4 border rounded-lg bg-gray-50 space-y-4">
      <h2 className="text-lg font-semibold">Upload a New File</h2>
      <input type="file" onChange={handleFileChange} />
      {file && (
        <button
          onClick={handleUpload}
          disabled={uploading}
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50"
        >
          {uploading ? "Uploading..." : "Upload"}
        </button>
      )}
    </div>
  );
}
