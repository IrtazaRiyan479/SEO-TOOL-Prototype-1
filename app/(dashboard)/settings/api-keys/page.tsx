import { redirect } from "next/navigation";

export default function SettingsApiKeysRedirect() {
  redirect("/cost/api-keys");
}