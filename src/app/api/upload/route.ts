import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";
import { createClient, SupabaseClient } from "@supabase/supabase-js";

// ⚠️ Use service role key (server-only)
const supabase: SupabaseClient = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const userId = formData.get("userId") as string | null;

    if (!file || !userId) {
      return NextResponse.json(
        { error: "Missing file or userId" },
        { status: 400 }
      );
    }

    // Read file into buffer
    const buffer = Buffer.from(await file.arrayBuffer());

    // Convert to WebP
    const webpBuffer = await sharp(buffer).webp({ quality: 80 }).toBuffer();

    // Create a new filename
    const fileName = file.name.replace(/\.[^/.]+$/, ".webp");
    const filePath = `${userId}/${Date.now()}-${fileName}`;

    // Upload to Supabase Storage
    const { error: uploadError } = await supabase.storage
      .from("user-files")
      .upload(filePath, webpBuffer, {
        contentType: "image/webp",
      });

    if (uploadError) {
      return NextResponse.json({ error: uploadError.message }, { status: 500 });
    }

    // Insert into DB
    const { data, error: dbError } = await supabase
      .from("files")
      .insert({
        user_id: userId,
        file_name: fileName,
        file_path: filePath,
      })
      .select()
      .single();

    if (dbError) {
      return NextResponse.json({ error: dbError.message }, { status: 500 });
    }

    return NextResponse.json({ file: data });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "An unknown error occurred";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// import { NextRequest, NextResponse } from "next/server";
// import sharp from "sharp";
// import { createClient } from "@supabase/supabase-js";

// // ⚠️ Use service role key (server-only)
// const supabase = createClient(
//   process.env.NEXT_PUBLIC_SUPABASE_URL!,
//   process.env.SUPABASE_SERVICE_ROLE_KEY! // keep in .env.local
// );

// export async function POST(req: NextRequest) {
//   try {
//     const formData = await req.formData();
//     const file = formData.get("file") as File;
//     const userId = formData.get("userId") as string;

//     if (!file || !userId) {
//       return NextResponse.json(
//         { error: "Missing file or userId" },
//         { status: 400 }
//       );
//     }

//     // Read file into buffer
//     const buffer = Buffer.from(await file.arrayBuffer());

//     // Convert to WebP
//     const webpBuffer = await sharp(buffer).webp({ quality: 80 }).toBuffer();

//     // Create a new filename
//     const fileName = file.name.replace(/\.[^/.]+$/, ".webp");
//     const filePath = `${userId}/${Date.now()}-${fileName}`;

//     // Upload to Supabase Storage
//     const { error: uploadError } = await supabase.storage
//       .from("user-files")
//       .upload(filePath, webpBuffer, {
//         contentType: "image/webp",
//       });

//     if (uploadError) {
//       return NextResponse.json({ error: uploadError.message }, { status: 500 });
//     }

//     // Insert into DB
//     const { data, error: dbError } = await supabase
//       .from("files")
//       .insert({
//         user_id: userId,
//         file_name: fileName,
//         file_path: filePath,
//       })
//       .select()
//       .single();

//     if (dbError) {
//       return NextResponse.json({ error: dbError.message }, { status: 500 });
//     }

//     return NextResponse.json({ file: data });
//   } catch (err: any) {
//     return NextResponse.json({ error: err.message }, { status: 500 });
//   }
// }
