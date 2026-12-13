import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth/session";

export default async function HomePage() {
  const { user } = await getCurrentSession();

  if (!user) {
    redirect("/login");
  }

  if (user.papel === "admin") {
    redirect("/admin");
  }

  redirect("/ofertas");
}
