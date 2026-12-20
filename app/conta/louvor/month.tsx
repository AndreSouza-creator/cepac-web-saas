import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { monthDays } from "../../../lib/louvor";
import { localDate } from "./shared";
export function Month({
  today,
  day,
  setDay,
  count: total,
  people = false,
}: {
  today: string;
  day: string;
  setDay: (day: string) => void;
  count: (day: string) => number;
  people?: boolean;
}) {
  const { offset, days } = monthDays(day);
  function move(delta: number) {
    const date = new Date(day + "T12:00");
    date.setDate(1);
    date.setMonth(date.getMonth() + delta);
    setDay(date.toLocaleDateString("sv-SE"));
  }
  return (
    <div className="card schedule-month">
      <div className="row">
        <button aria-label="Mês anterior" onClick={() => move(-1)}>
          <FiChevronLeft />
        </button>
        <strong aria-live="polite">
          {new Date(day + "T12:00").toLocaleDateString("pt-BR", {
            month: "long",
            year: "numeric",
          })}
        </strong>
        <button aria-label="Próximo mês" onClick={() => move(1)}>
          <FiChevronRight />
        </button>
      </div>
      <div className="calendar">
        {["dom", "seg", "ter", "qua", "qui", "sex", "sáb"].map((x) => (
          <span key={x}>{x}</span>
        ))}
        {days.map((x, i) => {
          const count = total(x);
          return (
            <button
              key={x}
              aria-label={
                localDate(x) +
                ", " +
                count +
                (people
                  ? count === 1
                    ? " pessoa"
                    : " pessoas"
                  : count === 1
                    ? " escala"
                    : " escalas")
              }
              style={i === 0 ? { gridColumnStart: offset + 1 } : undefined}
              data-past={x < today}
              aria-current={x === today ? "date" : undefined}
              aria-pressed={x === day}
              onClick={() => setDay(x)}
            >
              {i + 1}
              {count > 0 && <i />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
