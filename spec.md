# FiberTest Pro

## Current State
- Projects dashboard with create, status toggle, and open project
- ProjectDetail tabs: Tubes & Colors, Loss dB, OTDR, VFL, General Tests, Photos, Evidence of Completion
- Backend has full CRUD (create/update/delete) for all record types
- Frontend only supports adding new records, no editing of existing ones
- Dashboard shows all projects with no status filter

## Requested Changes (Diff)

### Add
- Dashboard status filter tabs/buttons: All | Active | Completed — filters the project grid
- Edit capability for each record type: LossTest, OTDRRecord, VFLRecord, GeneralTest, TubeRecord
  - Each row/card in tab tables gets an Edit button that opens a pre-filled dialog
  - On save, calls the corresponding updateX backend function

### Modify
- Dashboard projects section: add filter controls above the project grid
- Each test tab (LossTab, OTDRTab, VFLTab, GeneralTestsTab, TubesTab): add an Edit button per row that opens a pre-filled form dialog

### Remove
- Nothing removed

## Implementation Plan
1. Dashboard.tsx: Add status filter state ("all" | "active" | "completed"), render filter tabs above the grid, filter `projects` array before rendering
2. LossTab.tsx: Add edit dialog state, populate with selected record, call `actor.updateLossTest` on save
3. OTDRTab.tsx: Same pattern, call `actor.updateOtdrRecord`
4. VFLTab.tsx: Same pattern, call `actor.updateVflRecord`
5. GeneralTestsTab.tsx: Same pattern, call `actor.updateGeneralTest`
6. TubesTab.tsx: Same pattern, call `actor.updateTubeRecord`
