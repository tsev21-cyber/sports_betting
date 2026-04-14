import { useEffect, useMemo, useState } from "react";

interface Props {
  value: string; // ISO format YYYY-MM-DD (empty while incomplete)
  onChange: (iso: string) => void;
}

const MONTHS = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

export default function BirthDateInput({ value, onChange }: Props) {
  // Internal state preserves partial selections even when the parent ISO is empty
  const [day, setDay] = useState("");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");

  // Sync down: if the parent passes a complete ISO, reflect it
  useEffect(() => {
    if (value && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
      const [y, m, d] = value.split("-");
      if (y !== year) setYear(y);
      if (m !== month) setMonth(m);
      if (d !== day) setDay(d);
    }
    // Do NOT clear local state when value is empty — that's the whole point
  }, [value]); // eslint-disable-line react-hooks/exhaustive-deps

  // Emit up: only when all three are complete
  useEffect(() => {
    if (day && month && year) {
      onChange(`${year}-${month}-${day}`);
    } else if (value) {
      // parent still holds a stale ISO but user cleared something → reset parent
      onChange("");
    }
  }, [day, month, year]); // eslint-disable-line react-hooks/exhaustive-deps

  const currentYear = new Date().getFullYear();
  const years = useMemo(
    () => Array.from({ length: 82 }, (_, i) => String(currentYear - 18 - i)),
    [currentYear]
  );

  const daysInMonth = useMemo(() => {
    const m = parseInt(month || "0", 10);
    const y = parseInt(year || String(currentYear), 10);
    if (!m) return 31;
    return new Date(y, m, 0).getDate();
  }, [month, year, currentYear]);

  const days = useMemo(
    () => Array.from({ length: daysInMonth }, (_, i) => String(i + 1).padStart(2, "0")),
    [daysInMonth]
  );

  return (
    <div className="birth-date-group">
      <select
        className="birth-date-select"
        value={day}
        onChange={(e) => setDay(e.target.value)}
        aria-label="Dia"
      >
        <option value="">Dia</option>
        {days.map((d) => (
          <option key={d} value={d}>
            {d}
          </option>
        ))}
      </select>
      <select
        className="birth-date-select"
        value={month}
        onChange={(e) => setMonth(e.target.value)}
        aria-label="Mês"
      >
        <option value="">Mês</option>
        {MONTHS.map((name, i) => (
          <option key={i} value={String(i + 1).padStart(2, "0")}>
            {name}
          </option>
        ))}
      </select>
      <select
        className="birth-date-select"
        value={year}
        onChange={(e) => setYear(e.target.value)}
        aria-label="Ano"
      >
        <option value="">Ano</option>
        {years.map((y) => (
          <option key={y} value={y}>
            {y}
          </option>
        ))}
      </select>
    </div>
  );
}
