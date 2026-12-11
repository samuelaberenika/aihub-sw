import { redirect } from "next/navigation";

/**
 * The listing questions used to be a page of their own. They are part of the
 * profile now, so this route sends anyone who had it bookmarked, or who follows an
 * older link, to the section that holds them.
 */
export default function IntakeRedirect() {
  redirect("/dashboard/profile#listing");
}
