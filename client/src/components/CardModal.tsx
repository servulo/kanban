import { useEffect, useState } from "react";
import type { Card, Priority, Tag } from "../types";
import { priorityLabel, toDateInputValue } from "../utils";

type Props = {
  open: boolean;
  mode: "create" | "edit";
  initial?: Card | null;
  tags: Tag[];
  onClose: () => void;
  onSubmit: (data: {
    title: string;
    description: string;
    priority: Priority;
    dueDate: string | null;
    tagIds: string[];
  }) => Promise<void>;
  onDelete?: () => Promise<void>;
  onCreateTag: (name: string, color: string) => Promise<Tag>;
};

const COLORS = ["#1d6f8a", "#2a9d8f", "#c4783a", "#7a5c45", "#4f6d7a", "#8b4d6b"];

export function CardModal({
  open,
  mode,
  initial,
  tags,
  onClose,
  onSubmit,
  onDelete,
  onCreateTag,
}: Props) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<Priority>("media");
  const [dueDate, setDueDate] = useState("");
  const [tagIds, setTagIds] = useState<string[]>([]);
  const [newTag, setNewTag] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setTitle(initial?.title ?? "");
    setDescription(initial?.description ?? "");
    setPriority(initial?.priority ?? "media");
    setDueDate(toDateInputValue(initial?.dueDate));
    setTagIds(initial?.tags.map((tag) => tag.id) ?? []);
    setNewTag("");
    setError("");
  }, [open, initial]);

  if (!open) return null;

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!title.trim()) {
      setError("Informe um título.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await onSubmit({
        title: title.trim(),
        description,
        priority,
        dueDate: dueDate || null,
        tagIds,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao salvar.");
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateTag() {
    const name = newTag.trim();
    if (!name) return;
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    try {
      const tag = await onCreateTag(name, color);
      setTagIds((current) => [...current, tag.id]);
      setNewTag("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao criar tag.");
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(event) => event.stopPropagation()}>
        <h2>{mode === "create" ? "Nova tarefa" : "Editar tarefa"}</h2>
        <form className="form-grid" onSubmit={handleSubmit}>
          <label>
            Título
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              autoFocus
            />
          </label>
          <label>
            Descrição
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </label>
          <label>
            Prioridade
            <select
              value={priority}
              onChange={(event) => setPriority(event.target.value as Priority)}
            >
              <option value="baixa">{priorityLabel.baixa}</option>
              <option value="media">{priorityLabel.media}</option>
              <option value="alta">{priorityLabel.alta}</option>
            </select>
          </label>
          <label>
            Vencimento
            <input
              type="date"
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
            />
          </label>
          <div>
            <label>Tags</label>
            <div className="tag-picker">
              {tags.map((tag) => {
                const selected = tagIds.includes(tag.id);
                return (
                  <button
                    key={tag.id}
                    type="button"
                    className={`tag-option${selected ? " selected" : ""}`}
                    onClick={() =>
                      setTagIds((current) =>
                        selected
                          ? current.filter((id) => id !== tag.id)
                          : [...current, tag.id],
                      )
                    }
                  >
                    <span className="tag-dot" style={{ background: tag.color }} />
                    {tag.name}
                  </button>
                );
              })}
            </div>
            <div className="form-actions" style={{ justifyContent: "flex-start" }}>
              <input
                placeholder="Nova tag"
                value={newTag}
                onChange={(event) => setNewTag(event.target.value)}
              />
              <button type="button" className="btn" onClick={handleCreateTag}>
                Adicionar
              </button>
            </div>
          </div>
          {error ? <div className="error-banner">{error}</div> : null}
          <div className="form-actions">
            {mode === "edit" && onDelete ? (
              <button
                type="button"
                className="btn btn-danger"
                onClick={async () => {
                  if (!confirm("Remover esta tarefa?")) return;
                  setSaving(true);
                  try {
                    await onDelete();
                    onClose();
                  } catch (err) {
                    setError(
                      err instanceof Error ? err.message : "Erro ao remover.",
                    );
                  } finally {
                    setSaving(false);
                  }
                }}
              >
                Remover
              </button>
            ) : null}
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Salvando..." : "Salvar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
