import { AdminShell } from "@/components/layout/admin-shell";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  /** * 🛠️ CONTRIBUTOR BYPASS:
   * We are creating a "Fake Session" object that looks exactly like 
   * what the AdminShell expects, but it's always authenticated.
   */
  const mockSession = {
    isAuthenticated: true,
    user: {
      email: "contributor@example.com",
      role: "admin"
    }
  };

  // We bypass the redirect completely.
  return <AdminShell session={mockSession as any}>{children}</AdminShell>;
}