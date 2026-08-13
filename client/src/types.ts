export type Priority = "baixa" | "media" | "alta";

export type Tag = {
  id: string;
  boardId: string;
  name: string;
  color: string;
};

export type Card = {
  id: string;
  columnId: string;
  title: string;
  description: string;
  priority: Priority;
  dueDate: string | null;
  position: number;
  createdAt: string;
  updatedAt: string;
  tags: Tag[];
};

export type Column = {
  id: string;
  boardId: string;
  name: string;
  position: number;
  cards: Card[];
};

export type BoardSummary = {
  id: string;
  name: string;
  position: number;
  createdAt: string;
  updatedAt: string;
  _count?: { columns: number };
};

export type Board = BoardSummary & {
  columns: Column[];
  tags: Tag[];
};

export type Activity = {
  id: string;
  boardId: string;
  cardId: string | null;
  type: string;
  message: string;
  createdAt: string;
};

export type NotificationCard = {
  id: string;
  title: string;
  dueDate: string;
  priority: Priority;
  boardId: string;
  boardName: string;
  columnName: string;
  tags: Tag[];
};

export type Notifications = {
  overdue: NotificationCard[];
  dueToday: NotificationCard[];
  upcoming: NotificationCard[];
  count: number;
};
