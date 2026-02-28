import { useState, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import {
  Eye,
  EyeOff,
  Upload,
  FileText,
  Download,
  Copy,
  ArrowLeft,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Transaction, extractTransactions } from "@/lib/gemini";
import { downloadCSV, downloadExcel, copyForGoogleSheets } from "@/lib/export";
import { SAMPLE_TRANSACTIONS } from "@/lib/sample-data";

const ConverterPage = () => {
  const { toast } = useToast();

  // API Key
  const [apiKey, setApiKey] = useState(() => localStorage.getItem("gemini_api_key") || "");
  const [showKey, setShowKey] = useState(false);

  // File
  const [file, setFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Processing
  const [processing, setProcessing] = useState(false);
  const [progressText, setProgressText] = useState("");

  // Results
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [editingCell, setEditingCell] = useState<{ row: number; col: keyof Transaction } | null>(null);

  const saveApiKey = (key: string) => {
    setApiKey(key);
    localStorage.setItem("gemini_api_key", key);
  };

  const handleFile = (f: File) => {
    if (f.type !== "application/pdf") {
      toast({ title: "Invalid file", description: "Please upload a PDF file.", variant: "destructive" });
      return;
    }
    if (f.size > 20 * 1024 * 1024) {
      toast({ title: "File too large", description: "Maximum file size is 20MB.", variant: "destructive" });
      return;
    }
    setFile(f);
    setTransactions([]);
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  }, []);

  const processFile = async () => {
    if (!apiKey.trim()) {
      toast({ title: "API key required", description: "Enter your Google Gemini API key above.", variant: "destructive" });
      return;
    }
    if (!file) return;

    setProcessing(true);
    setProgressText("Reading PDF…");

    try {
      const buffer = await file.arrayBuffer();
      const base64 = btoa(
        new Uint8Array(buffer).reduce((data, byte) => data + String.fromCharCode(byte), "")
      );

      setProgressText("Sending to Gemini for extraction…");
      const result = await extractTransactions(apiKey, base64);
      setTransactions(result);
      setProgressText("");
      toast({ title: "Done!", description: `Extracted ${result.length} transactions.` });
    } catch (err: any) {
      toast({ title: "Error", description: err.message || "Something went wrong.", variant: "destructive" });
      setProgressText("");
    } finally {
      setProcessing(false);
    }
  };

  const updateCell = (row: number, col: keyof Transaction, value: string) => {
    setTransactions((prev) =>
      prev.map((t, i) => (i === row ? { ...t, [col]: value } : t))
    );
  };

  const handleCopySheets = () => {
    const text = copyForGoogleSheets(transactions);
    navigator.clipboard.writeText(text);
    toast({ title: "Copied!", description: "Paste into Google Sheets with Ctrl+V." });
  };

  const columns: { key: keyof Transaction; label: string }[] = [
    { key: "date", label: "Date" },
    { key: "description", label: "Description" },
    { key: "debit", label: "Debit" },
    { key: "credit", label: "Credit" },
    { key: "balance", label: "Balance" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-5xl px-6 py-8">
        {/* Header */}
        <div className="mb-8 flex items-center gap-3">
          <Link to="/">
            <Button variant="ghost" size="icon" className="rounded-xl">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl">Bank Statement Converter</h1>
            <p className="text-sm text-muted-foreground">Upload a PDF, extract transactions, export anywhere</p>
          </div>
        </div>

        {/* API Key */}
        <Card className="mb-6">
          <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center">
            <label className="shrink-0 text-sm font-medium text-foreground">Gemini API Key</label>
            <div className="relative flex-1">
              <Input
                type={showKey ? "text" : "password"}
                placeholder="Paste your Google Gemini API key"
                value={apiKey}
                onChange={(e) => saveApiKey(e.target.value)}
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <a
              href="https://aistudio.google.com/app/apikey"
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 text-xs text-primary hover:underline"
            >
              Get a free key →
            </a>
          </CardContent>
        </Card>

        {/* Upload */}
        {transactions.length === 0 && (
          <>
            <Card className="mb-6">
              <CardContent className="p-5">
                <div
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={onDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed py-16 transition-colors ${
                    dragOver
                      ? "border-primary bg-accent"
                      : "border-border hover:border-primary/40 hover:bg-accent/50"
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleFile(f);
                    }}
                  />
                  {file ? (
                    <>
                      <FileText className="mb-3 h-10 w-10 text-primary" />
                      <p className="font-medium text-foreground">{file.name}</p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {(file.size / 1024 / 1024).toFixed(1)} MB · Click to change
                      </p>
                    </>
                  ) : (
                    <>
                      <Upload className="mb-3 h-10 w-10 text-muted-foreground" />
                      <p className="font-medium text-foreground">
                        Drop your PDF bank statement here
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">or click to browse · PDF up to 20MB</p>
                    </>
                  )}
                </div>

                {file && !processing && (
                  <Button className="mt-4 w-full rounded-xl" size="lg" onClick={processFile}>
                    Extract Transactions
                  </Button>
                )}

                {processing && (
                  <div className="mt-4 space-y-3">
                    <div className="flex items-center gap-3 text-sm text-muted-foreground">
                      <Loader2 className="h-4 w-4 animate-spin text-primary" />
                      {progressText}
                    </div>
                    <Progress value={undefined} className="h-1.5" />
                  </div>
                )}
              </CardContent>
            </Card>

            <div className="mb-6 flex items-center justify-center">
              <button
                onClick={() => {
                  setTransactions(SAMPLE_TRANSACTIONS);
                  toast({ title: "Demo loaded", description: "Showing 15 sample transactions. Try editing cells and exporting!" });
                }}
                className="text-sm text-muted-foreground underline-offset-4 hover:text-primary hover:underline"
              >
                Or try with sample data →
              </button>
            </div>
          </>
        )}

        {/* Results */}
        {transactions.length > 0 && (
          <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                {transactions.length} transactions extracted · Click any cell to edit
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

            <Card>
              <div className="overflow-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-10 text-center">#</TableHead>
                      {columns.map((c) => (
                        <TableHead key={c.key}>{c.label}</TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {transactions.map((t, rowIdx) => (
                      <TableRow key={rowIdx}>
                        <TableCell className="text-center text-xs text-muted-foreground">
                          {rowIdx + 1}
                        </TableCell>
                        {columns.map((c) => (
                          <TableCell
                            key={c.key}
                            className="cursor-pointer hover:bg-accent/50"
                            onClick={() => setEditingCell({ row: rowIdx, col: c.key })}
                          >
                            {editingCell?.row === rowIdx && editingCell.col === c.key ? (
                              <Input
                                autoFocus
                                defaultValue={t[c.key]}
                                className="h-7 border-primary text-sm"
                                onBlur={(e) => {
                                  updateCell(rowIdx, c.key, e.target.value);
                                  setEditingCell(null);
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") {
                                    updateCell(rowIdx, c.key, (e.target as HTMLInputElement).value);
                                    setEditingCell(null);
                                  }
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
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Card>

            <div className="mt-6 flex gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setTransactions([]);
                  setFile(null);
                }}
              >
                Convert Another Statement
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ConverterPage;
