import { useEffect, useState } from "react";
import { useActor } from "./hooks/useActor";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import Dashboard from "./pages/Dashboard";
import LoginPage from "./pages/LoginPage";
import ProjectDetail from "./pages/ProjectDetail";

export type Page = { name: "dashboard" } | { name: "project"; id: bigint };

export default function App() {
  const { identity, login } = useInternetIdentity();
  const { actor } = useActor();
  const [page, setPage] = useState<Page>({ name: "dashboard" });

  if (!identity) {
    return <LoginPage onLogin={login} />;
  }

  return (
    <div className="min-h-screen bg-background">
      {page.name === "dashboard" && (
        <Dashboard
          actor={actor!}
          onOpenProject={(id) => setPage({ name: "project", id })}
        />
      )}
      {page.name === "project" && (
        <ProjectDetail
          actor={actor!}
          projectId={page.id}
          onBack={() => setPage({ name: "dashboard" })}
        />
      )}
    </div>
  );
}
