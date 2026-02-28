import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import {
  Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { ArrowUpDown, ArrowUp, ArrowDown, Search } from "lucide-react";
import { Transaction } from "@/lib/gemini";

type SortKey = "date" | "description" | "debit" | "credit" | "balance";
type SortDir = "asc" | "desc";

const columns: { key: SortKey; label: string }[] = [
  { key: "date", label: "Date" },
  { key: "description", label: "Description" },
  { key: "debit", label: "Debit" },
  { key: "credit", label: "Credit" },
  { key: "balance", label: "Balance" },
];

const parseAmount = (v: string): number => {
  const n = parseFloat(v.replace(/[^0-9.\-]/g, ""));
  return isNaN(n) ? 0 : n;
};

interface ReviewStepProps {
  transactions: Transaction[];
  onUpdateCell: (row: number, col: keyof Transaction, value: string) => void;
  onNext: () => void;
}

export function ReviewStep({ transactions, onUpdateCell, onNext }: ReviewStepProps) {
  const [editingCell, setEditingCell] = useState<{ row: number; col: keyof Transaction } | null>(null);
  const [sortKey, setSortKey] = useState<SortKey | null>(null);
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [searchQuery, setSearchQuery] = useState("");
  const [hasEdited, setHasEdited] = useState(false);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("asc"); }
  };

  const totals = useMemo(() => {
    let debits = 0, credits = 0;
    transactions.forEach((t) => {
      debits += parseAmount(t.debit);
      credits += parseAmount(t.credit);
    });
    return { debits, credits, count: transactions.length };
  }, [transactions]);

  const filtered = useMemo(() => {
    let rows = transactions.map((t, i) => ({ ...t, _origIdx: i }));
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      rows = rows.filter((r) =>
        r.date.toLowerCase().includes(q) || r.description.toLowerCase().includes(q) ||
        r.debit.toLowerCase().includes(q) || r.credit.toLowerCase().includes(q) ||
        r.balance.toLowerCase().includes(q)
      );
    }
    if (sortKey) {
      rows.sort((a, b) => {
        const cmp = (sortKey === "debit" || sortKey === "credit" || sortKey === "balance")
          ? parseAmount(a[sortKey]) - parseAmount(b[sortKey])
          : a[sortKey].localeCompare(b[sortKey]);
        return sortDir === "asc" ? cmp : -cmp;
      });
    }
    return rows;
  }, [transactions, searchQuery, sortKey, sortDir]);

  const SortIcon = ({ col }: { col: SortKey }) => {
    if (sortKey !== col) return <ArrowUpDown className="ml-1 inline h-3 w-3 opacity-40" />;
    return sortDir === "asc"
      ? <ArrowUp className="ml-1 inline h-3 w-3 text-primary" />
      : <ArrowDown className="ml-1 inline h-3 w-3 text-primary" />;
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Summary bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <span className="font-medium text-foreground">{totals.count} transactions</span>
          <span>·</span>
          <span className="text-destructive">${totals.debits.toLocaleString(undefined, { minimumFractionDigits: 2 })} debits</span>
          <span>·</span>
          <span className="text-green-600">${totals.credits.toLocaleString(undefined, { minimumFractionDigits: 2 })} credits</span>
        </div>
        <div className="relative min-w-[200px] max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-9"
          />
        </div>
      </div>

      {/* Edit hint */}
      {!hasEdited && (
        <p className="mb-3 text-xs text-muted-foreground animate-in fade-in duration-500">
          💡 Click any cell to edit it
        </p>
      )}

      {/* Table */}
      <Card className="shadow-sm">
        <div className="overflow-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10 text-center">#</TableHead>
                {columns.map((c) => (
                  <TableHead
                    key={c.key}
                    className="cursor-pointer select-none hover:text-foreground"
                    onClick={() => toggleSort(c.key)}
                  >
                    {c.label}
                    <SortIcon col={c.key} />
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                    No transactions match your search
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((t, idx) => (
                  <TableRow key={t._origIdx}>
                    <TableCell className="text-center text-xs text-muted-foreground">{idx + 1}</TableCell>
                    {columns.map((c) => (
                      <TableCell
                        key={c.key}
                        className="cursor-pointer hover:bg-accent/50"
                        onClick={() => { setEditingCell({ row: t._origIdx, col: c.key }); setHasEdited(true); }}
                      >
                        {editingCell?.row === t._origIdx && editingCell.col === c.key ? (
                          <Input
                            autoFocus
                            defaultValue={t[c.key]}
                            className="h-7 border-primary text-sm"
                            onBlur={(e) => { onUpdateCell(t._origIdx, c.key, e.target.value); setEditingCell(null); }}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") { onUpdateCell(t._origIdx, c.key, (e.target as HTMLInputElement).value); setEditingCell(null); }
                              if (e.key === "Escape") setEditingCell(null);
                            }}
                          />
                        ) : (
                          <span className={c.key === "debit" ? "text-destructive" : c.key === "credit" ? "text-green-600" : ""}>
                            {t[c.key] || "—"}
                          </span>
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              )}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell />
                <TableCell className="font-semibold">Total</TableCell>
                <TableCell />
                <TableCell className="font-semibold text-destructive">
                  ${totals.debits.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </TableCell>
                <TableCell className="font-semibold text-green-600">
                  ${totals.credits.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </TableCell>
                <TableCell className={`font-semibold ${totals.credits - totals.debits >= 0 ? "text-green-600" : "text-destructive"}`}>
                  ${(totals.credits - totals.debits).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </div>
      </Card>

      <div className="mt-6 flex justify-end">
        <Button size="lg" className="rounded-xl" onClick={onNext}>
          Continue to Export
        </Button>
      </div>
    </div>
  );
}
