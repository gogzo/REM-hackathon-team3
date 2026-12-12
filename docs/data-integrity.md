# Data integrity note

**Every figure in this portal is demo data.**

The categories' historical returns, the projects, their invested amounts, target and actual returns, the progress percentages, the project updates and the investor plans were written for the demonstration (most of them follow the client's brief and video). They are not REM's real results and must not be shown to real investors as such. While `PORTAL_DEMO=true` the portal says so everywhere: the "ДЕМО" chip above each page title, the footer ("All figures are demo data"), the methodology on the Analytics screen and the "(demo data)" on the figure tags. `PORTAL_DEMO=false` removes every one of them, so switch it off only once the figures are real (see below).

## How the figures are labelled

Every performance number carries one of four tags:

| Tag | Meaning |
|---|---|
| **Historical** | A category's past average return. Past results do not guarantee future results. |
| **Target** | What an active project aims for. Not a promise. |
| **Simulated** | Calculated from the investor's own allocation and the historical returns. |
| **Actual** | The realised return of a completed project. |

Next to the figures the portal shows the disclaimer that past returns do not guarantee future results, and says that diversification *reduces* risk; it never says it eliminates it.

## Calculation methodology (current, simplified)

- Amount per category: `floor(capital × percent / 100)`.
- Contribution of a category: `percent × historical_return / 100`.
- Simulated weighted return of a plan: `Σ(percent × historical_return) / Σ percent`, rounded to one decimal. Example: 200.000 € split 35/35/20/10 over renovation (28.6%), construction (31.5%), rental (18.4%) and furnishing (24.8%) gives 27.195 → **+27.2%**.
- "Realised profit" on completed projects: `Σ invested × actual_return / 100` over completed projects (demo total 276.400 €).

This is a weighted average of past category returns. It ignores fees, taxes, timing, inflation, compounding, the length of each project and the chance of loss.

## Before going live

1. **Verified data.** Replace every category return and project figure with numbers from REM's records, with the period and source for each. Remove the demo seeders from the deployment process.
2. **Methodology.** Agree on how historical returns are measured (period, net or gross of fees, annualised or per project) and document it on the Analytics screen ("How is this calculated?").
3. **REM approval.** REM management, and a legal or compliance adviser, should approve the wording, the disclaimers and the figures before real investors see them.
4. **Then** set `PORTAL_DEMO=false`.

The portal never moves money. A plan is an expression of interest that REM reviews; it is not an order or a contract.
