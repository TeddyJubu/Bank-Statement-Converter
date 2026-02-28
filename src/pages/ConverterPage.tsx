import { useState, useCallback } from "react";
import { Upload, TableProperties, Download, Settings, Eye, EyeOff } from "lucide-react";
import { Transaction } from "@/lib/gemini";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Stepper } from "@/components/Stepper";
import { UploadStep } from "@/components/UploadStep";
import { ReviewStep } from "@/components/ReviewStep";
import { ExportStep } from "@/components/ExportStep";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const steps = [
  { label: "Upload", icon: <Upload className="h-4 w-4" /> },
  { label: "Review", icon: <TableProperties className="h-4 w-4" /> },
  { label: "Export", icon: <Download className="h-4 w-4" /> },
];

const ConverterPage = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [showKey, setShowKey] = useState(false);
  const [apiKey, setApiKey] = useState(() => localStorage.getItem("gemini_api_key") || "");

  const handleExtracted = useCallback((txns: Transaction[]) => {
    setTransactions(txns);
    setCompletedSteps((prev) => [...new Set([...prev, 0])]);
    setCurrentStep(1);
  }, []);

  const handleReviewNext = useCallback(() => {
    setCompletedSteps((prev) => [...new Set([...prev, 1])]);
    setCurrentStep(2);
  }, []);

  const handleConvertAnother = useCallback(() => {
    setTransactions([]);
    setCompletedSteps([]);
    setCurrentStep(0);
  }, []);

  const updateCell = useCallback((row: number, col: keyof Transaction, value: string) => {
    setTransactions((prev) =>
      prev.map((t, i) => (i === row ? { ...t, [col]: value } : t))
    );
  }, []);

  const handleStepClick = useCallback((step: number) => {
    if (completedSteps.includes(step) || step === currentStep) {
      setCurrentStep(step);
    }
  }, [completedSteps, currentStep]);

  const saveApiKey = (key: string) => {
    setApiKey(key);
    localStorage.setItem("gemini_api_key", key);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-5xl px-6 py-8">
        {/* Header */}
        <div className="mb-2 flex items-center justify-between">
          <div>
            <h1 className="text-2xl">Bank Statement Converter</h1>
            <p className="text-sm text-muted-foreground">
              Convert bank statements to Excel in seconds
            </p>
          </div>
          <div className="flex items-center gap-1">
            {/* API Key gear */}
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-xl">
                  <Settings className="h-5 w-5" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80" align="end">
                <div className="space-y-3">
                  <label className="text-sm font-medium text-foreground">Gemini API Key</label>
                  <div className="relative">
                    <Input
                      type={showKey ? "text" : "password"}
                      placeholder="Paste your API key"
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
                    className="text-xs text-primary hover:underline"
                  >
                    Get a free key →
                  </a>
                </div>
              </PopoverContent>
            </Popover>
            <ThemeToggle />
          </div>
        </div>

        {/* Stepper */}
        <div className="mb-10 mt-6">
          <Stepper
            steps={steps}
            currentStep={currentStep}
            completedSteps={completedSteps}
            onStepClick={handleStepClick}
          />
        </div>

        {/* Step content */}
        {currentStep === 0 && <UploadStep onExtracted={handleExtracted} />}
        {currentStep === 1 && (
          <ReviewStep
            transactions={transactions}
            onUpdateCell={updateCell}
            onNext={handleReviewNext}
          />
        )}
        {currentStep === 2 && (
          <ExportStep
            transactions={transactions}
            onConvertAnother={handleConvertAnother}
          />
        )}
      </div>
    </div>
  );
};

export default ConverterPage;
