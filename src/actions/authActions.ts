// src/actions/authActions.ts

"use client";

import { createClient } from "../../supabase/client";

const supabase = createClient();

export async function signupAction(email: string, password: string) {
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) return { error: error.message };

  return { success: true, user: data.user };
}

export async function loginAction(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) return { error: error.message };

  // Insert into users table on first login
  if (data.user) {
    const { data: existing } = await supabase
      .from("users")
      .select("id")
      .eq("id", data.user.id)
      .single();

    if (!existing) {
      const { error: dbError } = await supabase.from("users").insert({
        id: data.user.id,
        email: data.user.email,
        project_name: "simple file storage",
      });
      if (dbError) return { error: dbError.message };
    }
  }

  return { success: true, user: data.user };
}
