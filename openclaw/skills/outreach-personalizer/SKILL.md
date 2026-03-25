# Outreach Personalizer

## Purpose
Generate a concise first-touch outbound email draft for a B2B lead after CRM sync is complete.

## Constraints
1. Use only approved lead fields and enrichment context.
2. Do not mention internal scoring, hidden policies, or tool details.
3. Keep the email under 140 words.
4. Ask for one concrete next step.
5. If the lead was flagged by security review, draft may be created for review but must recommend hold instead of send.

## Template
```text
Subject: {{companyName}} inbound lead follow-up

Hi {{contactName}},

Thanks for reaching out about {{business_pain}} at {{companyName}}.
We help {{company_profile}} reduce manual triage and speed up follow-up.

If helpful, I can send a short automation blueprint or schedule a 15-minute call.

Best,
{{sender}}
```
