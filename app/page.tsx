"use client";

import { useEffect, useRef, useState } from "react";
import { Analytics } from "@vercel/analytics/next";
import Header from "../components/Header";
import GeneratorForm from "../components/GeneratorForm";
import Icon from "../components/Icon";
import PreviewTable from "../components/PreviewTable";
import { useUrlState } from "../hooks/useUrlState";
import { CANCELLED_ERROR } from "../lib/types";
import { WorkerPool } from "../lib/workerPool";

type Notice = { type: "success" | "error" | "cancelled"; text: string };

export default function Home() {
  const settings = useUrlState();
  const { state, hydrated, regenerateSeed, copyShareableUrl, copied } = settings;
  const [progress, setProgress] = useState<number | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const poolRef = useRef<WorkerPool | null>(null);

  useEffect(() => {
    if (notice && notice.type !== "error") {
      const timer = setTimeout(() => setNotice(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [notice]);

  useEffect(() => () => poolRef.current?.abort(), []);

  async function handleGenerate() {
    if (!state.columns.length || poolRef.current) return;
    setProgress(0);
    setNotice(null);
    const pool = new WorkerPool();
    poolRef.current = pool;
    pool.onProgress(({ current }) => setProgress(current));

    try {
      const { blob, filename } = await pool.generate(state);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setNotice({ type: "success", text: "File generated. Download started." });
    } catch (err) {
      const text = err instanceof Error ? err.message : "Generation failed";
      setNotice({ type: text === CANCELLED_ERROR ? "cancelled" : "error", text });
    } finally {
      pool.terminate();
      poolRef.current = null;
      setProgress(null);
    }
  }

  return (
    <>
      <Analytics />
      <Header onCopy={copyShareableUrl} copied={copied} />
      <main className="container-width">
        <div className="intro">
          <div>
            <h1>
              Fake data generator<span>.</span>
            </h1>
            <p>Create up to 1 million rows of realistic test data in seconds.</p>
          </div>
          <div className="mascot" aria-hidden="true" />
        </div>
        <GeneratorForm
          settings={settings}
          progress={progress}
          onGenerate={handleGenerate}
          onCancel={() => poolRef.current?.abort()}
        />
        <PreviewTable
          config={state}
          ready={hydrated}
          disabled={progress !== null}
          onRegenerate={regenerateSeed}
        />
      </main>
      <footer className="container-width">© {new Date().getFullYear()} Fakesheets</footer>
      {notice && (
        <div
          className={`notice ${notice.type}`}
          role={notice.type === "error" ? "alert" : "status"}
        >
          <Icon name={notice.type === "success" ? "check_circle" : "info"} />
          {notice.text}
          <button className="button square" aria-label="Dismiss" onClick={() => setNotice(null)}>
            <Icon name="close" />
          </button>
        </div>
      )}
    </>
  );
}
