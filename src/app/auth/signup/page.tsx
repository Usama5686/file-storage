// app/auth/signup/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../../../supabase/client";
import AuthForm from "../../../../components/AuthForm";

const supabase = createClient();

export default function SignupPage() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const checkSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session) {
        // User is already logged in → redirect to dashboard
        router.replace("/dashboard");
      } else {
        setChecking(false); // show login form
      }
    };

    checkSession();

    // Optional: listen to auth state changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) router.replace("/dashboard");
    });

    return () => subscription.unsubscribe();
  }, [router]);

  if (checking) return null; // or a loader/spinner

  return <AuthForm type="signup" />;
}
