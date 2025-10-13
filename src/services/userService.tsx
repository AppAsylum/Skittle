import { supabase } from "../lib/supabase";

export const getUserData = async ({ userId }: { userId: string }) => {
  try {
    const { data, error } = await supabase
      .from("users")
      .select()
      .eq("id", userId)
      .single();

    if (error) {
      return {
        success: false,
        msg: error instanceof Error ? error.message : "Unknown error",
      };
    }

    return { success: true, data };
  } catch (error) {
    console.log("got error:", error);
    return {
      success: false,
      msg: error instanceof Error ? error.message : "Unknown error",
    };
  }
};

export const updateUser = async (
  { userId }: { userId: string },
  data: any
) => {
  try {
    if (!userId) {
      return { success: false, msg: "User ID is required" };
    }

    console.log("Attempting to update user with ID:", userId);
    console.log("Update data:", data);

    // Only update profile fields, not email (email comes from auth)
    const { data: updated, error } = await supabase
      .from("users")
      .update({
        name: data.name,
        phoneNumber: data.phoneNumber,
        address: data.address,
        bio: data.bio,
        image: data.image,
        // Remove email from here - it's managed by Supabase Auth
      })
      .eq("id", userId)
      .select()
      .single();

    if (error) {
      console.log("Supabase update error:", error);
      return { success: false, msg: error.message };
    }

    return { success: true, data: updated };
  } catch (err: any) {
    console.log("Caught update error:", err);
    return { success: false, msg: err?.message || "Unexpected error" };
  }
};