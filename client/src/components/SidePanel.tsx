import type { Activity } from "../types";
import { formatDateTime } from "../utils";

type Props = {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
};

export function SidePanel({ open, title, onClose, children }: Props) {
  if (!open) return null;
  return (
    <div className="panel" onClick={onClose}>
      <div className="panel-sheet" onClick={(event) => event.stopPropagation()}>
        <header>
          <h2>{title}</h2>
          <button className="btn btn-ghost" onClick={onClose}>
            Fechar
          </button>
        </header>
        {children}
      </div>
    </div>
  );
}

export function ActivityPanel({
  open,
  activities,
  onClose,
}: {
  open: boolean;
  activities: Activity[];
  onClose: () => void;
}) {
  return (
    <SidePanel open={open} title="Histórico" onClose={onClose}>
      {activities.length === 0 ? (
        <p className="empty">Nenhuma atividade ainda.</p>
      ) : (
        <div className="activity-list">
          {activities.map((item) => (
            <article key={item.id} className="activity-item">
              <div>{item.message}</div>
              <time>{formatDateTime(item.createdAt)}</time>
            </article>
          ))}
        </div>
      )}
    </SidePanel>
  );
}
