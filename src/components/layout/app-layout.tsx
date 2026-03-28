import { Link, Outlet, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/stores/auth-store";

const navLinkClass =
  "text-sm font-medium text-muted-foreground hover:text-foreground transition-colors";

export function AppLayout() {
  const navigate = useNavigate();
  const { user, clearSession } = useAuthStore();

  function handleLogout() {
    clearSession();
    navigate("/login", { replace: true });
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="border-b bg-card">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-4">
          <span className="text-lg font-semibold text-primary">Banco Simples</span>
          <nav className="flex items-center gap-6">
            <Link to="/" className={navLinkClass}>
              Início
            </Link>
            <Link to="/transfer" className={navLinkClass}>
              Transferir
            </Link>
            <span className="hidden text-sm text-muted-foreground sm:inline">
              {user?.email}
            </span>
            <Button type="button" variant="outline" size="sm" onClick={handleLogout}>
              Sair
            </Button>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
