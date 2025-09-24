"use client";

import { useState, useEffect } from "react";
import confetti from "canvas-confetti";
import { createClient } from "../supabase/client";
import Toast from "./Toast";
import FileThumbnail from "./FileThumbnail";
import Image from "next/image";

const supabase = createClient();

export default function DashboardClient({
  userId,
  initialFiles,
}: {
  userId: string;
  initialFiles: any[];
}) {
  const [files, setFiles] = useState(initialFiles);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [file, setFile] = useState<File | null>(null);
  const [targetProgress, setTargetProgress] = useState(0);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  const MAX_FILES = 3;

  // Smooth progress animation
  useEffect(() => {
    if (progress < targetProgress) {
      const timer = setTimeout(
        () => setProgress((prev) => Math.min(prev + 2, targetProgress)),
        30
      );
      return () => clearTimeout(timer);
    }
  }, [progress, targetProgress]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) setFile(selectedFile);
  };

  const playSuccessSound = () => {
    const audio = new Audio("/balloon-burst-383750.mp3"); // path to your sound
    audio.volume = 0.5; // adjust volume if needed
    audio.play();
  };

  const triggerConfetti = () => {
    const end = Date.now() + 2 * 1000;
    const colors = ["#a786ff", "#fd8bbc", "#eca184", "#f8deb1"];

    const frame = () => {
      if (Date.now() > end) return;
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        startVelocity: 60,
        origin: { x: 0, y: 0.5 },
        colors,
      });
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        startVelocity: 60,
        origin: { x: 1, y: 0.5 },
        colors,
      });
      requestAnimationFrame(frame);
    };
    frame();
  };

  const handleUpload = async () => {
    if (!file) return;
    if (files.length >= MAX_FILES) {
      setToast({
        message: `🚫 You can only upload ${MAX_FILES} files.`,
        type: "error",
      });

      return;
    }

    setUploading(true);
    setProgress(0);
    setTargetProgress(25);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("userId", userId);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Upload failed");
      }

      setTargetProgress(70);

      const { file: uploadedFile } = await res.json();
      // Wait for progress to reach 100 before showing file
      setTargetProgress(100);

      // Delay rendering new file until progress visually reaches 100%
      setTimeout(() => {
        setFiles([uploadedFile, ...files]);
        setFile(null);
        triggerConfetti(); // 🎉 party popper effect
        playSuccessSound(); // 🔊 sound effect
      }, 600);
    } catch (err: any) {
      setToast({ message: "❌ Upload failed: " + err.message, type: "error" });
      setTargetProgress(0);
    } finally {
      setUploading(false);
      setTimeout(() => {
        setTargetProgress(0);
        setProgress(0);
      }, 2000);
    }
  };

  const handleDelete = async (fileId: string, filePath: string) => {
    try {
      await supabase.storage.from("user-files").remove([filePath]);
      await supabase.from("files").delete().eq("id", fileId);
      setFiles(files.filter((f) => f.id !== fileId));

      setToast({ message: "🗑️ File deleted successfully!", type: "success" });
    } catch (err: any) {
      setToast({ message: "❌ Delete failed: " + err.message, type: "error" });
    }
  };

  const isImage = (fileName: string) =>
    /\.(jpg|jpeg|png|gif|webp)$/i.test(fileName);

  const showToast = (
    message: string,
    type: "success" | "error" = "success"
  ) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000); // auto-hide after 3s
  };
  return (
    <div className="space-y-8">
      {/* Upload Zone */}
      <div className="p-6 bg-gradient-to-br from-blue-50 to-white rounded-2xl shadow border border-gray-100">
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const droppedFile = e.dataTransfer.files?.[0];
            if (droppedFile) setFile(droppedFile);
          }}
          className={`relative flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-8 cursor-pointer transition
            ${
              file
                ? "border-blue-500 bg-blue-50"
                : "border-gray-300 hover:border-blue-400 hover:bg-gray-50"
            }`}
          onClick={() => document.getElementById("fileInput")?.click()}
        >
          {file ? (
            isImage(file.name) ? (
              <Image
                src={URL.createObjectURL(file)}
                alt="preview"
                width={112} // equivalent to w-28
                height={112} // equivalent to h-28
                className="object-cover rounded-lg shadow"
                unoptimized // ✅ disable Next.js optimization since this is a blob URL
              />
            ) : (
              <div className="w-28 h-28 flex items-center justify-center rounded-lg bg-gray-200 text-gray-600 text-sm">
                {file.name}
              </div>
            )
          ) : (
            <div className="flex flex-col items-center text-gray-500">
              <span className="text-3xl">📤</span>
              <p className="text-sm mt-2">Drag & drop or click to upload</p>
            </div>
          )}
          <input
            id="fileInput"
            type="file"
            onChange={handleFileChange}
            disabled={files.length >= MAX_FILES}
            className="hidden"
          />
        </div>

        {/* Upload Button with progress fill */}
        {file && (
          <button
            onClick={handleUpload}
            disabled={uploading}
            className="relative mt-4 w-full px-6 py-3 rounded-xl font-semibold bg-gradient-to-r from-blue-400 via-blue-500 to-blue-600 shadow-lg overflow-hidden text-white cursor-pointer hover:from-blue-500 hover:to-blue-700 disabled:cursor-not-allowed"
          >
            {/* Animated Progress Fill */}
            <div
              className="absolute top-0 left-0 h-full rounded-xl bg-gradient-to-r from-blue-500 via-blue-600 to-blue-700 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />

            {/* Glow at the leading edge */}
            {uploading && (
              <div
                className="absolute top-0 left-0 h-full w-8 rounded-full blur-xl bg-white/50"
                style={{ transform: `translateX(${progress - 8}%)` }}
              />
            )}

            {/* Button Text */}
            <span className="relative z-10">
              {uploading ? `${progress}% Uploading...` : "Upload File"}
            </span>
          </button>
        )}

        {files.length >= MAX_FILES && (
          <p className="text-sm text-red-600 mt-2 text-center">
            🚫 You’ve reached the limit of {MAX_FILES} files.
          </p>
        )}
      </div>

      {/* Files Grid */}
      <div>
        {files.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
            {files.map((file) => {
              return (
                <FileThumbnail
                  key={file.id}
                  file={file}
                  onDelete={() => handleDelete(file.id, file.file_path)}
                  showToast={showToast} // ✅ pass down here
                />
              );
            })}
          </div>
        ) : (
          <div className="text-center p-12 bg-gradient-to-br from-gray-50 to-white rounded-2xl border shadow-sm">
            <p className="text-gray-500">No files uploaded yet 😴</p>
          </div>
        )}
      </div>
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
