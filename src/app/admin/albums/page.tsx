import { redirect } from "next/navigation";

export default function LegacyAdminAlbumsRedirect() {
  redirect("/admin");
}
