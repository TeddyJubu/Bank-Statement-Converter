import { useState, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Upload, FileText, X, Loader2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { Transaction, extractTransactions } from "@/lib/gemini";
import { SAMPLE_TRANSACTIONS } from "@/lib/sample-data";

interface UploadStepProps {
  onExtracted: (transactions: Transaction[]) => void;
}

export function UploadStep({ onExtracted }: UploadStepProps) {
  const { toast } = useToast();
  const [files, setFiles] = useState<File[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [progressText, setProgressText] = useState("");
  const [progressValue, setProgressValue] = useState(0);
  const [showApiKeyInput, setShowApiKeyInput] = useState(false);
  const [apiKey, setApiKey] = useState(() => localStorage.getItem("gemini_api_key") || "");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addFiles = (newFiles: FileList | File[]) => {
    const valid: File[] = [];
    for (const f of Array.from(newFiles)) {
      if (f.type !== "application/pdf") {
        toast({ title: "Skipped", description: `${f.name} is not a PDF.`, variant: "destructive" });
        continue;
      }
      if (f.size > 20 * 1024 * 1024) {
        toast({ title: "Skipped", description: `${f.name} exceeds 20 MB.`, variant: "destructive" });
        continue;
      }
      valid.push(f);
    }
    if (valid.length === 0) return;
    setFiles((prev) => {
      const existing = new Set(prev.map((p) => p.name));
      return [...prev, ...valid.filter((f) => !existing.has(f.name))];
    });
  };

  const removeFile = (name: string) => setFiles((prev) => prev.filter((f) => f.name !== name));

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
  }, []);

  const processFiles = async () => {
    const key = apiKey.trim() || localStorage.getItem("gemini_api_key")?.trim() || "";
    if (!key) {
      setShowApiKeyInput(true);
      return;
    }
    localStorage.setItem("gemini_api_key", key);
    if (files.length === 0) return;

    setProcessing(true);
    setProgressValue(0);
    const all: Transaction[] = [];

    try {
      for (let i = 0; i < files.length; i++) {
        setProgressText(`Processing ${files[i].name}…`);
        setProgressValue(Math.round((i / files.length) * 100));
        const buffer = await files[i].arrayBuffer();
        const base64 = btoa(new Uint8Array(buffer).reduce((d, b) => d + String.fromCharCode(b), ""));
        const result = await extractTransactions(key, base64);
        all.push(...result);
      }
      setProgressValue(100);
      toast({ title: "Done!", description: `Extracted ${all.length} transactions.` });
      onExtracted(all);
    } catch (err: any) {
      toast({ title: "Error", description: err.message || "Something went wrong.", variant: "destructive" });
    } finally {
      setProcessing(false);
      setProgressText("");
    }
  };

  return (
    <div className="mx-auto max-w-xl animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        onClick={() => !processing && fileInputRef.current?.click()}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-16 transition-all duration-200 ${
          dragOver
            ? "border-primary bg-accent scale-[1.01]"
            : "border-border hover:border-primary/40 hover:bg-accent/30"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf"
          multiple
          className="hidden"
          onChange={(e) => { if (e.target.files?.length) addFiles(e.target.files); e.target.value = ""; }}
        />
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
          <Upload className="h-8 w-8 text-primary" />
        </div>
        <p className="text-lg font-medium text-foreground">
          Drop your PDF bank statements here
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          or click to browse · up to 20 MB each
        </p>
      </div>

      {/* File chips */}
      {files.length > 0 && !processing && (
        <div className="mt-5 space-y-2">
          {files.map((f) => (
            <div
              key={f.name}
              className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2.5 text-sm shadow-sm"
            >
              <FileText className="h-4 w-4 shrink-0 text-primary" />
              <span className="flex-1 truncate text-foreground">{f.name}</span>
              <button
                onClick={(e) => { e.stopPropagation(); removeFile(f.name); }}
                className="shrink-0 text-muted-foreground hover:text-destructive transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* API key inline prompt */}
      {showApiKeyInput && (
        <div className="mt-5 animate-in fade-in slide-in-from-top-2 duration-300 rounded-xl border border-border bg-card p-4 shadow-sm">
          <label className="mb-2 block text-sm font-medium text-foreground">
            Enter your Gemini API key to extract transactions
          </label>
          <div className="flex gap-2">
            <input
              type="password"
              placeholder="Paste your API key"
              value={apiKey}
              onChange={(e) => { setApiKey(e.target.value); localStorage.setItem("gemini_api_key", e.target.value); }}
              className="flex-1 rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <Button size="sm" onClick={() => { setShowApiKeyInput(false); processFiles(); }}>
              Continue
            </Button>
          </div>
          <a
            href="https://aistudio.google.com/app/apikey"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-block text-xs text-primary hover:underline"
          >
            Get a free key →
          </a>
        </div>
      )}

      {/* Extract button */}
      {files.length > 0 && !processing && !showApiKeyInput && (
        <Button
          className="mt-5 w-full rounded-xl"
          size="lg"
          onClick={processFiles}
        >
          Extract Transactions
        </Button>
      )}

      {/* Progress */}
      {processing && (
        <div className="mt-5 space-y-3 animate-in fade-in duration-300">
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin text-primary" />
            {progressText}
          </div>
          <Progress value={progressValue} className="h-1.5" />
        </div>
      )}

      {/* Sample data */}
      {files.length === 0 && !processing && (
        <div className="mt-8 text-center">
          <button
            onClick={() => {
              onExtracted(SAMPLE_TRANSACTIONS);
              toast({ title: "Demo loaded", description: "Showing 15 sample transactions." });
            }}
            className="text-sm text-muted-foreground underline-offset-4 hover:text-primary hover:underline transition-colors"
          >
            Or try with sample data →
          </button>
        </div>
      )}
    </div>
  );
}
