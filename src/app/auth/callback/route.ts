// src/app/auth/callback/route.ts

import { NextResponse } from "next/server";
import { createClient } from "../../../../supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  let next = searchParams.get("next") ?? "/"; // 👈 redirect to /chat after login

  if (!next.startsWith("/")) {
    next = "/";
  }

  if (code) {
    const supabase = await createClient();
    const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(
      code
    );

    if (!exchangeError) {
      // 🧠 Get user info after session exchange
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user && user.email) {
        // 🕵️ Check if user exists in wp_users
        const { data: existingUser } = await supabase
          .from("users")
          .select("id")
          .eq("id", user.id)
          .maybeSingle();

        if (!existingUser) {
          const { error: insertError } = await supabase.from("users").insert([
            {
              id: user.id,
              email: user.email,
              project_name: "file storage app",
            },
          ]);

          if (insertError) {
            console.error("Error inserting user:", insertError.message);
          } else {
            console.log("✅ New user added on first login:", user.email);
          }
        }
      }

      // ✅ Handle redirect
      const forwardedHost = request.headers.get("x-forwarded-host");
      const isLocalEnv = process.env.NODE_ENV === "development";
      if (isLocalEnv) {
        return NextResponse.redirect(`${origin}${next}`);
      } else if (forwardedHost) {
        return NextResponse.redirect(`https://${forwardedHost}${next}`);
      } else {
        return NextResponse.redirect(`${origin}${next}`);
      }
    }
  }

  return NextResponse.redirect(`${origin}/auth/auth-code-error`);
}
