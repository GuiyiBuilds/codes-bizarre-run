"use client";

import { useMemo, useState } from "react";
import data, { type DatasetRecord } from "@/lib/datasets/redeem-codes";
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
  return data.records.filter(({ fields }) => Object.prototype.hasOwnProperty.call(STATUS, fields.status ?? "")).map((record) => {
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
  const [{ query, status, submitted }, setSearch] = useState({
    query: "", status: "all" as Filter, submitted: false,
  });

  function runSearch(query: string, status: Filter, submitted = false) {
    setSearch({ query, status, submitted });
  }

  const [copied, setCopied] = useState<string | null>(null);
  const [copyNote, setCopyNote] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const q = query.trim().toLowerCase();

  const shown = rows.filter((row) => {
    if (status !== "all" && row.status !== status) return false;
    if (!q) return true;
    return `${row.code} ${row.rewards} ${row.statusLabel}`.toLowerCase().includes(q);
  });

  // A completed local lookup can legitimately return no matches.
  const searchState = submitted || q || status !== "all" ? "success" : "idle";

  async function copyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code);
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
    <>
    <div
      className="board"
      id="code-board"
      data-capability="reference-query" data-operation="dataset-query"
      data-capability-run="reference-query"
      data-jtbd-state={shown.length ? searchState : "empty"}
      data-state={searchState}
    >
      <form id="redeem-codes-directory" className="board-controls" role="search" onSubmit={(event) => {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        runSearch(String(fields.get("query") ?? ""), fields.get("status") as Filter, true);
      }}>
        <label className="find" htmlFor="code-query">
          <span>{ui.searchLabel}</span>
          <input
            id="code-query"
            name="query"
            type="search"
            value={query}
            placeholder={ui.searchPlaceholder}
            autoComplete="off"
            onChange={(event) => runSearch(event.target.value, status)}
          />
        </label>
        <label className="status-pick" htmlFor="code-status">
          <span>{ui.statusLabel}</span>
          <select
            id="code-status"
            name="status"
            value={status}
            onChange={(event) => runSearch(query, event.target.value as Filter)}
          >
            <option value="all">{ui.filterAll}</option>
            <option value="working">{ui.filterActive}</option>
            <option value="unconfirmed">{ui.filterDisputed}</option>
            <option value="expired">{ui.filterExpired}</option>
          </select>
        </label>
        <button type="submit" className="btn" data-jtbd-action="run">Search</button>
      </form>
      <p className="copy-status" role="status" aria-live="polite">
        {copyNote}
      </p>
      <div data-jtbd-output="results" data-tool-output={shown.length ? "ready" : "empty"} data-state={searchState}>
        <p role="status" aria-live="polite" className={shown.length ? undefined : "board-empty"}>
          {shown.length
            ? `${submitted ? "Found" : "Showing"} ${shown.length} ${shown.length === 1 ? "code" : "codes"}`
            : q ? ui.emptySearch : ui.emptyView}
        </p>
        {shown.length > 0 && <div className="table-scroll ss-scroll">
          <table className="codes">
            <caption>
              {caption} Directory last updated: <time dateTime={data.observedAt}>
                {new Date(data.observedAt).toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" })}
              </time>
            </caption>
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
        </div>}
      </div>
    </div>
    <div className="ss-grid">
    <section className="band" id="code-updates">
      <h2>What changed since the last check?</h2>
      <p>We can’t confirm any A Bizarre Run code updates without an earlier list to compare. The source check on <time dateTime="2026-12-09">December 9, 2026</time> and the catalog page edit on <time dateTime="2026-12-10">December 10, 2026</time> don’t tell us when a code started or stopped working.</p>
      <p>In the <a href="https://bloxdaily.com/a-bizarre-run/codes/">BloxDaily reports</a>, Bloxodes listed <code>UPDATE3</code> and <code>MIDWEEKUPDATE</code> as working on December 9. Eurogamer listed both as expired on December 5. That disagreement is why both are marked Disputed.</p>
    </section>
    <section className="band" id="next-code">
      <h2>Which code should I try next?</h2>
      <p>For 1 Arrow, 2 Roka and 3K Cash, try <code>UPDATE4</code>. Roblox Den and Bloxodes both reported it working on December 9. If you’ve already used it, compare the rewards for <code>400KLIKES</code> instead.</p>
      <a href="#redeem-codes-directory" onClick={() => {
        runSearch("UPDATE4", "all");
        setOpen(null);
        document.getElementById("code-query")?.focus({ preventScroll: true });
      }}>Search the list for UPDATE4</a>
    </section>
    </div>
    </>
  );
}
