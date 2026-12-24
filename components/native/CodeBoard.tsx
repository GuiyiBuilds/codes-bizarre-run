"use client";

import { useMemo, useRef, useState } from "react";
import data, { type DatasetRecord } from "@/lib/datasets/redeem-codes";
import { track } from "@/lib/shipsite-events";
import type { UiStrings } from "@/lib/ui-strings";

type Status = "working" | "unconfirmed" | "expired";
type Filter = "all" | Status;

type Row = {
  code: string;
  status: Status;
  statusLabel: string;
  rewards: string;
  record?: DatasetRecord;
};

const STATUS: Record<string, Status> = {
  Active: "working",
  Disputed: "unconfirmed",
  Expired: "expired",
};

function rowsFromDataset(): Row[] {
  return data.records.map((record) => {
    const raw = record.fields.status || "";
    return {
      code: record.name,
      status: STATUS[raw] ?? "unconfirmed",
      statusLabel: raw,
      rewards: record.fields.rewards || "",
      record,
    };
  });
}

export function CodeBoard({ ui, caption }: { ui: UiStrings; caption?: string }) {
  const rows = useMemo(rowsFromDataset, []);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<Filter>("all");
  const [copied, setCopied] = useState<string | null>(null);
  const [copyNote, setCopyNote] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const q = query.trim().toLowerCase();

  const shown = rows.filter((row) => {
    if (status !== "all" && row.status !== status) return false;
    if (!q) return true;
    return `${row.code} ${row.rewards} ${row.statusLabel}`.toLowerCase().includes(q);
  });
  const listUsed = useRef(false);

  function noteListUse(operation: "search" | "filter") {
    if (listUsed.current) return;
    listUsed.current = true;
    track("code_list_use", { operation });
  }

  async function copyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      track("code_copy", { outcome: "success" });
      setCopied(code);
      setCopyNote(`${ui.copied}: ${code}`);
    } catch {
      setCopied(null);
      setCopyNote(ui.copyFailed);
      const node = document.getElementById(`code-${code}`);
      if (node && window.getSelection) {
        const range = document.createRange();
        range.selectNodeContents(node);
        window.getSelection()?.removeAllRanges();
        window.getSelection()?.addRange(range);
      }
    }
  }

  return (
    <div
      className="board"
      id="code-board"
      data-capability-run="reference-query"
      data-tool-output={shown.length ? "ready" : "empty"}
    >
      <form className="board-controls" role="search" onSubmit={(event) => event.preventDefault()}>
        <label className="find" htmlFor="code-query">
          <span>{ui.searchLabel}</span>
          <input
            id="code-query"
            name="query"
            type="search"
            value={query}
            placeholder={ui.searchPlaceholder}
            autoComplete="off"
            onChange={(event) => {
              noteListUse("search");
              setQuery(event.target.value);
            }}
          />
        </label>
        <label className="status-pick" htmlFor="code-status">
          <span>{ui.statusLabel}</span>
          <select
            id="code-status"
            name="status"
            value={status}
            onChange={(event) => {
              noteListUse("filter");
              setStatus(event.target.value as Filter);
            }}
          >
            <option value="all">{ui.filterAll}</option>
            <option value="working">{ui.filterActive}</option>
            <option value="unconfirmed">{ui.filterDisputed}</option>
            <option value="expired">{ui.filterExpired}</option>
          </select>
        </label>
      </form>
      <p className="copy-status" role="status" aria-live="polite">
        {copyNote}
      </p>
      {shown.length === 0 ? (
        <p className="board-empty">{q ? ui.emptySearch : ui.emptyView}</p>
      ) : (
        <div className="table-scroll">
          <table className="codes">
            <caption>{caption}</caption>
            <thead>
              <tr>
                <th scope="col">{ui.codeCol}</th>
                <th scope="col">{ui.statusCol}</th>
                <th scope="col">{ui.rewardCol}</th>
                <th scope="col">
                  <span className="sr">{ui.copyCode}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {shown.map((row) => {
                const expanded = open === row.code;
                return (
                  <tr key={row.code} data-status={row.status} data-record={row.code}>
                    <th scope="row">
                      <code id={`code-${row.code}`}>{row.code}</code>
                    </th>
                    <td>
                      <span className={`pill ${row.status}`}>{row.statusLabel}</span>
                    </td>
                    <td>{row.rewards}</td>
                    <td className="actions">
                      <button type="button" className="btn copy-btn" onClick={() => copyCode(row.code)}>
                        {copied === row.code ? ui.copied : ui.copyCode}
                      </button>
                      <button
                        type="button"
                        className="btn-quiet"
                        aria-expanded={expanded}
                        aria-controls={`sources-${row.code}`}
                        onClick={() => setOpen(expanded ? null : row.code)}
                      >
                        {ui.source}
                      </button>
                      <div id={`sources-${row.code}`} hidden={!expanded}>
                        <p>
                          <a href={row.record?.sourceUrl} rel="noopener noreferrer">
                            {ui.sourceReport}
                          </a>
                        </p>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
