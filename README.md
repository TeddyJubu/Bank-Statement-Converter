# Welcome to Bank Statement PDF to Excel converter

## Project info

This is a Bank Statement PDF to Excel converter that uses AI to extract transaction data.

Key Features:
PDF Upload & AI Extraction

Users upload bank statement PDFs
Uses Google's Gemini 2.0 Flash API to intelligently extract transaction data
Extracts: Date, Description, Debit, Credit, and Balance
Multi-Step Workflow

Step 1: Upload PDF → Extract transactions using Gemini AI
Step 2: Review & Edit extracted data in a table (allows manual corrections)
Step 3: Export to multiple formats
Export Options

Excel (.xlsx)
CSV (.csv)
Google Sheets (tab-separated copy-paste format)
User Experience

Settings panel to manage Gemini API key (stored in localStorage)
Editable data table for manual corrections before export
Step-based navigation with completion tracking
Mobile-responsive design
Light/dark mode support
Tech Stack

React + TypeScript for UI
Vite for bundling
shadcn-ui + Tailwind for styling
XLSX library for Excel export
Google Gemini API for AI-powered extraction
Workflow:
User uploads PDF → Gemini AI extracts transactions → User reviews/edits data → Export to Excel/CSV/Sheets

This is a practical utility tool designed to automate the tedious task of manually transcribing bank statements!

**URL**: https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)
