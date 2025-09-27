// components/ToastProvider.tsx

"use client";

import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../src/store/store";
import { clearToast } from "../src/store/toastSlice";
import Toast from "./Toast";

export default function ToastProvider() {
  const dispatch = useDispatch();
  const { message, type } = useSelector((state: RootState) => state.toast);

  // Map any toast types not accepted by Toast (e.g. "info") to undefined
  // so the prop matches Toast's expected union: "success" | "error" | undefined
  const toastType = type === "success" || type === "error" ? type : undefined;

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => dispatch(clearToast()), 4000);
      return () => clearTimeout(timer);
    }
  }, [message, dispatch]);

  if (!message) return null;

  return (
    <Toast
      message={message}
      type={toastType}
      onClose={() => dispatch(clearToast())}
    />
  );
}
