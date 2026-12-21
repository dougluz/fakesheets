import { useState } from "react";
import { AVAILABLE_COLUMNS } from "../lib/columns";
import { FakerLocale } from "../lib/types";
import type { useUrlState } from "../hooks/useUrlState";
import ProgressBar from "./ProgressBar";
import Icon from "./Icon";

interface GeneratorFormProps {
  settings: ReturnType<typeof useUrlState>;
  progress: number | null;
  onGenerate: () => void;
  onCancel: () => void;
}

const rowOptions = [
  [1000, "1K"],
  [10000, "10K"],
  [100000, "100K"],
  [1000000, "1M"],
] as const;

function RowCount({ count, onChange }: { count: number; onChange: (value: number) => void }) {
  const [editing, setEditing] = useState<string | null>(null);

  return (
    <div>
      <label className="field-label" htmlFor="rowCount">
        Number of rows
      </label>
      <div className="row-input field">
        <button
          type="button"
          aria-label="Decrease rows"
          disabled={count <= 1}
          onClick={() => onChange(count - 1)}
        >
          <Icon name="remove" />
        </button>
        <input
          id="rowCount"
          type="text"
          inputMode="numeric"
          required
          pattern="[1-9][0-9,]*"
          title="Enter a number from 1 to 1,000,000"
          value={editing ?? count.toLocaleString("en-US")}
          onFocus={(e) => e.currentTarget.select()}
          onChange={(event) => {
            const digits = event.target.value.replace(/\D/g, "");
            const value = Math.min(Number(digits), 1000000);
            setEditing(digits ? String(value) : "");
            if (value > 0) onChange(value);
          }}
          onBlur={() => {
            if (editing === "0") onChange(1);
            setEditing(null);
          }}
        />
        <button
          type="button"
          aria-label="Increase rows"
          disabled={count >= 1000000}
          onClick={() => onChange(count + 1)}
        >
          <Icon name="add" />
        </button>
      </div>
      <div className="presets grid grid-cols-4 gap-2">
        {rowOptions.map(([value, label]) => (
          <button
            type="button"
            key={value}
            aria-pressed={count === value}
            onClick={() => onChange(value)}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function GeneratorForm({
  settings,
  progress,
  onGenerate,
  onCancel,
}: GeneratorFormProps) {
  const { state, setColumns, setRowCount, setFormat, setLocale, hydrated } = settings;
  const { columns, rowCount, format, locale } = state;
  const disabled = progress !== null;
  const [expanded, setExpanded] = useState(false);
  const hasMore = AVAILABLE_COLUMNS.slice(8).some((column) => !columns.includes(column.key));

  function toggleColumn(key: string) {
    const next = new Set(columns);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    setColumns(AVAILABLE_COLUMNS.map((column) => column.key).filter((key) => next.has(key)));
  }

  return (
    <form
      className="builder"
      onSubmit={(event) => {
        event.preventDefault();
        onGenerate();
      }}
    >
      <fieldset className="panel columns-panel" disabled={disabled} aria-labelledby="columns-title">
        <div className="panel-heading">
          <div className="flex items-center gap-2.5">
            <h2 id="columns-title">
              <Icon name="view_column" />
              Columns
            </h2>
            <span className="count" aria-live="polite">
              {columns.length} selected
            </span>
          </div>
          <div className="bulk-actions">
            <button
              onClick={() => setColumns(AVAILABLE_COLUMNS.map((column) => column.key))}
              type="button"
              disabled={columns.length === AVAILABLE_COLUMNS.length}
            >
              Select all
            </button>
            <button onClick={() => setColumns([])} type="button" disabled={!columns.length}>
              Clear
            </button>
          </div>
        </div>
        <div id="column-options" className={expanded ? "column-grid expanded" : "column-grid"}>
          {AVAILABLE_COLUMNS.map((column) => (
            <label className="column-option" key={column.key}>
              <input
                className="sr-only"
                type="checkbox"
                checked={columns.includes(column.key)}
                onChange={() => toggleColumn(column.key)}
              />
              <Icon name={column.icon} />
              {column.label}
              <span className="checkbox">
                <Icon name="check" />
              </span>
            </label>
          ))}
        </div>
        {hasMore && (
          <button
            type="button"
            className="button more-columns"
            aria-controls="column-options"
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? "Show fewer columns" : "Show all column types"}
            <Icon name="keyboard_arrow_down" />
          </button>
        )}
      </fieldset>

      <section className="panel settings-panel" aria-labelledby="export-title">
        <h2 id="export-title">
          <Icon name="tune" />
          Export settings
        </h2>
        <fieldset className="settings-fields" disabled={disabled}>
          <RowCount count={rowCount} onChange={setRowCount} />
          <fieldset>
            <legend className="field-label">File format</legend>
            <div className="formats">
              {(["csv", "xlsx", "json"] as const).map((option) => (
                <button
                  type="button"
                  key={option}
                  aria-pressed={format === option}
                  onClick={() => setFormat(option)}
                >
                  {option.toUpperCase()}
                </button>
              ))}
            </div>
          </fieldset>
          <div>
            <label className="field-label" htmlFor="locale">
              Data language
            </label>
            <div className="field language">
              <Icon name="language" />
              <select
                id="locale"
                value={locale}
                onChange={(event) => setLocale(event.target.value as FakerLocale)}
              >
                <option value="en">English</option>
                <option value="pt_BR">Português (BR)</option>
              </select>
              <Icon name="keyboard_arrow_down" />
            </div>
          </div>
        </fieldset>
        {format === "xlsx" && rowCount > 500000 && (
          <p className="warning" role="alert">
            <Icon name="warning" />
            XLSX files over 500,000 rows may exhaust browser memory. Choose CSV for large exports.
          </p>
        )}
        <div className="export-action">
          {disabled ? (
            <ProgressBar current={progress} total={rowCount} onCancel={onCancel} />
          ) : (
            <button
              className="button primary"
              type="submit"
              disabled={!columns.length || !hydrated}
            >
              <Icon name="download" />
              Generate {format.toUpperCase()}
            </button>
          )}
          <p>
            <Icon name="verified_user" />
            Your data never leaves your browser
          </p>
        </div>
      </section>
    </form>
  );
}
