export interface Transaction {
  date: string;
  description: string;
  debit: string;
  credit: string;
  balance: string;
}

export async function extractTransactions(
  apiKey: string,
  pdfBase64: string
): Promise<Transaction[]> {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                inlineData: {
                  mimeType: "application/pdf",
                  data: pdfBase64,
                },
              },
              {
                text: `Extract ALL transactions from this bank statement PDF into a JSON array. Each transaction must have these exact fields:
- "date": the transaction date as shown (keep original format)
- "description": the transaction description/narration
- "debit": the debit/withdrawal amount as a string (empty string if none)
- "credit": the credit/deposit amount as a string (empty string if none)
- "balance": the running balance as a string (empty string if not shown)

Return ONLY a valid JSON array, no markdown, no explanation. Example:
[{"date":"01/15/2024","description":"ATM Withdrawal","debit":"200.00","credit":"","balance":"1800.00"}]`,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 65536,
        },
      }),
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || "Failed to call Gemini API");
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "";

  // Extract JSON array from response
  const jsonMatch = text.match(/\[[\s\S]*\]/);
  if (!jsonMatch) {
    throw new Error("Could not parse transactions from Gemini response");
  }

  return JSON.parse(jsonMatch[0]) as Transaction[];
}
