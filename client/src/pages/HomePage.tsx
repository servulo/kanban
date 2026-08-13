import { Link, useOutletContext } from "react-router-dom";
import type { BoardSummary } from "../types";

type OutletContext = {
  boards: BoardSummary[];
  reloadBoards: () => Promise<void>;
};

export function HomePage() {
  const { boards } = useOutletContext<OutletContext>();
  const first = boards[0];

  return (
    <section className="home">
      <h1>Kanban</h1>
      <p>
        Organize estudos, vida pessoal e projetos em vários quadros. Comece pelo
        quadro inicial ou crie um novo.
      </p>
      {first ? (
        <Link className="btn btn-primary" to={`/quadros/${first.id}`}>
          Abrir “{first.name}”
        </Link>
      ) : (
        <p className="empty">Crie seu primeiro quadro pelo botão no topo.</p>
      )}
    </section>
  );
}
