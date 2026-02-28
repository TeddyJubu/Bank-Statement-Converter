import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FileSpreadsheet, FileText, Copy } from "lucide-react";
import { Transaction } from "@/lib/gemini";
import { downloadCSV, downloadExcel, copyForGoogleSheets } from "@/lib/export";
import { useToast } from "@/hooks/use-toast";

interface ExportStepProps {
  transactions: Transaction[];
  onConvertAnother: () => void;
}

const exportOptions = [
  {
    label: "Excel (.xlsx)",
    description: "Open in Microsoft Excel, Numbers, or LibreOffice",
    icon: FileSpreadsheet,
    action: "excel" as const,
  },
  {
    label: "CSV",
    description: "Universal format for any spreadsheet app",
    icon: FileText,
    action: "csv" as const,
  },
  {
    label: "Google Sheets",
    description: "Copy to clipboard, then paste into Sheets",
    icon: Copy,
    action: "sheets" as const,
  },
];

export function ExportStep({ transactions, onConvertAnother }: ExportStepProps) {
  const { toast } = useToast();

  const handleExport = (action: "excel" | "csv" | "sheets") => {
    if (action === "excel") {
      downloadExcel(transactions);
      toast({ title: "Downloaded!", description: "Excel file saved." });
    } else if (action === "csv") {
      downloadCSV(transactions);
      toast({ title: "Downloaded!", description: "CSV file saved." });
    } else {
      navigator.clipboard.writeText(copyForGoogleSheets(transactions));
      toast({ title: "Copied!", description: "Paste into Google Sheets with Ctrl+V." });
    }
  };

  return (
    <div className="mx-auto max-w-lg animate-in fade-in slide-in-from-bottom-4 duration-500">
      <p className="mb-6 text-center text-sm text-muted-foreground">
        {transactions.length} transactions ready to export
      </p>

      <div className="space-y-3">
        {exportOptions.map((opt) => (
          <Card
            key={opt.action}
            className="cursor-pointer shadow-sm transition-all hover:shadow-md hover:border-primary/30 active:scale-[0.99]"
            onClick={() => handleExport(opt.action)}
          >
            <CardContent className="flex items-center gap-4 p-5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                <opt.icon className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-foreground">{opt.label}</p>
                <p className="text-sm text-muted-foreground">{opt.description}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-8 text-center">
        <Button variant="outline" className="rounded-xl" onClick={onConvertAnother}>
          Convert Another Statement
        </Button>
      </div>
    </div>
  );
}
