/// <reference types="vite/client" />

interface AppCommitEntry {
  sha: string
  shortSha: string
  author: string
  date: string
  message: string
  url: string
}

declare const __APP_COMMIT_DATE__: string
declare const __APP_COMMIT_SHA__: string
declare const __APP_RECENT_COMMITS__: ReadonlyArray<AppCommitEntry>
declare const __APP_GITHUB_REPO__: string
