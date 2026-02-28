import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Download,
  Copy,
  CheckCircle2,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Search,
} from "lucide-react";
import { Transaction } from "@/lib/gemini";
import { downloadCSV, downloadExcel, copyForGoogleSheets } from "@/lib/export";
import { useToast } from "@/hooks/use-toast";

type SortKey = "date" | "description" | "debit" | "credit" | "balance";
type SortDir = "asc" | "desc";
type TypeFilter = "all" | "debit" | "credit";

interface Props {
  transactions: Transaction[];
  onUpdateCell: (row: number, col: keyof Transaction, value: string) => void;
  onReset: () => void;
}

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

export default function TransactionsTable({ transactions, onUpdateCell, onReset }: Props) {
  const { toast } = useToast();
  const [editingCell, setEditingCell] = useState<{ row: number; col: keyof Transaction } | null>(null);
  const [sortKey, setSortKey] = useState<SortKey | null>(null);
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  const filtered = useMemo(() => {
    let rows = transactions.map((t, i) => ({ ...t, _origIdx: i }));

    // Type filter
    if (typeFilter === "debit") rows = rows.filter((r) => r.debit && r.debit !== "—");
    if (typeFilter === "credit") rows = rows.filter((r) => r.credit && r.credit !== "—");

    // Search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      rows = rows.filter(
        (r) =>
          r.date.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          r.debit.toLowerCase().includes(q) ||
          r.credit.toLowerCase().includes(q) ||
          r.balance.toLowerCase().includes(q)
      );
    }

    // Sort
    if (sortKey) {
      rows.sort((a, b) => {
        let cmp: number;
        if (sortKey === "debit" || sortKey === "credit" || sortKey === "balance") {
          cmp = parseAmount(a[sortKey]) - parseAmount(b[sortKey]);
        } else {
          cmp = a[sortKey].localeCompare(b[sortKey]);
        }
        return sortDir === "asc" ? cmp : -cmp;
      });
    }

    return rows;
  }, [transactions, typeFilter, searchQuery, sortKey, sortDir]);

  const handleCopySheets = () => {
    const text = copyForGoogleSheets(transactions);
    navigator.clipboard.writeText(text);
    toast({ title: "Copied!", description: "Paste into Google Sheets with Ctrl+V." });
  };

  const SortIcon = ({ col }: { col: SortKey }) => {
    if (sortKey !== col) return <ArrowUpDown className="ml-1 inline h-3 w-3 opacity-40" />;
    return sortDir === "asc" ? (
      <ArrowUp className="ml-1 inline h-3 w-3 text-primary" />
    ) : (
      <ArrowDown className="ml-1 inline h-3 w-3 text-primary" />
    );
  };

  return (
    <>
      {/* Toolbar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <CheckCircle2 className="h-4 w-4 text-green-600" />
          {filtered.length} of {transactions.length} transactions
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => downloadCSV(transactions)}>
            <Download className="mr-1.5 h-3.5 w-3.5" /> CSV
          </Button>
          <Button variant="outline" size="sm" onClick={() => downloadExcel(transactions)}>
            <Download className="mr-1.5 h-3.5 w-3.5" /> Excel
          </Button>
          <Button variant="outline" size="sm" onClick={handleCopySheets}>
            <Copy className="mr-1.5 h-3.5 w-3.5" /> Google Sheets
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search transactions…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-9"
          />
        </div>
        <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v as TypeFilter)}>
          <SelectTrigger className="w-[140px] h-9">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All types</SelectItem>
            <SelectItem value="debit">Debits only</SelectItem>
            <SelectItem value="credit">Credits only</SelectItem>
          </SelectContent>
        </Select>
        {(searchQuery || typeFilter !== "all" || sortKey) && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearchQuery("");
              setTypeFilter("all");
              setSortKey(null);
            }}
            className="text-xs text-muted-foreground"
          >
            Clear filters
          </Button>
        )}
      </div>

      {/* Table */}
      <Card>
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
                    No transactions match your filters
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((t, idx) => (
                  <TableRow key={t._origIdx}>
                    <TableCell className="text-center text-xs text-muted-foreground">
                      {idx + 1}
                    </TableCell>
                    {columns.map((c) => (
                      <TableCell
                        key={c.key}
                        className="cursor-pointer hover:bg-accent/50"
                        onClick={() => setEditingCell({ row: t._origIdx, col: c.key })}
                      >
                        {editingCell?.row === t._origIdx && editingCell.col === c.key ? (
                          <Input
                            autoFocus
                            defaultValue={t[c.key]}
                            className="h-7 border-primary text-sm"
                            onBlur={(e) => {
                              onUpdateCell(t._origIdx, c.key, e.target.value);
                              setEditingCell(null);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                onUpdateCell(t._origIdx, c.key, (e.target as HTMLInputElement).value);
                                setEditingCell(null);
                              }
                              if (e.key === "Escape") setEditingCell(null);
                            }}
                          />
                        ) : (
                          <span
                            className={
                              c.key === "debit"
                                ? "text-destructive"
                                : c.key === "credit"
                                ? "text-green-600"
                                : ""
                            }
                          >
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
                  ${filtered.reduce((sum, t) => sum + parseAmount(t.debit), 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </TableCell>
                <TableCell className="font-semibold text-green-600">
                  ${filtered.reduce((sum, t) => sum + parseAmount(t.credit), 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </TableCell>
                <TableCell className={`font-semibold ${filtered.reduce((sum, t) => sum + parseAmount(t.credit) - parseAmount(t.debit), 0) >= 0 ? "text-green-600" : "text-destructive"}`}>
                  ${filtered.reduce((sum, t) => sum + parseAmount(t.credit) - parseAmount(t.debit), 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </div>
      </Card>

      <div className="mt-6 flex gap-3">
        <Button variant="outline" onClick={onReset}>
          Convert Another Statement
        </Button>
      </div>
    </>
  );
}
