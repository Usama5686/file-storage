"use client";

import { useEffect } from "react";

export default function Toast({
  message,

  onClose,
}: {
  message: string;
  type?: "success" | "error";
  onClose: () => void;
}) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3500); // auto-close after 3.5s
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div
      className={`fixed bottom-6 right-6 flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl text-white text-sm font-medium bg-gradient-to-r from-gray-800 to-black backdrop-blur-sm animate-slide-in z-50`}
    >
      {/* <span className="text-lg">{icon}</span> */}
      <span className="flex-1">{message}</span>
      <button
        onClick={onClose}
        className="cursor-pointer ml-2 text-white/60 hover:text-white transition rounded-full p-1"
        aria-label="Close toast"
      >
        close
      </button>
    </div>
  );
}
