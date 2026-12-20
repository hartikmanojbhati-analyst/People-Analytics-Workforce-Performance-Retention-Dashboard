(() => {
  const RAW = window.EMPLOYEE_DATA || [];
  // 0:id, 1:name, 2:dept, 3:role, 4:country, 5:salary, 6:ot, 7:leaves,
  // 8:proj, 9:train, 10:csat, 11:promoYr, 12:tenure, 13:wlb, 14:perf,
  // 15:riskFlag, 16:burnoutFlag, 17:yrsSincePromo, 18:eduLabel,
  // 19:tenureBand, 20:otTier, 21:perfTier, 22:age, 23:gender, 24:joinYear, 25:leaveMonth

  const state = {
    page: "overview",
    dept: "ALL",
    country: "ALL",
    role: "ALL",
    year: "ALL",
    perfTier: "ALL",
    otTier: "ALL",
    tenure: "ALL",
    quick: "ALL", // high | burnout | atrisk | ALL
    engOtView: "dept" // dept | role
  };

  const avg = (arr, idx) => (arr.length ? arr.reduce((s, r) => s + r[idx], 0) / arr.length : 0);
  const esc = s => String(s).replace(/"/g, "&quot;");

  function initSlicers() {
    const depts = [...new Set(RAW.map(r => r[2]))].sort();
    const countries = [...new Set(RAW.map(r => r[4]))].sort();
    const roles = [...new Set(RAW.map(r => r[3]))].sort();
    const years = [...new Set(RAW.map(r => r[24]))].sort((a, b) => b - a);

    document.querySelectorAll(".f-dept").forEach(sel => depts.forEach(d => sel.add(new Option(d, d))));
    document.querySelectorAll(".f-country").forEach(sel => countries.forEach(c => sel.add(new Option(c, c))));
    document.querySelectorAll(".f-role").forEach(sel => roles.forEach(r => sel.add(new Option(r, r))));
    document.querySelectorAll(".f-year").forEach(sel => years.forEach(y => sel.add(new Option(y, y))));
  }

  function syncSelects() {
    document.querySelectorAll(".f-dept").forEach(s => (s.value = state.dept));
    document.querySelectorAll(".f-country").forEach(s => (s.value = state.country));
    document.querySelectorAll(".f-role").forEach(s => (s.value = state.role));
    document.querySelectorAll(".f-year").forEach(s => (s.value = state.year));
    const pt = document.getElementById("fPerfTier");
    if (pt) pt.value = state.perfTier;
    const ot = document.getElementById("fOtTier");
    if (ot) ot.value = state.otTier;
    const tb = document.getElementById("fTenure");
    if (tb) tb.value = state.tenure;
  }

  function filtered() {
    return RAW.filter(r => {
      if (state.dept !== "ALL" && r[2] !== state.dept) return false;
      if (state.country !== "ALL" && r[4] !== state.country) return false;
      if (state.role !== "ALL" && r[3] !== state.role) return false;
      if (state.year !== "ALL" && String(r[24]) !== state.year) return false;
      if (state.perfTier !== "ALL" && r[21] !== state.perfTier) return false;
      if (state.otTier !== "ALL" && r[20] !== state.otTier) return false;
      if (state.tenure !== "ALL" && r[19] !== state.tenure) return false;
      if (state.quick === "high" && r[14] < 4) return false;
      if (state.quick === "burnout" && r[16] !== 1) return false;
      if (state.quick === "atrisk" && r[15] !== 1) return false;
      return true;
    });
  }

  /* Reusable Chart Builders */
  function renderRings(containerId, rings) {
    const r = 34;
    const c = 2 * Math.PI * r;
    document.getElementById(containerId).innerHTML = rings
      .map(item => {
        const pct = Math.max(0, Math.min(100, item.pct));
        const dash = (pct / 100) * c;
        return `
        <div class="ring-item" data-tip="${esc(item.tip)}">
          <div class="ring-wrap">
            <svg class="ring-svg" viewBox="0 0 84 84">
              <circle cx="42" cy="42" r="${r}" fill="none" stroke="#e5e7eb" stroke-width="7.5" />
              <circle cx="42" cy="42" r="${r}" fill="none" stroke="#181b20" stroke-width="7.5" stroke-linecap="round" stroke-dasharray="${dash.toFixed(1)} ${(c - dash).toFixed(1)}" />
            </svg>
            <div class="ring-pct">${pct.toFixed(1)}%</div>
          </div>
          <div>
            <div class="ring-lbl">${item.title}</div>
            ${item.sub ? `<div class="ring-sub">${item.sub}</div>` : ""}
          </div>
        </div>`;
      })
      .join("");
  }

  function renderKpis(containerId, cards) {
    document.getElementById(containerId).innerHTML = cards
      .map(
        c => `
      <div class="kpi-card" ${c.drawer ? `data-kpi-drawer="${c.drawer}" style="cursor:pointer;"` : ""} data-tip="${esc(c.tip || `${c.lbl}: ${c.val}`)}">
        <img class="kpi-icon-img" src="Icons%20%26%20Images/${c.img}" alt="${c.lbl}" />
        <div class="kpi-val">${c.val}</div>
        <div class="kpi-lbl">${c.lbl}</div>
      </div>`
      )
      .join("");
    document.querySelectorAll(`#${containerId} [data-kpi-drawer]`).forEach(el =>
      el.addEventListener("click", () => openDrawer(el.dataset.kpiDrawer, state.page))
    );
  }

  function renderVbars(containerId, items, shades = ["#2b303a"]) {
    const el = document.getElementById(containerId);
    if (!items.length) {
      el.innerHTML = `<div style="color:var(--muted);font-size:12px;">No data</div>`;
      return;
    }
    const maxV = Math.max(0.01, ...items.map(i => i.val));
    el.innerHTML = `
      <div class="vbar-chart">
        ${items
          .map(
            (i, idx) => `
          <div class="vbar-col" data-tip="${esc(i.tip)}">
            <div class="vbar-val">${i.text}</div>
            <div class="vbar-fill" style="height:${Math.max(8, (i.val / maxV) * 80).toFixed(1)}%;background:${i.color || shades[idx % shades.length]}"></div>
          </div>`
          )
          .join("")}
      </div>
      <div class="vbar-labels">
        ${items.map(i => `<div class="vbar-lbl" title="${i.lbl}">${i.lbl}</div>`).join("")}
      </div>`;
  }

  function renderHbars(containerId, items, maxOverride = null) {
    const el = document.getElementById(containerId);
    if (!items.length) {
      el.innerHTML = `<div style="color:var(--muted);font-size:12px;">No data</div>`;
      return;
    }
    const maxV = maxOverride || Math.max(0.01, ...items.map(i => i.val));
    el.innerHTML = items
      .map(
        i => `
      <div class="hbar-row" data-tip="${esc(i.tip)}">
        <div class="hbar-name">${i.lbl}</div>
        <div class="hbar-track"><div class="hbar-fill" style="width:${(i.val / maxV) * 100}%"></div></div>
        <div class="hbar-num">${i.text}</div>
      </div>`
      )
      .join("");
  }

  function renderDonut(containerId, pct, centerTop, centerSub, legendItems, tip) {
    const r = 62;
    const c = 2 * Math.PI * r;
    const dash = (Math.max(0, Math.min(100, pct)) / 100) * c;
    document.getElementById(containerId).innerHTML = `
      <div style="position:relative;width:168px;height:168px;flex-shrink:0;" data-tip="${esc(tip)}">
        <svg width="168" height="168" viewBox="0 0 168 168" style="transform:rotate(-90deg);">
          <circle cx="84" cy="84" r="${r}" fill="none" stroke="#e5e7eb" stroke-width="21" />
          <circle cx="84" cy="84" r="${r}" fill="none" stroke="#2b303a" stroke-width="21" stroke-dasharray="${dash.toFixed(1)} ${(c - dash).toFixed(1)}" />
        </svg>
        <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;">
          <strong style="font-size:22px;line-height:1.1;">${centerTop}</strong>
          <span style="font-size:12px;color:var(--muted);">${centerSub}</span>
        </div>
      </div>
      <div class="donut-legend" style="font-size:12.5px;">
        ${legendItems
          .map(l => `<div class="legend-item"><span class="dot" style="background:${l.col}"></span><span>${l.lbl}</span></div>`)
          .join("")}
      </div>`;
  }

  function renderSemiGauge(containerId, bigText, subText, pct, tip) {
    const r = 52;
    const c = Math.PI * r;
    const dash = (Math.max(0, Math.min(100, pct)) / 100) * c;
    document.getElementById(containerId).innerHTML = `
      <div class="semi-big">${bigText}</div>
      <div class="semi-sub">${subText}</div>
      <svg width="144" height="82" viewBox="0 0 144 82" data-tip="${esc(tip)}">
        <path d="M 20 72 A 52 52 0 0 1 124 72" fill="none" stroke="#e5e7eb" stroke-width="13" stroke-linecap="round" />
        <path d="M 20 72 A 52 52 0 0 1 124 72" fill="none" stroke="#2b303a" stroke-width="13" stroke-linecap="round" stroke-dasharray="${dash.toFixed(1)} ${c.toFixed(1)}" />
      </svg>`;
  }

  /* ==================== PAGE 1: OVERVIEW ==================== */
  function renderOverview(rows) {
    const n = rows.length;
    const riskCnt = rows.filter(r => r[15] === 1).length;
    const riskPct = n ? (riskCnt / n) * 100 : 0;
    const burnCnt = rows.filter(r => r[16] === 1).length;
    const burnPct = n ? (burnCnt / n) * 100 : 0;
    const lowPerfCnt = rows.filter(r => r[14] <= 2).length;
    const lowPerfPct = n ? (lowPerfCnt / n) * 100 : 0;
    const avgPerf = avg(rows, 14);
    const avgWlb = avg(rows, 13);
    const stagCnt = rows.filter(r => r[17] >= 4).length;

    renderRings("ovRings", [
      { pct: riskPct, title: "Attrition Risk", sub: `${riskCnt} staff`, tip: `AttritionRisk = Yes: ${riskCnt} of ${n} (${riskPct.toFixed(1)}%)` },
      { pct: lowPerfPct, title: "Low Perf Risk", sub: "Rating 1–2", tip: `Low Performers (1–2★): ${lowPerfCnt} of ${n} (${lowPerfPct.toFixed(1)}%)` },
      { pct: burnPct, title: "Burnout Risk", sub: "Workload", tip: `Burnout Flagged (OT>25h & WLB≤2): ${burnCnt} of ${n} (${burnPct.toFixed(1)}%)` }
    ]);

    const dockDepts = [
      { name: "Sales", svg: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>' },
      { name: "IT", svg: '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8"/><path d="M12 17v4"/>' },
      { name: "Support", svg: '<path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3z"/><path d="M3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/>' },
      { name: "Finance", svg: '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6"/><path d="M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>' },
      { name: "HR", svg: '<circle cx="9" cy="7" r="3"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6"/><circle cx="17" cy="8" r="2.5"/>' },
      { name: "Marketing", svg: '<path d="M3 11l18-5v12L3 13v-2z"/><path d="M7 14v5"/>' }
    ];
    document.getElementById("ovDeptDock").innerHTML = dockDepts
      .map(
        d => `
      <button class="dock-btn ${state.dept === d.name ? "active" : ""}" data-dock="${d.name}" type="button" title="Filter ${d.name}">
        <svg viewBox="0 0 24 24">${d.svg}</svg>
        <span>${d.name}</span>
      </button>`
      )
      .join("");
    document.querySelectorAll(".dock-btn").forEach(b =>
      b.addEventListener("click", () => {
        state.dept = state.dept === b.dataset.dock ? "ALL" : b.dataset.dock;
        syncSelects();
        updateAll();
      })
    );

    renderKpis("ovKpis", [
      { img: "kpi-employees.png", val: n, lbl: "Total Employees", tip: `Filtered workforce: ${n} of ${RAW.length}` },
      { img: "kpi-star.png", val: n ? `${avgPerf.toFixed(2)} / 5` : "—", lbl: "Avg Performance", tip: `Mean PerformanceRating across ${n} employees` },
      { img: "kpi-warning.png", val: riskCnt, lbl: `At Risk (${riskPct.toFixed(1)}%)`, tip: `${riskCnt} employees flagged AttritionRisk = Yes` },
      { img: "kpi-balance.png", val: n ? `${avgWlb.toFixed(2)} / 10` : "—", lbl: "Avg WLB Score", tip: `Mean WorkLifeBalanceScore (0–10)` },
      { img: "kpi-growth.png", val: stagCnt, lbl: "Promo Stagnant (≥4y)", tip: `${stagCnt} employees ≥4 yrs since last promotion` }
    ]);

    const depts = ["Sales", "IT", "Support", "Finance", "HR", "Marketing"];
    const deptItems = depts
      .map(d => {
        const sub = rows.filter(r => r[2] === d);
        return {
          lbl: d,
          val: sub.length,
          text: String(sub.length),
          tip: `<strong>${d}</strong><br/>Headcount: ${sub.length} (${n ? ((sub.length / n) * 100).toFixed(1) : 0}%)<br/>Avg Rating: ${sub.length ? avg(sub, 14).toFixed(2) : "—"}`
        };
      })
      .sort((a, b) => b.val - a.val);
    renderVbars("ovDeptBars", deptItems);

    const ratingItems = [1, 2, 3, 4, 5].map(star => {
      const sub = rows.filter(r => r[14] === star);
      const rc = sub.filter(r => r[15] === 1).length;
      return {
        lbl: star === 1 ? "1 Star" : `${star} Stars`,
        val: sub.length,
        text: String(sub.length),
        tip: `<strong>${star} Star${star > 1 ? "s" : ""}</strong><br/>Employees: ${sub.length} (${n ? ((sub.length / n) * 100).toFixed(1) : 0}%)<br/>At Risk: ${rc}`
      };
    });
    renderVbars("ovRatingBars", ratingItems);

    renderDonut(
      "ovAttritionDonut",
      riskPct,
      `${riskPct.toFixed(1)}%`,
      "At Risk",
      [
        { col: "#2b303a", lbl: `At Risk (${riskCnt})` },
        { col: "#e5e7eb", lbl: `Others (${n - riskCnt})` }
      ],
      `Attrition Risk: ${riskCnt} At Risk (${riskPct.toFixed(1)}%) vs ${n - riskCnt} Retained`
    );

    const otTiers = [
      { key: "Low (0-10h)", lbl: "Low (0–10h)", col: "#4b5563" },
      { key: "Moderate (11-25h)", lbl: "Mod (11–25h)", col: "#2b303a" },
      { key: "High (>25h)", lbl: "High (>25h)", col: "#9ca3af" }
    ];
    renderVbars(
      "ovOtBars",
      otTiers.map(t => {
        const sub = rows.filter(r => r[20] === t.key);
        const rc = sub.filter(r => r[15] === 1).length;
        return {
          lbl: t.lbl,
          val: sub.length,
          text: String(sub.length),
          color: t.col,
          tip: `<strong>${t.key}</strong><br/>Employees: ${sub.length}<br/>At Risk: ${rc} (${sub.length ? ((rc / sub.length) * 100).toFixed(1) : 0}%)`
        };
      })
    );

    const topDept = deptItems[0] || { lbl: "—", val: 0 };
    const highRiskDept = [...depts]
      .map(d => {
        const sub = rows.filter(r => r[2] === d);
        return { d, pct: sub.length ? (sub.filter(r => r[15] === 1).length / sub.length) * 100 : 0 };
      })
      .sort((a, b) => b.pct - a.pct)[0];
    const r3 = rows.filter(r => r[14] === 3).length;

    document.getElementById("ovInsights").innerHTML = `
      <div class="insight-item">
        <svg viewBox="0 0 24 24"><circle cx="9" cy="7" r="3"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6"/></svg>
        <span><strong>${riskPct.toFixed(1)}%</strong> of filtered employees (${riskCnt}) are at attrition risk.</span>
      </div>
      <div class="insight-item">
        <svg viewBox="0 0 24 24"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/></svg>
        <span><strong>${highRiskDept ? highRiskDept.d : "—"}</strong> leads attrition risk at <strong>${highRiskDept ? highRiskDept.pct.toFixed(1) : 0}%</strong>; ${topDept.lbl} is largest (${topDept.val}).</span>
      </div>
      <div class="insight-item">
        <svg viewBox="0 0 24 24"><polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.7 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2"/></svg>
        <span>3-star performance is the most common (${n ? ((r3 / n) * 100).toFixed(1) : 0}%).</span>
      </div>`;

    renderSemiGauge("ovBurnoutGauge", String(burnCnt), "Employees at burnout risk", burnPct, `${burnCnt} of ${n} (${burnPct.toFixed(1)}%) have OT > 25h & WLB ≤ 2.0`);
  }

  /* ==================== PAGE 2: PERFORMANCE ==================== */
  function renderPerformance(rows) {
    const n = rows.length;
    const avgPerf = avg(rows, 14);
    const highCnt = rows.filter(r => r[14] >= 4).length;
    const midCnt = rows.filter(r => r[14] === 3).length;
    const lowCnt = rows.filter(r => r[14] <= 2).length;
    const avgTrain = avg(rows, 9);

    renderRings("perfRings", [
      { pct: n ? (lowCnt / n) * 100 : 0, title: "Low", sub: "Performance", tip: `Low Performers (1–2★): ${lowCnt} of ${n}` },
      { pct: n ? (midCnt / n) * 100 : 0, title: "Mid", sub: "Performance", tip: `Mid Performers (3★): ${midCnt} of ${n}` },
      { pct: n ? (highCnt / n) * 100 : 0, title: "High", sub: "Performance", tip: `High Performers (4–5★): ${highCnt} of ${n}` }
    ]);

    renderKpis("perfKpis", [
      { img: "kpi-star.png", val: n ? `${avgPerf.toFixed(2)} / 5` : "—", lbl: "Average Performance" },
      { img: "kpi-trophy.png", val: highCnt, lbl: "High Performers" },
      { img: "kpi-employees.png", val: midCnt, lbl: "Mid Performers" },
      { img: "kpi-warning.png", val: lowCnt, lbl: "Low Performers" },
      { img: "kpi-clock.png", val: n ? `${avgTrain.toFixed(1)} hrs` : "—", lbl: "Average Training" }
    ]);

    renderVbars(
      "perfRatingBars",
      [1, 2, 3, 4, 5].map(s => {
        const sub = rows.filter(r => r[14] === s);
        return {
          lbl: s === 1 ? "1 Star" : `${s} Stars`,
          val: sub.length,
          text: String(sub.length),
          tip: `<strong>${s} Star${s > 1 ? "s" : ""}</strong><br/>Count: ${sub.length} (${n ? ((sub.length / n) * 100).toFixed(1) : 0}%)`
        };
      })
    );

    const depts = ["Finance", "HR", "IT", "Marketing", "Sales", "Support"];
    const deptPerf = depts.map(d => {
      const sub = rows.filter(r => r[2] === d);
      const v = avg(sub, 14);
      return { lbl: d, val: v, text: sub.length ? v.toFixed(2) : "—", n: sub.length };
    });
    renderHbars(
      "perfDeptHbars",
      deptPerf.map(d => ({ ...d, tip: `<strong>${d}</strong><br/>Avg Rating: ${d.text} / 5 (${d.n} staff)` })),
      5
    );

    const tiers = [
      { key: "Low (1-2)", lbl: "Low", col: "#2b303a" },
      { key: "Mid (3)", lbl: "Mid", col: "#6b7280" },
      { key: "High (4-5)", lbl: "High", col: "#9ca3af" }
    ];
    renderVbars(
      "perfProjBars",
      tiers.map(t => {
        const sub = rows.filter(r => r[21] === t.key);
        const v = avg(sub, 8);
        return { lbl: t.lbl, val: v, text: sub.length ? v.toFixed(1) : "—", color: t.col, tip: `${t.key}: ${v.toFixed(1)} avg projects (${sub.length} staff)` };
      })
    );

    const eduGroups = [
      { lbl: "High School", match: ["High School"], col: "#2b303a" },
      { lbl: "Assoc/Bach", match: ["Associate", "Bachelor's"], col: "#6b7280" },
      { lbl: "Master's+", match: ["Master's", "PhD"], col: "#9ca3af" }
    ];
    renderVbars(
      "perfEduBars",
      eduGroups.map(g => {
        const sub = rows.filter(r => g.match.includes(r[18]));
        const v = avg(sub, 9);
        return { lbl: g.lbl, val: v, text: sub.length ? v.toFixed(1) : "—", color: g.col, tip: `${g.lbl}: ${v.toFixed(1)} avg training hrs (${sub.length} staff)` };
      })
    );

    const csatRows = rows.filter(r => r[10] !== null);
    const avgCsat = csatRows.length ? avg(csatRows, 10) : null;
    renderSemiGauge(
      "perfCsatGauge",
      avgCsat !== null ? `${avgCsat.toFixed(2)} / 10` : "N/A",
      `Based on ${csatRows.length} available responses`,
      avgCsat !== null ? avgCsat * 10 : 0,
      `Sales & Support CSAT (${csatRows.length} responses)`
    );

    const validDepts = deptPerf.filter(d => d.n > 0).sort((a, b) => b.val - a.val);
    const bestD = validDepts[0];
    const worstD = validDepts[validDepts.length - 1];
    document.getElementById("perfInsights").innerHTML = `
      <div class="insight-item"><span>• 3-star is the most common rating (<strong>${midCnt}</strong> employees).</span></div>
      <div class="insight-item"><span>• <strong>${bestD ? bestD.lbl : "—"}</strong> has the highest department average (<strong>${bestD ? bestD.text : "—"}</strong>).</span></div>
      <div class="insight-item"><span>• <strong>${worstD ? worstD.lbl : "—"}</strong> has the lowest department average (<strong>${worstD ? worstD.text : "—"}</strong>).</span></div>
      <div class="insight-item"><span>• <strong>${highCnt}</strong> employees are in the high performance tier.</span></div>`;
  }

  /* ==================== PAGE 3: ENGAGEMENT ==================== */
  function renderEngagement(rows) {
    const n = rows.length;
    const avgWlb = avg(rows, 13);
    const highOt = rows.filter(r => r[6] > 25).length;
    const burnCnt = rows.filter(r => r[16] === 1).length;
    const avgLeaves = avg(rows, 7);
    const avgOt = avg(rows, 6);

    const healthyOtPct = n ? ((n - highOt) / n) * 100 : 0;
    const posWlbPct = n ? (rows.filter(r => r[13] >= 3).length / n) * 100 : 0;
    const csatRows = rows.filter(r => r[10] !== null);
    const csatPct = csatRows.length ? avg(csatRows, 10) * 10 : 0;

    renderRings("engRings", [
      { pct: healthyOtPct, title: "Healthy OT", sub: "≤25h/mo", tip: `${n - highOt} of ${n} work ≤25h/mo overtime` },
      { pct: csatPct, title: "Team CSAT", sub: "Sales/Supp", tip: `Sales & Support CSAT: ${(csatPct / 10).toFixed(2)} / 10` },
      { pct: posWlbPct, title: "Wellbeing", sub: "WLB ≥ 3.0", tip: `${rows.filter(r => r[13] >= 3).length} of ${n} have WLB ≥ 3.0` }
    ]);

    renderKpis("engKpis", [
      { img: "kpi-balance.png", val: n ? `${avgWlb.toFixed(2)} / 10` : "—", lbl: "Avg Work-Life Balance" },
      { img: "kpi-clock.png", val: highOt, lbl: "High Overtime", drawer: "overtime", tip: `<strong>High Overtime (&gt;25h/mo): ${highOt} staff</strong><br/>Click to inspect concentration by Department &amp; Job Role` },
      { img: "kpi-warning.png", val: burnCnt, lbl: "Burnout Risk" },
      { img: "kpi-calendar.png", val: n ? avgLeaves.toFixed(1) : "—", lbl: "Avg Leaves Taken" },
      { img: "kpi-stopwatch.png", val: n ? `${avgOt.toFixed(1)} hrs` : "—", lbl: "Avg Overtime" }
    ]);

    const depts = ["Finance", "HR", "IT", "Marketing", "Sales", "Support"];
    const wlbDepts = depts.map(d => {
      const sub = rows.filter(r => r[2] === d);
      const v = avg(sub, 13);
      return { lbl: d, val: v, text: sub.length ? v.toFixed(2) : "—", tip: `<strong>${d}</strong><br/>Avg WLB: ${sub.length ? v.toFixed(2) : "—"} / 10` };
    });
    renderVbars("engWlbBars", wlbDepts);

    const otTiers = [
      { key: "Low (0-10h)", lbl: "Low (0–10h)", col: "#4b5563" },
      { key: "Moderate (11-25h)", lbl: "Mod (11–25h)", col: "#2b303a" },
      { key: "High (>25h)", lbl: "High (>25h)", col: "#9ca3af" }
    ];
    renderVbars(
      "engOtBars",
      otTiers.map(t => {
        const sub = rows.filter(r => r[20] === t.key);
        return { lbl: t.lbl, val: sub.length, text: String(sub.length), color: t.col, tip: `${t.key}: ${sub.length} staff` };
      })
    );

    const burnPct = n ? (burnCnt / n) * 100 : 0;
    renderDonut(
      "engBurnoutDonut",
      burnPct,
      `${burnPct.toFixed(1)}%`,
      "At Risk",
      [
        { col: "#2b303a", lbl: `At Risk (${burnCnt})` },
        { col: "#e5e7eb", lbl: `Others (${n - burnCnt})` }
      ],
      `Burnout Risk: ${burnCnt} staff (${burnPct.toFixed(1)}%)`
    );

    const otTitle = document.getElementById("engOtTitle");
    const otBox = document.getElementById("engOtHbars");
    if (state.engOtView === "role") {
      otTitle.textContent = "High Overtime (>25h) % by Role";
      otBox.classList.add("hbar-wide");
      const roles = [...new Set(rows.map(r => r[3]))];
      const roleOt = roles
        .map(role => {
          const sub = rows.filter(r => r[3] === role);
          const hot = sub.filter(r => r[6] > 25).length;
          const pct = sub.length ? (hot / sub.length) * 100 : 0;
          return {
            lbl: role,
            val: pct,
            text: `${pct.toFixed(0)}%`,
            tip: `<strong>${role}</strong> (${sub[0][2]})<br/>High OT (&gt;25h): ${hot} of ${sub.length} (${pct.toFixed(1)}%)`
          };
        })
        .sort((a, b) => b.val - a.val)
        .slice(0, 6);
      renderHbars("engOtHbars", roleOt, 60);
    } else {
      otTitle.textContent = "Average Overtime by Department";
      otBox.classList.remove("hbar-wide");
      const otH = depts
        .map(d => {
          const sub = rows.filter(r => r[2] === d);
          const v = avg(sub, 6);
          return { lbl: d, val: v, text: sub.length ? v.toFixed(1) : "—", tip: `<strong>${d}</strong><br/>Avg Overtime: ${v.toFixed(1)} hrs/mo` };
        })
        .sort((a, b) => b.val - a.val);
      renderHbars("engOtHbars", otH);
    }

    // Leave Utilization Monthly Area/Line Chart
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const mCounts = months.map((_, i) => rows.filter(r => r[25] === i + 1).length);
    const maxM = Math.max(1, ...mCounts);
    const W = 320, H = 132, pL = 14, pR = 14, pT = 18, pB = 22;
    const pts = mCounts.map((cnt, i) => ({
      x: pL + (i / 11) * (W - pL - pR),
      y: pT + (1 - cnt / maxM) * (H - pT - pB),
      m: months[i],
      cnt
    }));
    const linePath = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
    const areaPath = `${linePath} L${pts[11].x.toFixed(1)},${H - pB} L${pts[0].x.toFixed(1)},${H - pB} Z`;
    document.getElementById("engLeaveTrend").innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block;">
        <path d="${areaPath}" fill="rgba(43, 48, 58, 0.12)" />
        <path d="${linePath}" fill="none" stroke="#181b20" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        ${pts
          .map(
            p => `
          <g data-tip="<strong>${p.m}</strong><br/>Last Leave Recorded: ${p.cnt} staff">
            <circle cx="${p.x}" cy="${p.y}" r="10" fill="transparent" />
            <circle cx="${p.x}" cy="${p.y}" r="2.8" fill="#181b20" />
            <text x="${p.x}" y="${H - 5}" text-anchor="middle" font-size="8.5" fill="#6b7280">${p.m}</text>
          </g>`
          )
          .join("")}
      </svg>`;

    const bestWlb = [...wlbDepts].sort((a, b) => b.val - a.val)[0];
    document.getElementById("engInsights").innerHTML = `
      <div class="insight-item">
        <svg viewBox="0 0 24 24"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/></svg>
        <span><strong>${healthyOtPct.toFixed(1)}%</strong> of staff work healthy overtime (≤25 hrs/mo).</span>
      </div>
      <div class="insight-item">
        <svg viewBox="0 0 24 24"><circle cx="9" cy="7" r="3"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6"/></svg>
        <span><strong>${bestWlb ? bestWlb.lbl : "—"}</strong> has the highest work-life balance at <strong>${bestWlb ? bestWlb.text : "—"}/10</strong>.</span>
      </div>
      <div class="insight-item">
        <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>
        <span>High overtime (<strong>${highOt}</strong> employees) drives <strong>${burnCnt}</strong> burnout flags.</span>
      </div>`;
  }

  /* ==================== PAGE 4: RETENTION ==================== */
  function renderRetention(rows) {
    const n = rows.length;
    const riskCnt = rows.filter(r => r[15] === 1).length;
    const riskPct = n ? (riskCnt / n) * 100 : 0;
    const retPct = n ? 100 - riskPct : 0;
    const stagCnt = rows.filter(r => r[17] >= 4).length;
    const stagPct = n ? (stagCnt / n) * 100 : 0;
    const avgPromo = avg(rows, 17);
    const avgTenure = avg(rows, 12);

    renderRings("retRings", [
      { pct: riskPct, title: "Attrition Risk", tip: `${riskCnt} At-Risk staff (${riskPct.toFixed(1)}%)` },
      { pct: retPct, title: "Retention Rate", tip: `${n - riskCnt} Retained staff (${retPct.toFixed(1)}%)` },
      { pct: stagPct, title: "Promo Stagnant", tip: `${stagCnt} staff ≥4 yrs since promotion (${stagPct.toFixed(1)}%)` }
    ]);

    renderKpis("retKpis", [
      { img: "kpi-employees.png", val: n, lbl: "Total Employees" },
      { img: "kpi-warning.png", val: riskCnt, lbl: `At Risk (${riskPct.toFixed(1)}%)` },
      { img: "kpi-star.png", val: stagCnt, lbl: "Promotion Stagnant (4+ yrs)" },
      { img: "kpi-calendar.png", val: n ? avgPromo.toFixed(2) : "—", lbl: "Avg Years Since Promo" },
      { img: "kpi-clock.png", val: n ? `${avgTenure.toFixed(2)} yrs` : "—", lbl: "Avg Tenure" }
    ]);

    const tBands = ["0-3 yrs", "4-7 yrs", "8-11 yrs", "12+ yrs"];
    renderVbars(
      "retTenureBars",
      tBands.map(tb => {
        const sub = rows.filter(r => r[19] === tb);
        return { lbl: tb, val: sub.length, text: String(sub.length), tip: `<strong>${tb}</strong><br/>Employees: ${sub.length} (${n ? ((sub.length / n) * 100).toFixed(1) : 0}%)` };
      })
    );

    const depts = ["Finance", "HR", "IT", "Marketing", "Sales", "Support"];
    renderVbars(
      "retDeptRiskBars",
      depts.map(d => {
        const sub = rows.filter(r => r[2] === d);
        const rc = sub.filter(r => r[15] === 1).length;
        return {
          lbl: d,
          val: rc,
          text: String(rc),
          tip: `<strong>${d}</strong><br/>At Risk: ${rc} of ${sub.length} (${sub.length ? ((rc / sub.length) * 100).toFixed(1) : 0}%)`
        };
      })
    );

    const promoBuckets = [
      { lbl: "≤3 yrs", check: v => v <= 3 },
      { lbl: "4–6 yrs", check: v => v >= 4 && v <= 6 },
      { lbl: "7+ yrs", check: v => v >= 7 }
    ];
    renderVbars(
      "retPromoBars",
      promoBuckets.map(b => {
        const sub = rows.filter(r => b.check(r[17]));
        return { lbl: b.lbl, val: sub.length, text: String(sub.length), tip: `${b.lbl} since promotion: ${sub.length} employees` };
      })
    );

    renderDonut(
      "retPromoDonut",
      stagPct,
      String(stagCnt),
      "Employees",
      [{ col: "#2b303a", lbl: `4+ Years Since Promotion (${stagPct.toFixed(1)}%)` }],
      `${stagCnt} of ${n} (${stagPct.toFixed(1)}%) have ≥4 yrs since last promotion`
    );

    renderVbars(
      "retDeptPromoBars",
      depts.map(d => {
        const sub = rows.filter(r => r[2] === d);
        const v = avg(sub, 17);
        return { lbl: d, val: v, text: sub.length ? v.toFixed(1) : "—", tip: `${d}: ${v.toFixed(2)} avg yrs since promotion` };
      })
    );

    document.getElementById("retInsights").innerHTML = `
      <div class="insight-item">
        <svg viewBox="0 0 24 24"><circle cx="9" cy="7" r="3"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6"/></svg>
        <span><strong>${riskCnt}</strong> employees (<strong>${riskPct.toFixed(1)}%</strong>) are marked at attrition risk.</span>
      </div>
      <div class="insight-item">
        <svg viewBox="0 0 24 24"><polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.7 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2"/></svg>
        <span><strong>${stagCnt}</strong> employees (<strong>${stagPct.toFixed(1)}%</strong>) have gone 4 or more years since last promotion.</span>
      </div>`;
  }

  function updateAll() {
    const rows = filtered();
    renderOverview(rows);
    renderPerformance(rows);
    renderEngagement(rows);
    renderRetention(rows);
  }

  function setPage(page) {
    state.page = page;
    document.querySelectorAll(".nav-btn").forEach(b => b.classList.toggle("active", b.dataset.page === page));
    document.querySelectorAll(".page").forEach(p => {
      p.classList.remove("active");
      if (p.id === `page-${page}`) {
        void p.offsetWidth;
        p.classList.add("active");
      }
    });
  }

  /* Bind Events */
  document.querySelectorAll(".nav-btn").forEach(b => b.addEventListener("click", () => setPage(b.dataset.page)));

  document.querySelectorAll(".f-dept").forEach(s =>
    s.addEventListener("change", e => { state.dept = e.target.value; syncSelects(); updateAll(); })
  );
  document.querySelectorAll(".f-country").forEach(s =>
    s.addEventListener("change", e => { state.country = e.target.value; syncSelects(); updateAll(); })
  );
  document.querySelectorAll(".f-role").forEach(s =>
    s.addEventListener("change", e => { state.role = e.target.value; syncSelects(); updateAll(); })
  );
  document.querySelectorAll(".f-year").forEach(s =>
    s.addEventListener("change", e => { state.year = e.target.value; syncSelects(); updateAll(); })
  );
  document.getElementById("fPerfTier").addEventListener("change", e => { state.perfTier = e.target.value; updateAll(); });
  document.getElementById("fOtTier").addEventListener("change", e => { state.otTier = e.target.value; updateAll(); });
  document.getElementById("fTenure").addEventListener("change", e => { state.tenure = e.target.value; updateAll(); });

  function resetAll() {
    state.dept = "ALL"; state.country = "ALL"; state.role = "ALL"; state.year = "ALL";
    state.perfTier = "ALL"; state.otTier = "ALL"; state.tenure = "ALL"; state.quick = "ALL";
    syncSelects();
    updateAll();
  }

  document.getElementById("sidebarResetBtn").addEventListener("click", () => {
    resetAll();
    closeModal();
    showToast("All filters reset");
  });

  /* ==================== BOTTOM SIDEBAR SECTIONS (MODAL) ==================== */
  const modal = document.getElementById("detailModal");
  function closeModal() {
    modal.classList.remove("open");
    document.querySelectorAll(".util-btn[data-drawer]").forEach(b => b.classList.remove("active"));
  }

  function openDrawer(kind, parentPage) {
    setPage(parentPage);
    document.querySelectorAll(".util-btn[data-drawer]").forEach(b => b.classList.toggle("active", b.dataset.drawer === kind));
    const rows = filtered();
    const n = rows.length;
    const tag = document.getElementById("modalParentTag");
    const title = document.getElementById("modalTitle");
    const sub = document.getElementById("modalSub");
    const body = document.getElementById("modalBody");

    if (kind === "recognition") {
      tag.textContent = "Performance";
      title.textContent = "Recognition — Top Performers & Awards";
      sub.textContent = "High performers (4–5★), 5-star award candidates, and top departments";
      const stars5 = rows.filter(r => r[14] === 5);
      const stars4 = rows.filter(r => r[14] === 4);
      const topList = [...rows].sort((a, b) => b[14] - a[14] || b[8] - a[8] || b[5] - a[5]).slice(0, 15);
      body.innerHTML = `
        <div class="modal-kpis">
          <div class="modal-kpi"><strong>${stars5.length}</strong><span>5-Star Awardees</span></div>
          <div class="modal-kpi"><strong>${stars4.length}</strong><span>4-Star High Performers</span></div>
          <div class="modal-kpi"><strong>${n ? (((stars5.length + stars4.length) / n) * 100).toFixed(1) : 0}%</strong><span>High-Performer Share</span></div>
        </div>
        <div class="modal-table-wrap">
          <table class="modal-table">
            <thead><tr><th>ID</th><th>Employee</th><th>Department</th><th>Role</th><th class="num">Rating</th><th class="num">Projects</th><th class="num">Training</th></tr></thead>
            <tbody>
              ${topList.map(r => `<tr><td>#${r[0]}</td><td><strong>${r[1]}</strong></td><td>${r[2]}</td><td>${r[3]}</td><td class="num"><strong>${r[14]} ★</strong></td><td class="num">${r[8]}</td><td class="num">${r[9]}h</td></tr>`).join("")}
            </tbody>
          </table>
        </div>`;
    } else if (kind === "training") {
      tag.textContent = "Performance";
      title.textContent = "Training & Development";
      sub.textContent = "Training hours, department investment, and education breakdown";
      const totalHrs = rows.reduce((s, r) => s + r[9], 0);
      const highTrain = rows.filter(r => r[9] >= 40).length;
      const depts = [...new Set(rows.map(r => r[2]))].sort();
      const deptRows = depts.map(d => {
        const s = rows.filter(r => r[2] === d);
        return { d, n: s.length, avgT: avg(s, 9), avgP: avg(s, 14) };
      }).sort((a, b) => b.avgT - a.avgT);
      body.innerHTML = `
        <div class="modal-kpis">
          <div class="modal-kpi"><strong>${totalHrs.toLocaleString()} hrs</strong><span>Total Training Hours</span></div>
          <div class="modal-kpi"><strong>${n ? avg(rows, 9).toFixed(1) : 0} hrs</strong><span>Avg per Employee</span></div>
          <div class="modal-kpi"><strong>${highTrain}</strong><span>≥40h Completed</span></div>
        </div>
        <div class="modal-table-wrap">
          <table class="modal-table">
            <thead><tr><th>Department</th><th class="num">Headcount</th><th class="num">Avg Training (hrs)</th><th class="num">Avg Rating</th></tr></thead>
            <tbody>
              ${deptRows.map(x => `<tr><td><strong>${x.d}</strong></td><td class="num">${x.n}</td><td class="num">${x.avgT.toFixed(1)}h</td><td class="num">${x.avgP.toFixed(2)}</td></tr>`).join("")}
            </tbody>
          </table>
        </div>`;
    } else if (kind === "location") {
      tag.textContent = "Overview";
      title.textContent = "Location — Employees by Country";
      sub.textContent = "Workforce distribution, average salary, rating, and attrition risk by country";
      const countries = [...new Set(rows.map(r => r[4]))].sort();
      const cRows = countries.map(c => {
        const s = rows.filter(r => r[4] === c);
        const rc = s.filter(r => r[15] === 1).length;
        return { c, n: s.length, avgP: avg(s, 14), avgS: avg(s, 5), riskPct: (rc / s.length) * 100 };
      }).sort((a, b) => b.n - a.n);
      body.innerHTML = `
        <div class="modal-kpis">
          <div class="modal-kpi"><strong>${countries.length}</strong><span>Active Countries</span></div>
          <div class="modal-kpi"><strong>${cRows[0] ? cRows[0].c : "—"}</strong><span>Largest Hub (${cRows[0] ? cRows[0].n : 0})</span></div>
          <div class="modal-kpi"><strong>$${n ? Math.round(avg(rows, 5)).toLocaleString() : 0}</strong><span>Avg Monthly Salary</span></div>
        </div>
        <div class="modal-table-wrap">
          <table class="modal-table">
            <thead><tr><th>Country</th><th class="num">Employees</th><th class="num">Avg Rating</th><th class="num">Avg Salary</th><th class="num">Attrition Risk</th></tr></thead>
            <tbody>
              ${cRows.map(x => `<tr><td><strong>${x.c}</strong></td><td class="num">${x.n}</td><td class="num">${x.avgP.toFixed(2)}</td><td class="num">$${Math.round(x.avgS).toLocaleString()}</td><td class="num">${x.riskPct.toFixed(1)}%</td></tr>`).join("")}
            </tbody>
          </table>
        </div>`;
    } else if (kind === "career") {
      tag.textContent = "Retention";
      title.textContent = "Career Growth — Promotions & Salary Progression";
      sub.textContent = "Promotion stagnation (≥4 yrs), tenure bands, and overdue high performers";
      const overdueHigh = rows.filter(r => r[14] >= 4 && r[17] >= 4).slice(0, 15);
      const stagCnt = rows.filter(r => r[17] >= 4).length;
      body.innerHTML = `
        <div class="modal-kpis">
          <div class="modal-kpi"><strong>${stagCnt}</strong><span>Promo Stagnant (≥4y)</span></div>
          <div class="modal-kpi"><strong>${rows.filter(r => r[14] >= 4 && r[17] >= 4).length}</strong><span>High Perf Overdue (≥4y)</span></div>
          <div class="modal-kpi"><strong>$${n ? Math.round(avg(rows, 5) * 12).toLocaleString() : 0}</strong><span>Avg Annual Salary</span></div>
        </div>
        <div class="modal-table-wrap">
          <table class="modal-table">
            <thead><tr><th>ID</th><th>High Performer (Overdue)</th><th>Department</th><th class="num">Rating</th><th class="num">Yrs Since Promo</th><th class="num">Monthly Salary</th></tr></thead>
            <tbody>
              ${overdueHigh.map(r => `<tr><td>#${r[0]}</td><td><strong>${r[1]}</strong></td><td>${r[2]}</td><td class="num">${r[14]} ★</td><td class="num">${r[17]} yrs</td><td class="num">$${r[5].toLocaleString()}</td></tr>`).join("")}
            </tbody>
          </table>
        </div>`;
    } else if (kind === "overtime") {
      tag.textContent = "Engagement";
      title.textContent = "High Overtime (>25h/mo) Concentration";
      sub.textContent = "Is >25h overtime concentrated in specific roles (rebalance) or spread evenly (headcount)?";
      const hotStaff = rows.filter(r => r[6] > 25);
      const hotRisk = hotStaff.filter(r => r[15] === 1).length;
      const roles = [...new Set(rows.map(r => r[3]))].sort();
      const roleRows = roles.map(role => {
        const s = rows.filter(r => r[3] === role);
        const hCnt = s.filter(r => r[6] > 25).length;
        const hPct = s.length ? (hCnt / s.length) * 100 : 0;
        const dept = s[0][2];
        const fix = (dept === "IT" || dept === "Finance") ? "Headcount (Evenly Spread)" : (hPct >= 40 ? "Rebalance (Concentrated)" : "Monitor");
        return { role, dept, total: s.length, hCnt, hPct, fix };
      }).sort((a, b) => b.hPct - a.hPct);
      body.innerHTML = `
        <div class="modal-kpis">
          <div class="modal-kpi"><strong>${hotStaff.length}</strong><span>High Overtime (&gt;25h)</span></div>
          <div class="modal-kpi"><strong>${n ? ((hotStaff.length / n) * 100).toFixed(1) : 0}%</strong><span>Share of Workforce</span></div>
          <div class="modal-kpi"><strong>${hotStaff.length ? ((hotRisk / hotStaff.length) * 100).toFixed(1) : 0}%</strong><span>Attrition Risk in &gt;25h</span></div>
        </div>
        <div class="modal-table-wrap">
          <table class="modal-table">
            <thead><tr><th>Job Role</th><th>Department</th><th class="num">Staff</th><th class="num">&gt;25h Count</th><th class="num">&gt;25h %</th><th>Recommended Action</th></tr></thead>
            <tbody>
              ${roleRows.map(x => `<tr><td><strong>${x.role}</strong></td><td>${x.dept}</td><td class="num">${x.total}</td><td class="num">${x.hCnt}</td><td class="num"><strong>${x.hPct.toFixed(1)}%</strong></td><td>${x.fix}</td></tr>`).join("")}
            </tbody>
          </table>
        </div>`;
    }

    modal.classList.add("open");
  }

  document.querySelectorAll(".util-btn[data-drawer]").forEach(b =>
    b.addEventListener("click", () => openDrawer(b.dataset.drawer, b.dataset.parent))
  );
  document.querySelectorAll(".mini-pill[data-otview]").forEach(b =>
    b.addEventListener("click", () => {
      state.engOtView = b.dataset.otview;
      document.querySelectorAll(".mini-pill[data-otview]").forEach(x => x.classList.toggle("active", x === b));
      renderEngagement(filtered());
    })
  );
  document.getElementById("closeModalBtn").addEventListener("click", closeModal);
  modal.addEventListener("click", e => { if (e.target === modal) closeModal(); });

  /* ==================== CSV EXPORT ==================== */
  function showToast(msg) {
    const t = document.getElementById("toast");
    t.textContent = msg;
    t.style.display = "block";
    clearTimeout(t._timer);
    t._timer = setTimeout(() => { t.style.display = "none"; }, 2600);
  }

  document.getElementById("downloadCsvBtn").addEventListener("click", () => {
    const rows = filtered();
    const headers = [
      "EmployeeID", "Name", "Department", "JobRole", "Country", "MonthlySalary",
      "OvertimeHoursPerMonth", "LeavesTaken", "ProjectsHandled", "TrainingHours",
      "CustomerSatisfaction", "LastPromotionYear", "YearsAtCompany", "WorkLifeBalanceScore",
      "PerformanceRating", "AttritionRiskFlag", "BurnoutRiskFlag", "YearsSinceLastPromotion",
      "EducationLabel", "TenureBand", "OvertimeTier", "PerformanceTier", "Age", "Gender",
      "JoiningYear", "LastLeaveMonth"
    ];
    const csvLines = [headers.join(",")];
    rows.forEach(r => {
      csvLines.push(r.map(v => {
        if (v === null || v === undefined) return "";
        const s = String(v);
        return s.includes(",") || s.includes('"') ? `"${s.replace(/"/g, '""')}"` : s;
      }).join(","));
    });
    const blob = new Blob([csvLines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = rows.length === RAW.length ? "employee_performance_cleaned.csv" : `employee_performance_filtered_${rows.length}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`Downloaded CSV (${rows.length} rows)`);
  });

  // Global Tooltip
  const tipEl = document.getElementById("chartTooltip");
  document.addEventListener("mousemove", e => {
    const target = e.target.closest("[data-tip]");
    if (!target) {
      tipEl.style.display = "none";
      return;
    }
    tipEl.innerHTML = target.getAttribute("data-tip");
    tipEl.style.display = "block";
    const x = Math.min(window.innerWidth - tipEl.offsetWidth - 12, e.clientX + 14);
    const y = Math.min(window.innerHeight - tipEl.offsetHeight - 12, e.clientY + 14);
    tipEl.style.left = Math.max(8, x) + "px";
    tipEl.style.top = Math.max(8, y) + "px";
  });

  initSlicers();
  syncSelects();
  updateAll();

  // Home Screen Controls
  const homeScreen = document.getElementById("homeScreen");
  document.getElementById("goDashboardBtn").addEventListener("click", () => {
    homeScreen.classList.add("leaving");
    setTimeout(() => {
      homeScreen.style.display = "none";
      setPage("overview");
    }, 420);
  });
  document.getElementById("homeDownloadBtn").addEventListener("click", () => {
    document.getElementById("downloadCsvBtn").click();
  });
})();
