// components/FileList.tsx

"use client";

import { useState } from "react";
import { createClient } from "../supabase/client";

const supabase = createClient();

export default function FileList({ initialFiles }: { initialFiles: any[] }) {
  const [files, setFiles] = useState(initialFiles);

  const handleDelete = async (fileId: string, filePath: string) => {
    // Delete from storage
    await supabase.storage.from("user-files").remove([filePath]);

    // Delete from table
    await supabase.from("files").delete().eq("id", fileId);

    // Update local state
    setFiles(files.filter((f) => f.id !== fileId));
  };

  return (
    <div>
      <h2 className="text-lg font-semibold mb-2">Your Uploaded Files</h2>
      {files.length > 0 ? (
        <ul className="space-y-2">
          {files.map((file) => (
            <li
              key={file.id}
              className="flex justify-between items-center p-3 border rounded-lg bg-gray-50"
            >
              <span>{file.file_name}</span>
              <div className="space-x-3">
                <a
                  href={`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/user-files/${file.file_path}`}
                  target="_blank"
                  className="text-blue-600 hover:underline text-sm"
                >
                  View
                </a>
                <button
                  onClick={() => handleDelete(file.id, file.file_path)}
                  className="text-red-600 hover:underline text-sm"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-gray-500">No files uploaded yet.</p>
      )}
    </div>
  );
}
