"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { writeLinkedInPost } from "@/lib/writer/write-post";
import { makePostImage } from "@/lib/writer/make-image";

// Writes a post and its 5 hooks for one story, and saves both.
export async function writePost(
  storyId: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, message: "Please sign in again." };

  const { data: story } = await supabase
    .from("stories")
    .select("title, summary, source_name, source_link")
    .eq("id", storyId)
    .single();
  if (!story) return { ok: false, message: "We couldn't find that story." };

  try {
    const written = await writeLinkedInPost(story);

    const { data: post, error: postError } = await supabase
      .from("posts")
      .insert({
        user_id: user.id,
        story_id: storyId,
        story_title: story.title,
        story_link: story.source_link,
        body: written.body,
      })
      .select("id")
      .single();
    if (postError) throw postError;

    const { error: hooksError } = await supabase.from("hooks").insert(
      written.hooks.map((text, index) => ({
        post_id: post.id,
        text,
        position: index + 1,
        is_chosen: index === 0,
      })),
    );
    if (hooksError) throw hooksError;

    revalidatePath(`/post/${storyId}`);
    return { ok: true };
  } catch (error) {
    console.error("Writing the post failed:", error);
    return {
      ok: false,
      message: "We couldn't write your post. Try again.",
    };
  }
}

// Marks one hook as the first line of the post. Only one hook can be chosen.
export async function chooseHook(
  storyId: string,
  postId: string,
  hookId: string,
): Promise<{ ok: boolean }> {
  const supabase = await createClient();

  const cleared = await supabase
    .from("hooks")
    .update({ is_chosen: false })
    .eq("post_id", postId);
  if (cleared.error) return { ok: false };

  const chosen = await supabase
    .from("hooks")
    .update({ is_chosen: true })
    .eq("id", hookId);
  if (chosen.error) return { ok: false };

  revalidatePath(`/post/${storyId}`);
  return { ok: true };
}

// Makes a picture for a post and saves it in the private picture folder.
// The picture is optional. If it fails, the post stays as it is.
export async function makeImage(
  storyId: string,
  postId: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, message: "Please sign in again." };

  const { data: post } = await supabase
    .from("posts")
    .select("id, story_title, body")
    .eq("id", postId)
    .single();
  if (!post) return { ok: false, message: "We couldn't make the image. Try again." };

  try {
    const picture = await makePostImage(post.story_title, post.body);
    const path = `${user.id}/${postId}.png`;

    const uploaded = await supabase.storage
      .from("post-images")
      .upload(path, picture, { contentType: "image/png", upsert: true });
    if (uploaded.error) throw uploaded.error;

    const saved = await supabase
      .from("posts")
      .update({ image_link: path })
      .eq("id", postId);
    if (saved.error) throw saved.error;

    revalidatePath(`/post/${storyId}`);
    return { ok: true };
  } catch (error) {
    console.error("Making the image failed:", error);
    return { ok: false, message: "We couldn't make the image. Try again." };
  }
}
