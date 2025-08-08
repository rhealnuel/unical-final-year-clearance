import { redirect } from "next/navigation";

export default function Home() {
  // Redirect to /login immediately when visiting the home page
  redirect("/login");
}
