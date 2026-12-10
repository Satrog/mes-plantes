export type CloudSyncModule = typeof import('./cloudSync')

let cloudSyncPromise: Promise<CloudSyncModule> | null = null

/**
 * Lazily loads Firebase Auth/Firestore sync module on demand so the 636 KB
 * Firebase SDK is never parsed or executed on the initial synchronous render.
 */
export function loadCloudSync(): Promise<CloudSyncModule> {
  if (!cloudSyncPromise) {
    cloudSyncPromise = import('./cloudSync').catch((err) => {
      cloudSyncPromise = null
      throw err
    })
  }
  return cloudSyncPromise
}
