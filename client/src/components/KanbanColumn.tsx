import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import type { Card, Column as ColumnType } from "../types";
import { KanbanCard } from "./KanbanCard";

type Props = {
  column: ColumnType;
  canMoveLeft: boolean;
  canMoveRight: boolean;
  onAddCard: (columnId: string) => void;
  onOpenCard: (card: Card) => void;
  onRename: (column: ColumnType) => void;
  onDelete: (column: ColumnType) => void;
  onMoveLeft: () => void;
  onMoveRight: () => void;
};

export function KanbanColumn({
  column,
  canMoveLeft,
  canMoveRight,
  onAddCard,
  onOpenCard,
  onRename,
  onDelete,
  onMoveLeft,
  onMoveRight,
}: Props) {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    data: { type: "column", column },
  });

  return (
    <section
      className="column"
      style={{
        outline: isOver ? "2px solid var(--brand)" : undefined,
      }}
    >
      <header className="column-header">
        <div className="column-title">
          <span>{column.name}</span>
          <span className="column-count">{column.cards.length}</span>
        </div>
        <div className="column-actions">
          <button
            className="icon-btn"
            title="Mover para a esquerda"
            disabled={!canMoveLeft}
            onClick={onMoveLeft}
          >
            ←
          </button>
          <button
            className="icon-btn"
            title="Mover para a direita"
            disabled={!canMoveRight}
            onClick={onMoveRight}
          >
            →
          </button>
          <button
            className="icon-btn"
            title="Renomear coluna"
            onClick={() => onRename(column)}
          >
            ✎
          </button>
          <button
            className="icon-btn"
            title="Remover coluna"
            onClick={() => onDelete(column)}
          >
            ×
          </button>
        </div>
      </header>
      <div className="card-list" ref={setNodeRef}>
        <SortableContext
          items={column.cards.map((card) => card.id)}
          strategy={verticalListSortingStrategy}
        >
          {column.cards.map((card) => (
            <KanbanCard key={card.id} card={card} onOpen={onOpenCard} />
          ))}
        </SortableContext>
      </div>
      <button className="add-card" onClick={() => onAddCard(column.id)}>
        + Nova tarefa
      </button>
    </section>
  );
}
