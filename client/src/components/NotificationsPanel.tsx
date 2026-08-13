import { Link } from "react-router-dom";
import type { Notifications } from "../types";
import { formatDate, priorityLabel } from "../utils";
import { SidePanel } from "./SidePanel";

type Props = {
  open: boolean;
  data: Notifications | null;
  onClose: () => void;
};

function Section({
  title,
  items,
}: {
  title: string;
  items: Notifications["overdue"];
}) {
  if (!items.length) return null;
  return (
    <section style={{ marginBottom: "1.25rem" }}>
      <h3 style={{ margin: "0 0 0.6rem", fontSize: "0.95rem" }}>{title}</h3>
      <div className="notice-list">
        {items.map((item) => (
          <Link
            key={item.id}
            to={`/quadros/${item.boardId}`}
            className="notice-item"
          >
            <strong>{item.title}</strong>
            <div>
              {item.boardName} · {item.columnName} · {priorityLabel[item.priority]}
            </div>
            <span>Vence em {formatDate(item.dueDate)}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function NotificationsPanel({ open, data, onClose }: Props) {
  return (
    <SidePanel open={open} title="Notificações" onClose={onClose}>
      {!data || data.count + data.upcoming.length === 0 ? (
        <p className="empty">Nenhum prazo pendente.</p>
      ) : (
        <>
          <Section title="Atrasadas" items={data.overdue} />
          <Section title="Vencem hoje" items={data.dueToday} />
          <Section title="Próximos 3 dias" items={data.upcoming} />
        </>
      )}
    </SidePanel>
  );
}
