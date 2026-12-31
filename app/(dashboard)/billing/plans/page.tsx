import { redirect } from "next/navigation";

export default function BillingPlansRedirect() {
  redirect("/cost/caps");
}
