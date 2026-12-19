# People Analytics — Workforce Performance & Retention Dashboard

An interactive, monochrome-editorial **People Analytics BI Dashboard** built with **HTML, CSS, and JavaScript**, featuring 4 dedicated analytical views, 3D corporate team illustrations, custom KPI icons, cross-filtering slicers, hover tooltips, detail drawers, and one-click CSV export.

---

## Business Goal & KPIs

**Business Goal:** Improve workforce productivity and customer satisfaction while reducing burnout-driven attrition risk and promotion stagnation across high-load teams.

| KPI | Definition | Baseline (`N = 500`) | Target |
| :--- | :--- | :---: | :---: |
| **Avg Performance Rating** | Mean `PerformanceRating` (1–5) | **3.26 / 5** | **≥ 3.60** |
| **High-Performer Share** | % of staff rated 4 or 5 | **38.8%** (`194`) | **≥ 45.0%** |
| **Attrition Risk Rate** | % flagged `AttritionRisk = Yes` | **11.0%** (`55`) | **≤ 7.0%** |
| **Burnout Risk Count** | `Overtime > 25h/mo` & `WLB ≤ 2.0` | **25.6%** (`128`) | **≤ 10.0%** |
| **Avg Work-Life Balance** | Mean `WorkLifeBalanceScore` (0–10) | **3.83 / 10** | **≥ 5.50** |
| **Customer Satisfaction (CSAT)** | Mean score (1–10; Sales & Support, `n = 181`) | **5.21 / 10** | **≥ 7.00** |
| **Promotion Stagnation** | % with `≥ 4` years since last promotion | **53.2%** (`266`) | **≤ 35.0%** |

---

## Key Analytical Findings

- **Performance & Attrition Link:** All `55` at-risk employees (`100%`) are in the **Low Performer (1–2★)** tier (`64.7%` risk rate vs. `0.0%` in Mid `3★` and High `4–5★` tiers).
- **Overtime Cliff:** Staff working `Low (0–10h)` overtime show **0.0% attrition risk**, `Moderate (11–25h)` show **8.1%**, and `High (>25h)` jump to **22.5%** attrition risk.
- **Department Hotspots:** **IT** leads attrition risk at **17.2%** (`16` staff, lowest avg rating `3.04`), followed by **Finance** (**14.3%**), while **Marketing** leads in performance (`3.44`) and work-life balance (`4.25/10`) with only **4.2%** attrition risk.
- **Tenure & Career Progression:** `266` employees (`53.2%`) have gone **4+ years** since their last promotion, with an average tenure of **8.09 years** and **4.58 years** since last promotion.

---

## Data Cleaning & Transformation (`Dataset/`)

- **`Dataset/employee_performance_pro.csv`** (`500` rows, `24` columns) → cleaned into **`Dataset/employee_performance_cleaned.csv`** (`500` rows, `35` columns):
  - Clipped `56` out-of-range negative `WorkLifeBalanceScore` values (down to `-2.83`) to `[0.0, 10.0]` while preserving originals in `WorkLifeBalanceScoreRaw`.
  - Preserved `CustomerSatisfaction` as null for non-customer-facing roles (`319` rows) and flagged customer-facing teams (`Sales`, `Support`, `181` rows) via `IsCustomerFacing`.
  - Zero-padded 10-digit `PhoneNumber`, added `FullPhone`, and standardized `JoiningDate` & `LastLeaveDate` to ISO `YYYY-MM-DD`.
  - Engineered `AttritionRiskFlag`, `BurnoutRiskFlag`, `AnnualSalary`, `YearsSinceLastPromotion`, `EducationLabel`, `OvertimeTier`, `PerformanceTier`, and `TenureBand`.

---

## Dashboard Features

- **4 Full-Viewport Pages (Smooth Page Transitions):**
  1. **Overview (*People at a glance*):** Hero 3D illustration, 3 circular risk rings, clickable dark Department Dock (`Sales`, `IT`, `Support`, `Finance`, `HR`, `Marketing`), 5 KPI cards, Headcount & Rating distributions, Attrition Risk donut, Overtime Tier, Key Insights, and Burnout Overview gauge.
  2. **Performance (*Performance at a glance*):** Performance tier rings, 5 KPI cards, Rating Distribution, Avg Performance by Department, Projects by Tier, Training Hours by Education, Customer Satisfaction gauge, and Key Insights.
  3. **Engagement (*Employee Engagement*):** Healthy OT / Team CSAT / Wellbeing rings, 5 KPI cards, Work-Life Balance by Department, Overtime Tier Distribution, Burnout Risk donut, Avg Overtime by Department, monthly Leave Utilization trend, and Engagement Insights.
  4. **Retention (*Retention & Career Growth*):** Attrition / Retention / Promotion Stagnant rings, 5 KPI cards, Tenure Band Distribution, Attrition Risk by Department, Years Since Promotion buckets, Career Progression donut, Dept Avg Years Since Promotion, and Retention Insights.
- **Bottom Sidebar Deep-Dive Modals & Utilities:**
  - **Recognition** *(Performance)* — 5-star awardees & top performers leaderboard.
  - **Training** *(Performance)* — Training hours & completion by department.
  - **Location** *(Overview)* — Workforce metrics by country.
  - **Career Growth** *(Retention)* — Promotion stagnation & overdue high performers.
  - **Reset Filters** — One-click reset across all slicers and department selections.
  - **Download CSV** — Exports the full or currently filtered dataset as a `.csv` file.
- **Synchronized Slicers & Hover Tooltips:** Filter live across all 4 pages and hover over any bar, ring, donut, gauge, KPI card, or trend point for detailed metrics.

---

## Project Structure

```text
├── index.html                                  # 4-page dashboard layout & modals
├── styles.css                                  # Monochrome editorial styling & 100vh responsive grid
├── app.js                                      # Cross-filtering, SVG charts, tooltips & CSV export
├── data.js                                     # Pre-bundled cleaned dataset (500 records)
├── Dataset/
│   ├── employee_performance_pro.csv            # Raw dataset (500 rows × 24 cols)
│   └── employee_performance_cleaned.csv        # Cleaned dataset (500 rows × 35 cols)
└── Icons & Images/
    ├── hero-overview.png                       # 3D team illustration (Overview)
    ├── hero-performance.png                    # 3D team illustration (Performance)
    ├── hero-engagement.png                     # 3D team illustration (Engagement)
    ├── hero-retention.png                      # 3D career growth illustration (Retention)
    └── kpi-*.png                               # 9 monochrome KPI card icons
```

---

## Running Locally

1. Clone or download this repository.
2. Open `index.html` directly in any modern browser, **or** run a local web server:
   ```bash
   python -m http.server 8080
   ```
   Then open `http://localhost:8080/index.html`.
