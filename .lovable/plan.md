

# Bank Statement to Excel Converter

## Overview
A no-login tool where accountants upload a PDF bank statement, it extracts transactions using Google Gemini (user's own API key), and exports to CSV, Excel, or Google Sheets.

## Pages & Flow

### 1. Landing Page
- Clear headline: "Convert Bank Statements to Excel in Seconds"
- Value prop for accountants/bookkeepers
- CTA button → goes to converter page

### 2. Converter Page
- **API Key Input** — User pastes their Google Gemini API key (stored in localStorage, with show/hide toggle)
- **PDF Upload Area** — Drag-and-drop or click-to-upload zone (accepts PDF files up to 20MB)
- **Processing View** — Loading spinner with progress text while Gemini processes the PDF
- **Results Table** — Parsed transactions displayed in a clean table with columns: Date, Description, Debit, Credit, Balance
- **Edit Capability** — Inline editing of any cell before export (fix OCR errors)
- **Export Buttons** — Three options:
  - Download as CSV
  - Download as Excel (.xlsx)
  - Copy as Google Sheets-compatible format (tab-separated for paste)

## Technical Approach
- PDF is read client-side and sent as base64 to Google Gemini API directly from the browser (no backend needed since user provides their own key)
- Gemini extracts structured transaction data (date, description, amounts)
- For Excel export, use the `xlsx` library
- All processing happens client-side — no data leaves the user's browser except to Gemini

## Design
- Clean, professional design suited for finance professionals
- White/light theme with subtle blue accents
- Responsive layout for desktop and tablet use

