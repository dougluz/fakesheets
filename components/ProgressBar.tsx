interface ProgressBarProps {
  current: number;
  total: number;
  onCancel: () => void;
}

export default function ProgressBar({ current, total, onCancel }: ProgressBarProps) {
  const percent = Math.floor((current / total) * 100);

  return (
    <div className="flex items-center gap-4 text-sm">
      <div className="grow">
        <div className="flex justify-between gap-2 tabular-nums">
          <span>
            {current.toLocaleString()} / {total.toLocaleString()} rows
          </span>
          <strong>{percent}%</strong>
        </div>
        <progress
          aria-label="Generating rows"
          className="mt-2 block w-full"
          value={current}
          max={total}
        />
      </div>
      <button type="button" className="button outlined" onClick={onCancel}>
        Cancel
      </button>
    </div>
  );
}
