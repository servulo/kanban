import type {
  Activity,
  Board,
  BoardSummary,
  Card,
  Column,
  Notifications,
  Priority,
  Tag,
} from "./types";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3001/api";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  if (!response.ok) {
    let message = "Falha na requisição.";
    try {
      const body = (await response.json()) as { error?: string };
      if (body.error) message = body.error;
    } catch {
      /* ignore */
    }
    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export const api = {
  listBoards: () => request<BoardSummary[]>("/boards"),
  getBoard: (boardId: string) => request<Board>(`/boards/${boardId}`),
  createBoard: (name: string) =>
    request<Board>("/boards", {
      method: "POST",
      body: JSON.stringify({ name }),
    }),
  renameBoard: (boardId: string, name: string) =>
    request<BoardSummary>(`/boards/${boardId}`, {
      method: "PATCH",
      body: JSON.stringify({ name }),
    }),
  deleteBoard: (boardId: string) =>
    request<void>(`/boards/${boardId}`, { method: "DELETE" }),

  createColumn: (boardId: string, name: string) =>
    request<Column>(`/boards/${boardId}/columns`, {
      method: "POST",
      body: JSON.stringify({ name }),
    }),
  renameColumn: (boardId: string, columnId: string, name: string) =>
    request<Column>(`/boards/${boardId}/columns/${columnId}`, {
      method: "PATCH",
      body: JSON.stringify({ name }),
    }),
  deleteColumn: (boardId: string, columnId: string) =>
    request<void>(`/boards/${boardId}/columns/${columnId}`, {
      method: "DELETE",
    }),
  reorderColumns: (boardId: string, ids: string[]) =>
    request<{ ok: boolean }>(`/boards/${boardId}/columns/reorder`, {
      method: "PUT",
      body: JSON.stringify({ ids }),
    }),

  createCard: (
    columnId: string,
    data: {
      title: string;
      description?: string;
      priority?: Priority;
      dueDate?: string | null;
      tagIds?: string[];
    },
  ) =>
    request<Card>(`/columns/${columnId}/cards`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateCard: (
    columnId: string,
    cardId: string,
    data: {
      title?: string;
      description?: string;
      priority?: Priority;
      dueDate?: string | null;
      tagIds?: string[];
    },
  ) =>
    request<Card>(`/columns/${columnId}/cards/${cardId}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
  deleteCard: (columnId: string, cardId: string) =>
    request<void>(`/columns/${columnId}/cards/${cardId}`, {
      method: "DELETE",
    }),
  moveCard: (cardId: string, toColumnId: string, toPosition: number) =>
    request<{ ok: boolean }>("/cards/move", {
      method: "PUT",
      body: JSON.stringify({ cardId, toColumnId, toPosition }),
    }),

  createTag: (boardId: string, name: string, color: string) =>
    request<Tag>(`/boards/${boardId}/tags`, {
      method: "POST",
      body: JSON.stringify({ name, color }),
    }),
  deleteTag: (boardId: string, tagId: string) =>
    request<void>(`/boards/${boardId}/tags/${tagId}`, { method: "DELETE" }),

  listActivities: (boardId: string) =>
    request<Activity[]>(`/boards/${boardId}/activities`),
  getNotifications: () => request<Notifications>("/notifications"),
};
