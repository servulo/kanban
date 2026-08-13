import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { api } from "../api";
import type { BoardSummary, Notifications } from "../types";
import { useTheme } from "../theme";
import { NotificationsPanel } from "./NotificationsPanel";

export function AppLayout() {
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [boards, setBoards] = useState<BoardSummary[]>([]);
  const [notifications, setNotifications] = useState<Notifications | null>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    try {
      const [boardList, noticeList] = await Promise.all([
        api.listBoards(),
        api.getNotifications(),
      ]);
      setBoards(boardList);
      setNotifications(noticeList);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao carregar dados.");
    }
  }

  useEffect(() => {
    void load();
    const timer = window.setInterval(() => {
      void api.getNotifications().then(setNotifications).catch(() => undefined);
    }, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!notifications || notifications.count === 0) return;
    if (Notification.permission === "default") {
      void Notification.requestPermission();
    }
    if (Notification.permission === "granted") {
      const key = `kanban-notified-${new Date().toDateString()}`;
      if (sessionStorage.getItem(key)) return;
      new Notification("Kanban", {
        body: `Você tem ${notifications.count} tarefa(s) atrasada(s) ou com vencimento hoje.`,
      });
      sessionStorage.setItem(key, "1");
    }
  }, [notifications]);

  async function createBoard() {
    const name = prompt("Nome do novo quadro:");
    if (!name?.trim()) return;
    try {
      const board = await api.createBoard(name.trim());
      await load();
      navigate(`/quadros/${board.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao criar quadro.");
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link to="/" className="brand">
          <strong>Kanban</strong>
          <span>Organize estudos, vida e projetos</span>
        </Link>
        <div className="topbar-actions">
          <button className="btn" onClick={() => setShowNotifications(true)}>
            Notificações
            {notifications && notifications.count > 0 ? (
              <span className="badge">{notifications.count}</span>
            ) : null}
          </button>
          <button className="btn" onClick={toggleTheme}>
            Tema {theme === "light" ? "escuro" : "claro"}
          </button>
          <button className="btn btn-primary" onClick={createBoard}>
            Novo quadro
          </button>
        </div>
      </header>

      <div className="layout">
        <aside className="sidebar">
          <h2>Quadros</h2>
          <div className="board-list">
            {boards.map((board) => (
              <NavLink
                key={board.id}
                to={`/quadros/${board.id}`}
                className={({ isActive }) =>
                  `board-link${isActive ? " active" : ""}`
                }
              >
                <span>{board.name}</span>
              </NavLink>
            ))}
            {boards.length === 0 ? (
              <p className="empty">Nenhum quadro ainda.</p>
            ) : null}
          </div>
        </aside>
        <main className="main">
          {error ? <div className="error-banner">{error}</div> : null}
          <Outlet context={{ boards, reloadBoards: load }} />
        </main>
      </div>

      <NotificationsPanel
        open={showNotifications}
        data={notifications}
        onClose={() => setShowNotifications(false)}
      />
    </div>
  );
}
