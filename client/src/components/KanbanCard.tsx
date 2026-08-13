import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useRef } from "react";
import type { Card } from "../types";
import { dueStatus, formatDate, priorityLabel } from "../utils";

type Props = {
  card: Card;
  onOpen: (card: Card) => void;
};

export function KanbanCard({ card, onOpen }: Props) {
  const moved = useRef(false);
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: card.id, data: { type: "card", card } });

  const status = dueStatus(card.dueDate);

  return (
    <article
      ref={setNodeRef}
      className={`card${isDragging ? " dragging" : ""}`}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      {...attributes}
      {...listeners}
      onPointerDown={() => {
        moved.current = false;
      }}
      onPointerMove={() => {
        moved.current = true;
      }}
      onClick={() => {
        if (!moved.current) onOpen(card);
      }}
    >
      <h3>{card.title}</h3>
      {card.description ? (
        <p style={{ margin: 0, color: "var(--muted)", fontSize: "0.88rem" }}>
          {card.description.length > 90
            ? `${card.description.slice(0, 90)}…`
            : card.description}
        </p>
      ) : null}
      <div className="card-meta">
        <span className={`chip priority-${card.priority}`}>
          {priorityLabel[card.priority]}
        </span>
        {card.dueDate ? (
          <span className={`chip${status ? ` due-${status}` : ""}`}>
            {formatDate(card.dueDate)}
          </span>
        ) : null}
        {card.tags.map((tag) => (
          <span key={tag.id} className="chip">
            <span className="tag-dot" style={{ background: tag.color }} />
            {tag.name}
          </span>
        ))}
      </div>
    </article>
  );
}
