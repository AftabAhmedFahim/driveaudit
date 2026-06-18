import { describe, it, expect } from 'vitest'
import { analyzeFiles, findCrossDriveDuplicates } from './drive'

describe('analyzeFiles', () => {
  it('correctly maps duplicates by md5Checksum', () => {
    const files = [
      { id: '1', name: 'a.txt', size: '100', md5Checksum: 'checksum-1', modifiedTime: '2026-01-01T00:00:00Z' },
      { id: '2', name: 'a_copy.txt', size: '100', md5Checksum: 'checksum-1', modifiedTime: '2026-01-02T00:00:00Z' },
      { id: '3', name: 'unique.txt', size: '200', md5Checksum: 'checksum-2', modifiedTime: '2026-01-03T00:00:00Z' }
    ]

    const result = analyzeFiles(files)
    expect(result.duplicateGroups).toHaveLength(1)
    expect(result.duplicateGroups[0]).toHaveLength(2)
    expect(result.duplicates).toHaveLength(2)
    // Reclaimable = sizes of copies minus the largest (both are 100, so reclaimable is 100)
    expect(result.reclaimableBytes).toBe(100)
  })

  it('identifies old files (not modified in 2+ years) that are not duplicates', () => {
    const files = [
      { id: '1', name: 'old.txt', size: '100', modifiedTime: '2020-01-01T00:00:00Z' },
      { id: '2', name: 'new.txt', size: '200', modifiedTime: new Date().toISOString() }
    ]

    const result = analyzeFiles(files)
    expect(result.oldFiles).toHaveLength(1)
    expect(result.oldFiles[0].id).toBe('1')
  })

  it('identifies large files (>100MB) that are not old or duplicates', () => {
    const largeSize = 101 * 1024 * 1024 // 101 MB
    const files = [
      { id: '1', name: 'large.zip', size: largeSize.toString(), modifiedTime: new Date().toISOString() }
    ]

    const result = analyzeFiles(files)
    expect(result.largeFiles).toHaveLength(1)
    expect(result.largeFiles[0].id).toBe('1')
  })

  it('calculates total waste bytes accurately', () => {
    const largeSize = 101 * 1024 * 1024
    const files = [
      // Duplicate group (waste = 100)
      { id: '1', name: 'dup1', size: '100', md5Checksum: 'c1', modifiedTime: '2026-01-01' },
      { id: '2', name: 'dup2', size: '100', md5Checksum: 'c1', modifiedTime: '2026-01-02' },
      // Old file (waste = 50)
      { id: '3', name: 'old', size: '50', modifiedTime: '2020-01-01' },
      // Large file (waste = 101MB)
      { id: '4', name: 'large', size: largeSize.toString(), modifiedTime: new Date().toISOString() }
    ]

    const result = analyzeFiles(files)
    expect(result.totalWasteBytes).toBe(100 + 50 + largeSize)
  })
})

describe('findCrossDriveDuplicates', () => {
  it('returns empty array if results from less than 2 drives are provided', () => {
    const results = [
      { driveId: 'd1', accountEmail: 'a@gmail.com', files: [] }
    ]
    expect(findCrossDriveDuplicates(results)).toEqual([])
    expect(findCrossDriveDuplicates(null)).toEqual([])
  })

  it('identifies duplicates across different drives', () => {
    const driveResults = [
      {
        driveId: 'd1',
        accountEmail: 'a@gmail.com',
        files: [
          { id: 'f1', name: 'report.pdf', size: '1000', md5Checksum: 'md5-1', modifiedTime: '2026-01-01T00:00:00Z' }
        ]
      },
      {
        driveId: 'd2',
        accountEmail: 'b@gmail.com',
        files: [
          { id: 'f2', name: 'report.pdf', size: '1000', md5Checksum: 'md5-1', modifiedTime: '2026-01-02T00:00:00Z' }
        ]
      }
    ]

    const groups = findCrossDriveDuplicates(driveResults)
    expect(groups).toHaveLength(1)
    expect(groups[0].md5).toBe('md5-1')
    expect(groups[0].files).toHaveLength(2)
    // Reclaimable = all files size minus one (keep most recently modified f2)
    expect(groups[0].reclaimableBytes).toBe(1000)
    // Verify sorting: the most recently modified file (f2) must be kept first
    expect(groups[0].files[0].id).toBe('f2')
  })
})
