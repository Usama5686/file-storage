"use client";

import { Suspense } from "react";
import AuthForm from "../../../../components/AuthForm";
import { useCheckSession } from "@/hooks/useCheckSession";

function SignupInner() {
  const checking = useCheckSession();
  if (checking) return null;
  return <AuthForm type="signup" />;
}

export default function SignupPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <SignupInner />
    </Suspense>
  );
}
