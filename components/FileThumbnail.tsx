// components/FileThumbnail.tsx

"use client";

import { useEffect, useState } from "react";
import { createClient } from "../supabase/client";
import {
  ArrowDownTrayIcon,
  EyeIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import Image from "next/image";
import { useDispatch } from "react-redux";
import { showToast } from "../src/store/toastSlice";

const supabase = createClient();

export default function FileThumbnail({
  file,
  onDelete,
}: {
  file: any;
  onDelete: () => void;
}) {
  const dispatch = useDispatch();
  const [url, setUrl] = useState<string | null>(null);
  const [imgBroken, setImgBroken] = useState(false);

  useEffect(() => {
    const getUrl = async () => {
      try {
        const { data } = await supabase.storage
          .from("user-files")
          .createSignedUrl(file.file_path, 60 * 60); // 1 hour signed URL
        setUrl(data?.signedUrl || null);
      } catch {
        setUrl(null);
        setImgBroken(true);
      }
    };
    getUrl();
  }, [file.file_path]);

  const isImage = (name: string) =>
    [".jpg", ".jpeg", ".png", ".gif", ".webp"].some((ext) =>
      name.toLowerCase().endsWith(ext)
    );

  const handleDownload = async () => {
    if (!url) {
      dispatch(
        showToast({ message: "❌ File URL not available", type: "error" })
      );
      return;
    }
    try {
      const res = await fetch(url);
      const blob = await res.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = downloadUrl;
      a.download = file.file_name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(downloadUrl);

      dispatch(showToast({ message: "✅ File downloaded", type: "success" }));
    } catch (err) {
      console.error("Download failed:", err);
      dispatch(showToast({ message: "❌ Download failed", type: "error" }));
    }
  };

  const handleDelete = async () => {
    try {
      await onDelete();
      dispatch(
        showToast({ message: "🗑️ File deleted successfully!", type: "success" })
      );
    } catch (err: any) {
      dispatch(
        showToast({
          message: "❌ Delete failed: " + err.message,
          type: "error",
        })
      );
    }
  };

  return (
    <div
      key={file.id}
      className="relative group rounded-xl bg-white shadow-md hover:shadow-lg hover:-translate-y-1 transition-all duration-300 overflow-hidden border border-gray-100"
    >
      {/* Action Buttons */}
      <div className="absolute top-2 right-2 z-10 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition">
        {/* Download */}
        <button
          onClick={handleDownload}
          className="flex items-center justify-center w-8 h-8 rounded-full bg-white/80 backdrop-blur-md border border-gray-200 text-blue-600 shadow-sm hover:bg-blue-50 hover:text-blue-700 transition cursor-pointer"
          title="Download"
        >
          <ArrowDownTrayIcon className="w-4 h-4" />
        </button>

        {/* Preview */}
        {url && !imgBroken && (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center w-8 h-8 rounded-full bg-white/80 backdrop-blur-md border border-gray-200 text-green-600 shadow-sm hover:bg-green-50 hover:text-green-700 transition cursor-pointer"
            title="Preview"
          >
            <EyeIcon className="w-4 h-4" />
          </a>
        )}

        {/* Delete */}
        <button
          onClick={handleDelete}
          className="flex items-center justify-center w-8 h-8 rounded-full bg-white/80 backdrop-blur-md border border-gray-200 text-red-600 shadow-sm hover:bg-red-50 hover:text-red-700 transition cursor-pointer"
          title="Delete"
        >
          <TrashIcon className="w-4 h-4" />
        </button>
      </div>

      {/* Thumbnail */}
      {isImage(file.file_name) && url && !imgBroken ? (
        <Image
          src={url}
          alt={file.file_name}
          width={300}
          height={144}
          className="w-full h-36 object-cover"
          onError={() => setImgBroken(true)}
          unoptimized
        />
      ) : (
        <div className="flex items-center justify-center w-full h-36 bg-gray-200 text-gray-600 text-sm p-3">
          {imgBroken
            ? "⚠️ Image not available"
            : `📄 ${file.file_name.split(".").pop()?.toUpperCase()}`}
        </div>
      )}

      {/* File name */}
      <div
        className="p-2 text-sm font-medium text-center truncate bg-gray-50"
        title={file.file_name}
      >
        {file.file_name}
      </div>
    </div>
  );
}
