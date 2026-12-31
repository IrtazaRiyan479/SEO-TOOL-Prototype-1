import { redirect } from "next/navigation";

export default function BillingUsageRedirect() {
  redirect("/cost/usage");
}
