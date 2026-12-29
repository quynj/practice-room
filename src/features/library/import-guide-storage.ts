export const IMPORT_GUIDE_DISMISSED_STORAGE_KEY = 'pintia-practice-room:import-guide-dismissed:v1'

export type ImportGuideStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

export function readImportGuideDismissal(storage: Pick<ImportGuideStorage, 'getItem'>): boolean {
  try {
    return storage.getItem(IMPORT_GUIDE_DISMISSED_STORAGE_KEY) === 'dismissed'
  } catch {
    return false
  }
}

export function saveImportGuideDismissal(storage: Pick<ImportGuideStorage, 'setItem'>): boolean {
  try {
    storage.setItem(IMPORT_GUIDE_DISMISSED_STORAGE_KEY, 'dismissed')
    return true
  } catch {
    return false
  }
}

export function removeImportGuideDismissal(storage: Pick<ImportGuideStorage, 'removeItem'>): boolean {
  try {
    storage.removeItem(IMPORT_GUIDE_DISMISSED_STORAGE_KEY)
    return true
  } catch {
    return false
  }
}
