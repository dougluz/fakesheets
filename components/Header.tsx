import { useRef, useState } from "react";
import Icon from "./Icon";

interface HeaderProps {
  onCopy: () => Promise<boolean>;
  copied: boolean;
}

export default function Header({ onCopy, copied }: HeaderProps) {
  const help = useRef<HTMLDialogElement>(null);
  const [copyFailed, setCopyFailed] = useState(false);

  return (
    <header className="site-header">
      <div className="container-width flex items-center justify-between">
        <div className="brand">Fakesheets</div>
        <div className="relative flex items-center gap-2 sm:gap-5">
          <button
            className="button help-button"
            aria-label="How it works"
            onClick={() => help.current?.showModal()}
          >
            <Icon name="help" />
            <span className="hidden sm:inline">How it works</span>
          </button>
          <button
            className="button outlined"
            onClick={async () => setCopyFailed(!(await onCopy()))}
            aria-live="polite"
          >
            <Icon name={copied ? "check" : "link"} />
            {copied ? "Copied!" : "Copy link"}
          </button>
          {copyFailed && (
            <button className="copy-error" onClick={() => setCopyFailed(false)}>
              Copy the URL from your address bar. <Icon name="close" />
            </button>
          )}
        </div>
      </div>
      <dialog ref={help} aria-labelledby="help-title" className="help-dialog">
        <div className="flex items-center justify-between">
          <h2 id="help-title">How it works</h2>
          <button
            className="button square"
            aria-label="Close"
            onClick={() => help.current?.close()}
          >
            <Icon name="close" />
          </button>
        </div>
        <ol className="mt-5 list-decimal space-y-3 pl-5">
          <li>Choose the columns you want. The preview updates as you select them.</li>
          <li>Set the row count, file format and language for your data.</li>
          <li>
            Click <strong>Generate</strong> to download the file. Your browser creates it locally.
          </li>
        </ol>
        <p className="mt-5">
          <strong>Regenerate</strong> picks a new random seed. <strong>Copy link</strong> shares
          your settings and seed so you can use them again.
        </p>
      </dialog>
    </header>
  );
}
