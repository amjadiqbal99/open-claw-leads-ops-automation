import fs from "node:fs";
import { LeadRecord, RawLeadInput } from "../types.js";

function parseLine(line: string): string[] {
  const values: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    if (char === "\"") {
      inQuotes = !inQuotes;
      continue;
    }
    if (char === "," && !inQuotes) {
      values.push(current.trim());
      current = "";
      continue;
    }
    current += char;
  }
  values.push(current.trim());
  return values;
}

export function loadLeadsFromCsv(filePath: string): LeadRecord[] {
  const content = fs.readFileSync(filePath, "utf8").trim();
  const [headerLine, ...rows] = content.split(/\r?\n/);
  const headers = parseLine(headerLine);

  return rows.filter(Boolean).map((row, rowIndex) => {
    const values = parseLine(row);
    const record = headers.reduce<Record<string, string>>((accumulator, header, index) => {
      accumulator[header] = values[index] ?? "";
      return accumulator;
    }, {});

    const rawLead: RawLeadInput = {
      companyName: record.companyName,
      contactName: record.contactName,
      email: record.email,
      website: record.website,
      source: (record.source as LeadRecord["source"]) ?? "csv",
      message: record.message,
      geography: record.geography
    };

    return {
      ...rawLead,
      leadId: record.leadId || `lead-${rowIndex + 1}`,
      receivedAt: record.receivedAt || new Date().toISOString()
    };
  });
}
