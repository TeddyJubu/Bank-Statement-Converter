

## UX Overhaul Plan

### Current UX Problems
1. **Landing page is unnecessary friction** — users just want to convert a statement; the feature cards add no value for returning users
2. **API key input is intimidating** — it's the first thing users see on the converter page, creating anxiety
3. **Too many controls visible at once** in the transactions table (sort, filter, search, export buttons all competing for attention)
4. **No clear visual flow** — steps aren't numbered or guided; user has to figure out the workflow
5. **File list UI is buried** inside the drop zone card, mixing upload and file management
6. **Export options are scattered** — CSV, Excel, Google Sheets buttons all shown equally with no hierarchy

### Design Approach: Guided 3-Step Wizard

Replace the current layout with a clean, progressive disclosure pattern:

```text
┌─────────────────────────────────────┐
│  [Logo]  Bank Statement Converter  [☀]│
├─────────────────────────────────────┤
│                                     │
│   ① Upload  ─── ② Review ─── ③ Export│
│   (active)      (dimmed)     (dimmed)│
│                                     │
│  ┌─────────────────────────────┐    │
│  │                             │    │
│  │   Drop PDF here or browse   │    │
│  │                             │    │
│  └─────────────────────────────┘    │
│                                     │
│  [Try with sample data]             │
│                                     │
└─────────────────────────────────────┘
```

### Implementation Steps

1. **Merge landing + converter into a single page** at `/`
   - Remove the separate landing page route
   - Keep a minimal tagline ("Convert bank statements to Excel in seconds") above the stepper
   - Move feature highlights to a collapsible "How it works" section or remove entirely

2. **Add a 3-step progress stepper component**
   - Step 1: Upload — drop zone + file list
   - Step 2: Review — transactions table with inline editing
   - Step 3: Export — prominent export buttons with descriptions
   - Steps unlock progressively (can't skip ahead)
   - Clicking a completed step lets you go back

3. **Defer API key input** — move it to a collapsible/drawer that appears only when user clicks "Extract" without a key set, or as a small gear icon in the header. Store silently in localStorage. First-time users see a gentle inline prompt only when needed.

4. **Simplify the upload step**
   - Larger, friendlier drop zone with illustration
   - File chips below the drop zone (not inside it)
   - Single prominent "Extract Transactions" button below file chips
   - Remove redundant size/count info clutter

5. **Simplify the review step**
   - Hide filters by default; show a single search bar
   - Sort via column headers only (already exists), remove filter toolbar
   - Add a summary bar: "15 transactions · $2,340 debits · $5,100 credits"
   - Show a subtle "Click any cell to edit" hint that disappears after first edit

6. **Simplify the export step**
   - Show 3 large cards: CSV, Excel, Google Sheets — each with icon + one-line description
   - Add a "Convert Another" button below
   - Remove the toolbar export buttons (moved here)

7. **Visual polish**
   - Softer card shadows, more whitespace
   - Animated step transitions (simple fade/slide)
   - Success animation (checkmark) after extraction completes

### Files to Create/Modify
- **Create** `src/components/Stepper.tsx` — step indicator component
- **Create** `src/components/UploadStep.tsx` — upload UI
- **Create** `src/components/ReviewStep.tsx` — wrapper around simplified TransactionsTable
- **Create** `src/components/ExportStep.tsx` — export cards
- **Create** `src/components/ApiKeyDrawer.tsx` — slide-out API key input
- **Modify** `src/pages/ConverterPage.tsx` — rewrite as stepper-based single page
- **Modify** `src/App.tsx` — route `/` directly to ConverterPage, remove LandingPage route
- **Modify** `src/components/TransactionsTable.tsx` — simplify toolbar, add summary bar, add edit hint
- **Modify** `src/index.css` — add subtle animations for step transitions
- **Delete/deprecate** `src/pages/LandingPage.tsx` and `src/pages/Index.tsx`

