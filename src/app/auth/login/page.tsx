// src/app/auth/login/page.tsx

import AuthForm from "../../../../components/AuthForm";

import { redirect } from "next/navigation";
import { createClient } from "../../../../supabase/server";

export default async function LoginPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // ✅ If logged in → redirect to home
  if (user) {
    redirect("/");
  }
  return <AuthForm type="login" />;
}
