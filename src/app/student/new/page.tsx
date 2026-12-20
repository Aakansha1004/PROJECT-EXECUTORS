import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getSession } from "@/lib/auth";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { RequestFormClient } from "@/components/RequestFormClient";

export default async function NewRequestPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role === "ADMIN") redirect("/admin");

  const user = {
    id: session.userId,
    name: session.name,
    email: session.email,
    role: session.role,
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar user={user} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <div className="mb-6">
          <Link
            href="/student"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-brand-600"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Dashboard
          </Link>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Submit Your Request
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Fill out your project details below to open a direct chat with Admin and confirm your price.
          </p>
        </div>

        <RequestFormClient />
      </main>

      <Footer />
    </div>
  );
}
