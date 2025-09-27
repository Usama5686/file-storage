// components/ToastMessage.tsx
"use client";

import Toast from "./Toast";

export default function ToastMessage({ message }: { message: string }) {
  return <Toast message={message} type="success" onClose={() => {}} />;
}
