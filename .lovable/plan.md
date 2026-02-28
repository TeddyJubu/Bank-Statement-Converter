

# Batch PDF Upload Support

## Changes

### 1. Update ConverterPage state and UI (`src/pages/ConverterPage.tsx`)
- Change `file` state from single `File | null` to `files: File[]`
- Update drop zone to accept multiple files (`multiple` attribute on input)
- Show list of selected files with names/sizes and ability to remove individual files
- Update `handleFile` to append files (deduplicate by name)
- Process all files sequentially in `processFile`: loop through each PDF, call Gemini for each, merge all resulting transactions into one array
- Show per-file progress: "Processing file 2 of 5: statement-feb.pdf…"
- Add a progress indicator showing completed/total files

### 2. Update drag-and-drop handling
- `onDrop` collects all dropped files, filters to PDFs, appends to list
- File input gets `multiple` attribute
- Drop zone shows file count when multiple selected: "3 files selected (4.2 MB total)"

### 3. Results merging
- All extracted transactions from all files are concatenated into the single `transactions` array
- Toast shows total: "Extracted 47 transactions from 3 files"
- Export works unchanged since it already operates on the full transactions array

