

## Add Summary Row to Transactions Table

Add a `TableFooter` row at the bottom of the table in `src/components/ReviewStep.tsx` showing total debits, total credits, and net balance (credits - debits).

### Changes

**`src/components/ReviewStep.tsx`**
- Import `TableFooter` from the table UI components
- After `</TableBody>`, add a `<TableFooter>` with a single row containing:
  - Empty cell for `#` column
  - "Total" label in the Description column
  - Summed debit total (red) in Debit column
  - Summed credit total (green) in Credit column
  - Net balance (credits - debits) in Balance column, colored green if positive, red if negative
- Reuse the existing `totals` useMemo (already computes debits/credits)

