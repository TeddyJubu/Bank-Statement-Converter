import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { FileSpreadsheet, Upload, Shield, Zap } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <header className="relative overflow-hidden">
        <div className="absolute right-6 top-6 z-10">
          <ThemeToggle />
        </div>
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/30" />
        <div className="relative mx-auto max-w-5xl px-6 py-24 text-center md:py-36">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-accent px-4 py-1.5 text-sm font-medium text-accent-foreground">
            <FileSpreadsheet className="h-4 w-4" />
            For Accountants & Bookkeepers
          </div>
          <h1 className="mx-auto max-w-3xl text-4xl leading-tight tracking-tight md:text-6xl">
            Convert Bank Statements to Excel in Seconds
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground md:text-xl">
            Upload a PDF bank statement and get clean, editable transaction data. 
            No account needed. Your data never touches our servers.
          </p>
          <Button
            size="lg"
            className="mt-10 h-13 rounded-xl px-8 text-base font-semibold shadow-lg shadow-primary/25 transition-all hover:shadow-xl hover:shadow-primary/30"
            onClick={() => navigate("/convert")}
          >
            Start Converting — Free
          </Button>
        </div>
      </header>

      {/* Features */}
      <section className="mx-auto max-w-5xl px-6 pb-24">
        <div className="grid gap-8 md:grid-cols-3">
          {[
            {
              icon: Upload,
              title: "Upload & Extract",
              desc: "Drag-and-drop your PDF statement. AI reads every transaction — dates, descriptions, amounts.",
            },
            {
              icon: Zap,
              title: "Edit & Export",
              desc: "Review results in a table, fix any errors inline, then download as CSV, Excel, or paste into Google Sheets.",
            },
            {
              icon: Shield,
              title: "Private & Secure",
              desc: "You bring your own Gemini API key. No data stored on our servers — everything processes in your browser.",
            },
          ].map((f) => (
            <div
              key={f.title}
              className="rounded-2xl border bg-card p-8 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="mb-2 text-lg font-semibold text-card-foreground">{f.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 text-center text-sm text-muted-foreground">
        100% client-side · No sign-up required · Your data stays yours
      </footer>
    </div>
  );
};

export default LandingPage;
