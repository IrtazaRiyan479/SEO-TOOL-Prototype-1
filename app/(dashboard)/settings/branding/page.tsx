import { redirect } from "next/navigation";

export default function BrandingSettingsRedirect() {
  redirect("/settings/general");
}
