import * as XLSX from "xlsx";
import { Transaction } from "./gemini";

function transactionsToRows(transactions: Transaction[]) {
  return transactions.map((t) => ({
    Date: t.date,
    Description: t.description,
    Debit: t.debit,
    Credit: t.credit,
    Balance: t.balance,
  }));
}

export function downloadCSV(transactions: Transaction[], filename = "transactions.csv") {
  const ws = XLSX.utils.json_to_sheet(transactionsToRows(transactions));
  const csv = XLSX.utils.sheet_to_csv(ws);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  downloadBlob(blob, filename);
}

export function downloadExcel(transactions: Transaction[], filename = "transactions.xlsx") {
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(transactionsToRows(transactions));
  XLSX.utils.book_append_sheet(wb, ws, "Transactions");
  XLSX.writeFile(wb, filename);
}

export function copyForGoogleSheets(transactions: Transaction[]): string {
  const header = "Date\tDescription\tDebit\tCredit\tBalance";
  const rows = transactions.map(
    (t) => `${t.date}\t${t.description}\t${t.debit}\t${t.credit}\t${t.balance}`
  );
  return [header, ...rows].join("\n");
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
