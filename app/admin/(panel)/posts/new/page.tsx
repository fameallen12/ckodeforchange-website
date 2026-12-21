import type { Metadata } from "next";
import PostEditor from "@/components/admin/PostEditor";

export const metadata: Metadata = { title: "New post" };

export default function NewPost() {
  return <PostEditor post={null} />;
}
