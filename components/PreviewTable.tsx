import { useEffect, useRef, useState } from "react";
import { GeneratorConfig, WorkerMessage } from "../lib/types";
import Icon from "./Icon";

interface PreviewTableProps {
  config: GeneratorConfig;
  ready: boolean;
  disabled: boolean;
  onRegenerate: () => void;
}

type Preview = Extract<WorkerMessage, { type: "preview" | "error" }>;

export default function PreviewTable({ config, ready, disabled, onRegenerate }: PreviewTableProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [data, setData] = useState<Preview | null>(null);
  const { columns, seed, locale, rowCount } = config;
  const sampleSize = Math.min(rowCount, 5);

  useEffect(() => {
    if (!ready || !columns.length) return;
    const worker = new Worker(new URL("../workers/generator.worker.ts", import.meta.url));
    worker.onmessage = ({ data }: MessageEvent<Preview>) => {
      setData(data);
      worker.terminate();
    };
    worker.onerror = () => {
      setData({ type: "error", message: "Could not load the preview. Try regenerating." });
      worker.terminate();
    };
    worker.postMessage({ columns, seed, locale, preview: true, rowCount: 5, format: "csv" });
    return () => worker.terminate();
  }, [ready, columns, seed, locale]);

  const table = !columns.length ? (
    <p className="empty">Select at least one column to preview and export data.</p>
  ) : !data ? (
    <p className="empty" role="status">
      Loading preview…
    </p>
  ) : data.type === "error" ? (
    <p className="empty" role="alert">
      {data.message}
    </p>
  ) : (
    <div className="table-scroll" tabIndex={0} role="region" aria-label="Sample rows">
      <table>
        <thead>
          <tr>
            <th scope="col">#</th>
            {data.headers.map((header) => (
              <th scope="col" key={header}>
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.rows.slice(0, sampleSize).map((row, index) => (
            <tr key={index}>
              <th scope="row">{index + 1}</th>
              {row.map((cell, index) => (
                <td key={index}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <section className="panel preview" aria-labelledby="preview-title">
      <div className="panel-heading">
        <div className="flex items-center gap-3">
          <h2 id="preview-title">
            <Icon name="table_chart" />
            Data preview
          </h2>
          {!!columns.length && (
            <span className="hidden text-sm sm:inline">
              First {sampleSize} {sampleSize === 1 ? "row" : "rows"}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button className="button" onClick={onRegenerate} disabled={disabled || !columns.length}>
            <Icon name="refresh" />
            Regenerate
          </button>
          <button
            className="button square"
            aria-label="Expand preview"
            title="Expand preview"
            onClick={() => {
              setExpanded(true);
              dialog.current?.showModal();
            }}
            disabled={!columns.length || data?.type !== "preview"}
          >
            <Icon name="open_in_full" />
          </button>
        </div>
      </div>
      {table}
      <dialog ref={dialog} aria-label="Expanded data preview" onClose={() => setExpanded(false)}>
        <div className="panel-heading">
          <h2>
            <Icon name="table_chart" />
            Data preview
          </h2>
          <button
            className="button square"
            aria-label="Close preview"
            onClick={() => dialog.current?.close()}
          >
            <Icon name="close" />
          </button>
        </div>
        {expanded && table}
      </dialog>
    </section>
  );
}
