# Government schemes catalogue: data coverage and authorized sync

## Current website state
- `data/government-schemes.json` contains 8 curated Central scheme records.
- `government-schemes-india.html` provides search over those local records and navigation links for 28 States and 8 Union Territories.
- The State/UT cards currently open the official myScheme portal. They are not a local state-by-state database.
- The official myScheme homepage reports 5,270+ total listings, including 770+ Central and 4,500+ State/UT listings (checked 14 December 2026). This count is a portal snapshot, not a count of records stored by Global Career Hub.

## Authoritative source and API access
myScheme is operated by the National e-Governance Division with MeitY support. Its FAQ says third-party websites can integrate scheme content through the myScheme API by registering on API Setu to obtain authorized access. Do not use API keys copied from public repositories or unofficial examples.

Official references:
- https://www.myscheme.gov.in/
- https://reports.myscheme.gov.in/faqs
- https://docs.myscheme.in/category/search-versioned-api
- https://docs.myscheme.in/category/schemes-versioned-api
- https://negd.gov.in/our_projects/myscheme/

## Required before a complete automatic catalogue can be enabled
1. Register Global Career Hub on API Setu and request the myScheme API product/access.
2. Store the issued credential as a GitHub Actions secret (never commit it into this repository or frontend code).
3. Confirm the permitted fields, redistribution terms, rate limits, pagination and refresh frequency in the API Setu documentation/approval.
4. Implement a scheduled ingestion job that fetches Central and State/UT records, validates required fields and official detail URLs, deduplicates by stable scheme ID, and preserves source last-updated timestamps.
5. Keep records with unknown/expired application dates as information-only; never infer an open application window. Move records to archive only when an authoritative close/discontinuation signal is present.
6. Run a dry-run and schema checks before publishing updates. If the API fails or credentials are missing, keep the last-known-good dataset unchanged and report the sync as failed.

## Safety and data quality
- Never infer eligibility, benefits, dates or application links.
- Each record must retain its myScheme detail URL, responsible department/official source, source update timestamp, and date checked.
- API access approval and redistribution rights must be confirmed before copying the full catalogue onto GitHub Pages.
- Do not expose personal eligibility profiles or sensitive applicant details in the public website.
