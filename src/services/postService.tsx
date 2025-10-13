import { supabase } from "../lib/supabase";
import { uploadFile } from "./imageService";

export const createOrUpdatePost = async (post: any) => {
  try {
    let fileUrl = post.file;

    // ✅ If file is a local object, upload first
    if (fileUrl && typeof fileUrl === "object") {
      const isImage = post.file.type?.startsWith("image/");
      const folderName = isImage ? "postImages" : "postVideos";

      const fileResult = await uploadFile(
        folderName,
        post.file.uri,
        post.file.type // pass actual MIME type
      );

      if (fileResult.success) {
        fileUrl = fileResult.data; // set uploaded file path
      } else {
        return fileResult;
      }
    }

    // ✅ Pick only allowed columns for posts table
    const newPost = {
      id: post.id ?? undefined, // include only if updating
      body: post.body ?? "",
      file: fileUrl ?? null,
      userId: post.userId, // must not be null
    };

    const { data, error } = await supabase
      .from("posts")
      .upsert(newPost)
      .select()
      .single();

    if (error) {
      console.log("createOrUpdatePost error:", error.message);
      return { success: false, msg: error.message };
    }

    return { success: true, data };
  } catch (err: any) {
    console.log("Unexpected error creating/updating post:", err.message);
    return { success: false, msg: err.message };
  }
};



export const fetchPosts = async (limit=10) => {
    try {
      const {data, error} = await supabase
      .from('posts')
      .select(`
        *,
       user: users (id, name, image)
        `)
      .order('created_at', {ascending: false})
      .limit(limit);


      if(error) {
        console.log("fetchPosts error: ", error);
        return { success: false, msg: 'Could not fetch posts' };
      }

      return {success: true, data: data};


    } catch (error) {
      console.log("fetchPosts error: ", error);
      return { success: false, msg: 'Could not fetch posts' };
    }
}
