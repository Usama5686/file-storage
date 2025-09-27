// components/Toast.tsx

"use client";

export default function Toast({
  message,
  type = "success",
  onClose,
}: {
  message: string;
  type?: "success" | "error";
  onClose: () => void;
}) {
  return (
    <div
      className={`fixed bottom-6 right-6 flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl text-white text-sm font-medium backdrop-blur-sm animate-slide-in z-50
        ${type === "success" ? "bg-green-600" : "bg-red-600"}`}
    >
      <span className="flex-1">{message}</span>
      <button
        onClick={onClose}
        className="cursor-pointer ml-2 text-white/60 hover:text-white transition rounded-full p-1"
        aria-label="Close toast"
      >
        ×
      </button>
    </div>
  );
}
