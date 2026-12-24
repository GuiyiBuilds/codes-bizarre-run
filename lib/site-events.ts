import { track } from "./shipsite-events";

/**
 * The site's own measurement, sent through the same first-party helper as the
 * platform's task_start, task_complete, export and page_view events.
 */
export function reportCodeListUse(codeCount: number): void {
  track("code_list_use", { code_count: codeCount }, { path: "/" });
}

export function reportCodeCopy(code: string): void {
  track("code_copy", { code }, { path: "/" });
}

export function reportGameLinkOpen(href: string): void {
  track("game_link_open", { href });
}
