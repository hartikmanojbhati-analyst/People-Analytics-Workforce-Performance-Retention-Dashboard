<div align="center">

<img src="Icons%20%26%20Images/hero-overview.png" alt="People Analytics Hero" width="320" />

# People Analytics — Workforce Performance & Retention Dashboard

**An executive, monochrome-editorial HR Analytics BI Dashboard built with HTML, CSS & JavaScript**

[![Dataset](https://img.shields.io/badge/Dataset-500%20Employees-181B20?style=for-the-badge)](Dataset/employee_performance_cleaned.csv)
[![Pages](https://img.shields.io/badge/Dashboard-4%20Interactive%20Views-2B303A?style=for-the-badge)](#-4-page-dashboard-showcase)
[![Stack](https://img.shields.io/badge/Stack-HTML%20%7C%20CSS%20%7C%20JS-4B5563?style=for-the-badge)](#running-locally)
[![Python](https://img.shields.io/badge/ETL-Python%20Pandas-6B7280?style=for-the-badge)](#-data-cleaning--etl-pipeline)

<br />

### 🌐 View the Live Dashboard
Once **GitHub Pages** is enabled (**Repo Settings → Pages → Source: `Deploy from a branch` → `main` / `(root)`**), your live interactive dashboard is available at:

**[👉 Open Live Workforce BI Dashboard](https://hartikmanojbhati-analyst.github.io/People-Analytics-Workforce-Performance-Retention-Dashboard/)**

*(Or run locally in 10 seconds — see [Running Locally](#-running-locally) below.)*

</div>

---

## 🎯 Business Goal & KPI Scorecard

> **Objective:** Lift average employee performance from **3.26 → ≥ 3.60 / 5** and Sales/Support CSAT from **5.21 → ≥ 7.00 / 10**, while reducing attrition risk from **11.0% → ≤ 7.0%** by eliminating excessive overtime and promotion stagnation.

| Icon | KPI | Current Baseline | Target | Status |
| :---: | :--- | :---: | :---: | :---: |
| <img src="Icons%20%26%20Images/kpi-employees.png" width="24" /> | **Total Workforce** | `500` employees | `6` Depts · `6` Countries | ⚪ Active |
| <img src="Icons%20%26%20Images/kpi-star.png" width="24" /> | **Avg Performance Rating** | `3.26 / 5` | `≥ 3.60 / 5` | 🟡 Below Target |
| <img src="Icons%20%26%20Images/kpi-trophy.png" width="24" /> | **High-Performer Share (4–5★)** | `38.8%` (`194`) | `≥ 45.0%` | 🟡 Needs Coaching |
| <img src="Icons%20%26%20Images/kpi-warning.png" width="24" /> | **Attrition Risk Rate** | `11.0%` (`55`) | `≤ 7.0%` | 🔴 Action Needed |
| <img src="Icons%20%26%20Images/kpi-clock.png" width="24" /> | **Burnout Risk (`OT > 25h` & `WLB ≤ 2`)** | `25.6%` (`128`) | `≤ 10.0%` | 🔴 Critical |
| <img src="Icons%20%26%20Images/kpi-balance.png" width="24" /> | **Avg Work-Life Balance** | `3.83 / 10` | `≥ 5.50 / 10` | 🟡 Rebalance Load |
| <img src="Icons%20%26%20Images/kpi-growth.png" width="24" /> | **Promotion Stagnation (`≥ 4 yrs`)** | `53.2%` (`266`) | `≤ 35.0%` | 🔴 Overdue Reviews |
| <img src="Icons%20%26%20Images/kpi-calendar.png" width="24" /> | **Customer Satisfaction (Sales & Support)** | `5.21 / 10` (`n=181`) | `≥ 7.00 / 10` | 🟡 QA & Training |

---

## 📊 4-Page Dashboard Showcase

<table>
  <tr>
    <td width="50%" align="center">
      <img src="Icons%20%26%20Images/hero-overview.png" width="220" /><br />
      <strong>1. Overview — People at a glance</strong><br />
      <sub>3 risk rings, clickable Department Dock, 5 KPI cards, Headcount &amp; Rating distributions, Attrition donut, Overtime Tier, Burnout gauge &amp; Key Insights.</sub>
    </td>
    <td width="50%" align="center">
      <img src="Icons%20%26%20Images/hero-performance.png" width="220" /><br />
      <strong>2. Performance — Performance at a glance</strong><br />
      <sub>Low/Mid/High tier rings, 5 KPI cards, Rating distribution, Dept performance bars, Projects by Tier, Training by Education &amp; CSAT semi-circle gauge.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="Icons%20%26%20Images/hero-engagement.png" width="220" /><br />
      <strong>3. Engagement — Employee Engagement</strong><br />
      <sub>Healthy OT / Team CSAT / Wellbeing rings, WLB by Dept, Overtime Tier distribution, Burnout donut, Avg Overtime by Dept &amp; Leave Utilization trend.</sub>
    </td>
    <td width="50%" align="center">
      <img src="Icons%20%26%20Images/hero-retention.png" width="220" /><br />
      <strong>4. Retention — Retention &amp; Career Growth</strong><br />
      <sub>Attrition / Retention / Promo Stagnant rings, Tenure Bands, Attrition by Dept, Years Since Promotion buckets, Career Progression donut &amp; Insights.</sub>
    </td>
  </tr>
</table>

### Built-In Interactive Controls
- **Synchronized Slicers:** Filter live across all 4 pages by `Department`, `Country`, `Job Role`, `Joining Year`, `Performance Tier`, `Overtime Tier`, and `Tenure Band`.
- **Hover Tooltips:** Hover any bar, ring, donut, gauge, KPI card, or trend point for exact metrics.
- **Bottom Sidebar Deep-Dives:** **Recognition** *(Top 4–5★ Performers)* · **Training** *(Hours & Completion)* · **Location** *(Country Breakdown)* · **Career Growth** *(Overdue High Performers)* · **Reset Filters** · **Download CSV**.

---

## 🔍 Root-Cause Analysis (Why It Happens & Solutions)

| Department | Headcount | Avg Rating | Attrition Risk | Avg Overtime | Avg WLB | Health |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **IT** | `93` | `3.04` *(Lowest)* | **`17.2%`** (`16`) | `20.1h` | `3.86` | 🔴 High Risk |
| **Finance** | `77` | `3.19` | **`14.3%`** (`11`) | `21.2h` *(Highest)* | `3.52` *(Lowest)* | 🔴 High Risk |
| **Sales** | `99` | `3.31` | `11.1%` (`11`) | `20.9h` | `3.61` | 🟡 Watch |
| **HR** | `77` | `3.39` | `10.4%` (`8`) | `19.9h` | `3.91` | 🟡 Moderate |
| **Support** | `82` | `3.22` | `7.3%` (`6`) | `19.5h` | `3.92` | 🟢 Stable |
| **Marketing** | `72` | **`3.44`** *(Best)* | **`4.2%`** (`3`) | `18.4h` *(Lowest)* | **`4.25`** *(Best)* | 🟢 Benchmark |

### Key Diagnostic Findings
1. **100% of Attrition Risk Sits in Low Performers (`1–2★`):** All `55` at-risk staff are rated `1` (`50.0%` risk) or `2` (`69.8%` risk), while `3–5★` performers (`415` staff) show `0.0%` risk (`r = -0.547`).
2. **The Overtime Cliff (`>25h/mo`):** Attrition jumps from **`0.0%`** (`0–10h` OT) → **`8.1%`** (`11–25h` OT) → **`22.5%`** (`>25h` OT, where WLB collapses to `1.28`).
3. **Solution Roadmap:** Cap overtime at `≤25h/mo` in IT & Finance, launch 60-day supportive coaching for the `85` Low Performers, benchmark IT pay (`$97.8K` lowest), and run bi-annual promotion reviews for the `266` promotion-stagnant staff.

---

## ⚙️ Data Cleaning & ETL Pipeline

```mermaid
flowchart LR
    A["Raw CSV<br/>(500 × 24)"] --> B["Clean WLB Scores<br/>(Clip 56 negatives to 0–10)"]
    B --> C["Preserve CSAT Nulls<br/>(IsCustomerFacing flag)"]
    C --> D["Standardize IDs & Dates<br/>(10-digit Phone, ISO Dates)"]
    D --> E["Feature Engineering<br/>(+11 BI Columns & Flags)"]
    E --> F["Cleaned CSV & data.js<br/>(500 × 35)"]
```

---

## 📁 Project Structure

```text
├── index.html                                  # 4-page dashboard layout & detail modals
├── styles.css                                  # Monochrome editorial theme & 100vh responsive grid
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
    ├── home.png                                # 3D team trophy illustration (Home screen)
    ├── linkedin.png                            # LinkedIn sidebar icon
    └── kpi-*.png                               # 9 monochrome KPI card icons
```

---

## 🚀 Running Locally

```bash
# 1. Clone the repository
git clone https://github.com/hartikmanojbhati-analyst/People-Analytics-Workforce-Performance-Retention-Dashboard.git

# 2. Open index.html directly in your browser, OR start a local server:
python -m http.server 8080
```
Then open **`http://localhost:8080/index.html`**.

---

## 👨‍💻 Author

**Bhati Hartik Manoj**  
B.Tech Computer Science & Engineering (Cyber Security)  
Interested in Data Analytics, Business Intelligence, and data-driven problem solving.  
🔗 [LinkedIn](https://www.linkedin.com/in/bhati-hartik-manoj)
