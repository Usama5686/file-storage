"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import AuthForm from "../../../../components/AuthForm";
import Toast from "../../../../components/Toast";
import { useCheckSession } from "@/hooks/useCheckSession";

function LoginInner() {
  const checking = useCheckSession();
  const searchParams = useSearchParams();
  const message = searchParams.get("message");

  if (checking) return null;

  return (
    <div>
      <AuthForm type="login" />
      {message && <Toast message={message} type="success" onClose={() => {}} />}
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <LoginInner />
    </Suspense>
  );
}
