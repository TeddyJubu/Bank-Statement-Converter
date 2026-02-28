import { Transaction } from "./gemini";

export const SAMPLE_TRANSACTIONS: Transaction[] = [
  { date: "01/02/2024", description: "Opening Balance", debit: "", credit: "", balance: "12,450.00" },
  { date: "01/03/2024", description: "ACH Deposit - Payroll ABC Corp", debit: "", credit: "4,250.00", balance: "16,700.00" },
  { date: "01/05/2024", description: "Check #1042 - Office Rent", debit: "2,800.00", credit: "", balance: "13,900.00" },
  { date: "01/07/2024", description: "Wire Transfer - Client Invoice #389", debit: "", credit: "8,500.00", balance: "22,400.00" },
  { date: "01/08/2024", description: "POS Purchase - Staples Office Supplies", debit: "156.32", credit: "", balance: "22,243.68" },
  { date: "01/10/2024", description: "ACH Payment - Xfinity Internet", debit: "89.99", credit: "", balance: "22,153.69" },
  { date: "01/12/2024", description: "Zelle Transfer - John Smith", debit: "350.00", credit: "", balance: "21,803.69" },
  { date: "01/15/2024", description: "ACH Deposit - Payroll ABC Corp", debit: "", credit: "4,250.00", balance: "26,053.69" },
  { date: "01/16/2024", description: "Debit Card - Amazon Web Services", debit: "214.87", credit: "", balance: "25,838.82" },
  { date: "01/18/2024", description: "Check #1043 - Insurance Premium", debit: "1,200.00", credit: "", balance: "24,638.82" },
  { date: "01/20/2024", description: "Wire Transfer - Client Invoice #402", debit: "", credit: "3,750.00", balance: "28,388.82" },
  { date: "01/22/2024", description: "ACH Payment - Electric Utility Co", debit: "287.43", credit: "", balance: "28,101.39" },
  { date: "01/25/2024", description: "POS Purchase - FedEx Shipping", debit: "42.15", credit: "", balance: "28,059.24" },
  { date: "01/28/2024", description: "ACH Deposit - Tax Refund IRS", debit: "", credit: "1,832.00", balance: "29,891.24" },
  { date: "01/31/2024", description: "Monthly Service Fee", debit: "12.00", credit: "", balance: "29,879.24" },
];
