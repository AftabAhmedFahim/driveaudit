// Google Drive API helpers
// All calls use the user's access token — we never store file content

const DRIVE_API = 'https://www.googleapis.com/drive/v3'
const PAGE_SIZE = 1000

export async function fetchAllFileMetadata(accessToken) {
  let files = []
  let pageToken = null

  do {
    const params = new URLSearchParams({
      pageSize: PAGE_SIZE,
      fields: 'nextPageToken,files(id,name,size,mimeType,modifiedTime,md5Checksum,parents,trashed,capabilities(canTrash),ownedByMe)',
      // Exclude "Shared with me": scan only files owned by the connected account.
      q: "trashed=false and 'me' in owners",
      ...(pageToken && { pageToken }),
    })

    const res = await fetch(`${DRIVE_API}/files?${params}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    })

    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.error?.message || 'Drive API error')
    }

    const data = await res.json()
    files = files.concat(data.files || [])
    pageToken = data.nextPageToken
  } while (pageToken)

  // Safety guard in case any non-owned file slips through from API edge cases.
  return files.filter(f => f.ownedByMe && f.size && parseInt(f.size) > 0)
}

export function canTrashFile(file) {
  if (!file) return false
  if (typeof file?.capabilities?.canTrash === 'boolean') return file.capabilities.canTrash
  return true
}

function getDriveErrorMessage(status, errBody) {
  const message = errBody?.error?.message
  const reason = errBody?.error?.errors?.[0]?.reason

  if (reason === 'insufficientFilePermissions') {
    return 'You do not have permission to trash this file (it may be shared or read-only).'
  }

  if (
    reason === 'insufficientPermissions' ||
    /insufficient authentication scopes/i.test(message || '')
  ) {
    return 'Drive permission scope is outdated. Reconnect this Drive account, then scan again.'
  }

  if (status === 401) {
    return 'Drive access expired. Reconnect this account and try again.'
  }

  return message || `Failed to trash file (${status})`
}

export async function fetchDriveUserInfo(accessToken) {
  const res = await fetch(`${DRIVE_API}/about?fields=user,storageQuota`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  if (!res.ok) throw new Error('Failed to fetch Drive info')
  return res.json()
}

export async function trashFile(accessToken, fileId) {
  const params = new URLSearchParams({
    supportsAllDrives: 'true',
    fields: 'id,trashed',
  })

  const res = await fetch(`${DRIVE_API}/files/${fileId}?${params}`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ trashed: true }),
  })

  if (!res.ok) {
    // Try to parse error body, fall back to status text
    let errorBody = null
    try {
      errorBody = await res.json()
    } catch {
      // Ignore JSON parsing errors for empty or non-JSON error responses
    }
    throw new Error(getDriveErrorMessage(res.status, errorBody))
  }

  // Google returns 200 with the updated file object OR an empty body.
  // Safely handle both — never call res.json() unconditionally.
  const text = await res.text()
  return text ? JSON.parse(text) : { trashed: true }
}

export function analyzeFiles(files) {
  // 1. Find duplicates by md5Checksum (within a single drive)
  const checksumMap = {}
  files.forEach(f => {
    if (!f.md5Checksum) return
    if (!checksumMap[f.md5Checksum]) checksumMap[f.md5Checksum] = []
    checksumMap[f.md5Checksum].push(f)
  })

  const duplicateGroups = Object.values(checksumMap).filter(g => g.length > 1)
  const duplicates = duplicateGroups.flat()

  // 2. Find old files (not modified in 2+ years)
  const twoYearsAgo = new Date()
  twoYearsAgo.setFullYear(twoYearsAgo.getFullYear() - 2)
  const oldFiles = files.filter(f =>
    new Date(f.modifiedTime) < twoYearsAgo && !duplicates.find(d => d.id === f.id)
  )

  // 3. Find large files (>100MB) that aren't already flagged
  const flaggedIds = new Set([...duplicates, ...oldFiles].map(f => f.id))
  const largeFiles = files
    .filter(f => parseInt(f.size) > 100 * 1024 * 1024 && !flaggedIds.has(f.id))
    .sort((a, b) => parseInt(b.size) - parseInt(a.size))
    .slice(0, 20)

  // 4. Total reclaimable (keep one copy of duplicates)
  const reclaimableBytes = duplicateGroups.reduce((sum, group) => {
    const sizes = group.map(f => parseInt(f.size)).sort((a, b) => b - a)
    return sum + sizes.slice(1).reduce((s, v) => s + v, 0)
  }, 0)

  const totalWasteBytes = reclaimableBytes +
    oldFiles.reduce((s, f) => s + parseInt(f.size), 0) +
    largeFiles.reduce((s, f) => s + parseInt(f.size), 0)

  return { duplicates, duplicateGroups, oldFiles, largeFiles, reclaimableBytes, totalWasteBytes }
}

/**
 * Cross-drive duplicate detection.
 * Takes an array of scan results from multiple drives and finds files
 * that exist identically (same MD5) across two or more different accounts.
 *
 * @param {Array} driveResults - Array of { driveId, accountEmail, files, ... }
 * @returns {Array} crossDriveDuplicateGroups - groups of files sharing an MD5 across drives
 */
export function findCrossDriveDuplicates(driveResults) {
  if (!driveResults || driveResults.length < 2) return []

  // Build a global map: md5 -> [{ ...file, driveId, accountEmail }]
  const globalChecksumMap = {}

  driveResults.forEach(result => {
    if (!result?.files) return
    result.files.forEach(f => {
      if (!f.md5Checksum) return
      if (!globalChecksumMap[f.md5Checksum]) globalChecksumMap[f.md5Checksum] = []
      globalChecksumMap[f.md5Checksum].push({
        ...f,
        driveId: result.driveId,
        accountEmail: result.accountEmail,
      })
    })
  })

  // Keep only groups where files span at least 2 different drives
  return Object.entries(globalChecksumMap)
    .filter(([, files]) => {
      const driveIds = new Set(files.map(f => f.driveId))
      return driveIds.size >= 2
    })
    .map(([md5, files]) => ({
      md5,
      files,
      // Reclaimable = all copies minus one (keep the most recently modified)
      reclaimableBytes: files
        .sort((a, b) => new Date(b.modifiedTime) - new Date(a.modifiedTime))
        .slice(1)
        .reduce((s, f) => s + parseInt(f.size || 0), 0),
    }))
    .sort((a, b) => b.reclaimableBytes - a.reclaimableBytes) // biggest savings first
}
