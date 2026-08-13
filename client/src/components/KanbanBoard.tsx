import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import { useState } from "react";
import type { Board, Card, Column } from "../types";
import { formatDate, priorityLabel } from "../utils";
import { KanbanColumn } from "./KanbanColumn";

type Props = {
  board: Board;
  onBoardChange: (board: Board) => void;
  onMoveCard: (
    cardId: string,
    toColumnId: string,
    toPosition: number,
  ) => Promise<void>;
  onMoveColumn: (columnId: string, direction: -1 | 1) => Promise<void>;
  onAddCard: (columnId: string) => void;
  onOpenCard: (card: Card) => void;
  onRenameColumn: (column: Column) => void;
  onDeleteColumn: (column: Column) => void;
  onAddColumn: () => void;
};

function findColumn(board: Board, id: string) {
  return (
    board.columns.find((column) => column.id === id) ??
    board.columns.find((column) => column.cards.some((card) => card.id === id))
  );
}

export function KanbanBoard({
  board,
  onBoardChange,
  onMoveCard,
  onMoveColumn,
  onAddCard,
  onOpenCard,
  onRenameColumn,
  onDeleteColumn,
  onAddColumn,
}: Props) {
  const [activeCard, setActiveCard] = useState<Card | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  function handleDragStart(event: DragStartEvent) {
    const card = board.columns
      .flatMap((column) => column.cards)
      .find((item) => item.id === event.active.id);
    setActiveCard(card ?? null);
  }

  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event;
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);
    const activeColumn = findColumn(board, activeId);
    const overColumn = findColumn(board, overId);
    if (!activeColumn || !overColumn || activeColumn.id === overColumn.id) {
      return;
    }

    const activeIndex = activeColumn.cards.findIndex(
      (card) => card.id === activeId,
    );
    const overIndex = overColumn.cards.findIndex((card) => card.id === overId);
    const moving = activeColumn.cards[activeIndex];
    if (!moving) return;

    const nextColumns = board.columns.map((column) => {
      if (column.id === activeColumn.id) {
        return {
          ...column,
          cards: column.cards.filter((card) => card.id !== activeId),
        };
      }
      if (column.id === overColumn.id) {
        const cards = [...column.cards];
        const insertAt = overIndex >= 0 ? overIndex : cards.length;
        cards.splice(insertAt, 0, { ...moving, columnId: column.id });
        return { ...column, cards };
      }
      return column;
    });

    onBoardChange({ ...board, columns: nextColumns });
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveCard(null);
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);
    const activeColumn = findColumn(board, activeId);
    const overColumn = findColumn(board, overId);
    if (!activeColumn || !overColumn) return;

    const activeIndex = activeColumn.cards.findIndex(
      (card) => card.id === activeId,
    );
    const overIndex = overColumn.cards.findIndex((card) => card.id === overId);

    if (activeColumn.id === overColumn.id) {
      const newIndex =
        overIndex >= 0 ? overIndex : activeColumn.cards.length - 1;
      if (activeIndex !== newIndex) {
        const cards = arrayMove(activeColumn.cards, activeIndex, newIndex);
        const nextColumns = board.columns.map((column) =>
          column.id === activeColumn.id ? { ...column, cards } : column,
        );
        onBoardChange({ ...board, columns: nextColumns });
        await onMoveCard(activeId, activeColumn.id, newIndex);
      } else {
        await onMoveCard(activeId, activeColumn.id, activeIndex);
      }
      return;
    }

    const toPosition = overIndex >= 0 ? overIndex : overColumn.cards.length;
    await onMoveCard(activeId, overColumn.id, toPosition);
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="board-scroll">
        <div className="columns">
          {board.columns.map((column, index) => (
            <KanbanColumn
              key={column.id}
              column={column}
              canMoveLeft={index > 0}
              canMoveRight={index < board.columns.length - 1}
              onAddCard={onAddCard}
              onOpenCard={onOpenCard}
              onRename={onRenameColumn}
              onDelete={onDeleteColumn}
              onMoveLeft={() => void onMoveColumn(column.id, -1)}
              onMoveRight={() => void onMoveColumn(column.id, 1)}
            />
          ))}
          <button className="add-column" onClick={onAddColumn}>
            + Nova coluna
          </button>
        </div>
      </div>
      <DragOverlay>
        {activeCard ? (
          <article className="card" style={{ cursor: "grabbing" }}>
            <h3>{activeCard.title}</h3>
            <div className="card-meta">
              <span className={`chip priority-${activeCard.priority}`}>
                {priorityLabel[activeCard.priority]}
              </span>
              {activeCard.dueDate ? (
                <span className="chip">{formatDate(activeCard.dueDate)}</span>
              ) : null}
            </div>
          </article>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
