import { useCallback, useEffect, useState } from "react";
import { useNavigate, useOutletContext, useParams } from "react-router-dom";
import { api } from "../api";
import type { Activity, Board, BoardSummary, Card } from "../types";
import { CardModal } from "../components/CardModal";
import { KanbanBoard } from "../components/KanbanBoard";
import { ActivityPanel } from "../components/SidePanel";

type OutletContext = {
  boards: BoardSummary[];
  reloadBoards: () => Promise<void>;
};

export function BoardPage() {
  const { boardId } = useParams();
  const navigate = useNavigate();
  const { reloadBoards } = useOutletContext<OutletContext>();
  const [board, setBoard] = useState<Board | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [error, setError] = useState("");
  const [modal, setModal] = useState<{
    mode: "create" | "edit";
    columnId: string;
    card?: Card | null;
  } | null>(null);

  const load = useCallback(async () => {
    if (!boardId) return;
    try {
      const [nextBoard, nextActivities] = await Promise.all([
        api.getBoard(boardId),
        api.listActivities(boardId),
      ]);
      setBoard(nextBoard);
      setActivities(nextActivities);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao carregar quadro.");
    }
  }, [boardId]);

  useEffect(() => {
    void load();
  }, [load]);

  if (!boardId) return null;

  if (!board && !error) {
    return <p className="empty">Carregando quadro...</p>;
  }

  if (!board) {
    return <div className="error-banner">{error || "Quadro não encontrado."}</div>;
  }

  async function refreshQuiet() {
    await load();
  }

  async function moveColumn(columnId: string, direction: -1 | 1) {
    const current = board;
    if (!current) return;
    const ids = current.columns.map((column) => column.id);
    const index = ids.indexOf(columnId);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= ids.length) return;
    const next = [...ids];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    await api.reorderColumns(current.id, next);
    await refreshQuiet();
  }

  return (
    <>
      <div className="board-header">
        <div>
          <h1>{board.name}</h1>
          <p>
            Arraste as tarefas entre colunas. Clique em um cartão para editar.
          </p>
        </div>
        <div className="board-tools">
          <button
            className="btn"
            onClick={async () => {
              const name = prompt("Novo nome do quadro:", board.name);
              if (!name?.trim()) return;
              await api.renameBoard(board.id, name.trim());
              await refreshQuiet();
              await reloadBoards();
            }}
          >
            Renomear
          </button>
          <button className="btn" onClick={() => setShowHistory(true)}>
            Histórico
          </button>
          <button
            className="btn btn-danger"
            onClick={async () => {
              if (!confirm(`Remover o quadro "${board.name}"?`)) return;
              await api.deleteBoard(board.id);
              await reloadBoards();
              navigate("/");
            }}
          >
            Remover
          </button>
        </div>
      </div>

      {error ? <div className="error-banner">{error}</div> : null}

      <KanbanBoard
        board={board}
        onBoardChange={setBoard}
        onMoveCard={async (cardId, toColumnId, toPosition) => {
          await api.moveCard(cardId, toColumnId, toPosition);
          await refreshQuiet();
        }}
        onMoveColumn={moveColumn}
        onAddCard={(columnId) =>
          setModal({ mode: "create", columnId, card: null })
        }
        onOpenCard={(card) =>
          setModal({ mode: "edit", columnId: card.columnId, card })
        }
        onRenameColumn={async (column) => {
          const name = prompt("Nome da coluna:", column.name);
          if (!name?.trim()) return;
          await api.renameColumn(board.id, column.id, name.trim());
          await refreshQuiet();
        }}
        onDeleteColumn={async (column) => {
          if (
            !confirm(
              `Remover a coluna "${column.name}" e todos os seus cartões?`,
            )
          ) {
            return;
          }
          await api.deleteColumn(board.id, column.id);
          await refreshQuiet();
        }}
        onAddColumn={async () => {
          const name = prompt("Nome da nova coluna:");
          if (!name?.trim()) return;
          await api.createColumn(board.id, name.trim());
          await refreshQuiet();
        }}
      />

      <CardModal
        open={Boolean(modal)}
        mode={modal?.mode ?? "create"}
        initial={modal?.card}
        tags={board.tags}
        onClose={() => setModal(null)}
        onCreateTag={async (name, color) => {
          const tag = await api.createTag(board.id, name, color);
          setBoard({
            ...board,
            tags: [...board.tags, tag].sort((a, b) =>
              a.name.localeCompare(b.name),
            ),
          });
          return tag;
        }}
        onSubmit={async (data) => {
          if (!modal) return;
          if (modal.mode === "create") {
            await api.createCard(modal.columnId, data);
          } else if (modal.card) {
            await api.updateCard(modal.columnId, modal.card.id, data);
          }
          await refreshQuiet();
        }}
        onDelete={
          modal?.card
            ? async () => {
                await api.deleteCard(modal.columnId, modal.card!.id);
                await refreshQuiet();
              }
            : undefined
        }
      />

      <ActivityPanel
        open={showHistory}
        activities={activities}
        onClose={() => setShowHistory(false)}
      />
    </>
  );
}
