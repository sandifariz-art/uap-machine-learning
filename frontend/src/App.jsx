import React, { useEffect, useMemo, useState } from "react";

const SAMPLE_REVIEWS = [
  {
    label: "Positive Stay",
    text: "The hotel location was fantastic, right next to the metro station. Staff were very friendly, breakfast was fresh and delicious, and the room was spotless.",
  },
  {
    label: "Service Issue",
    text: "Very disappointing stay. The air conditioning did not work at all, the bathroom smelled bad, and reception ignored our complaints.",
  },
  {
    label: "Mixed Review",
    text: "Great location and helpful staff, however the room was tiny, the bed was uncomfortable, and street noise kept us awake all night.",
  },
];

function Icon({ name, size = 18 }) {
  const props = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.9",
    strokeLinecap: "round",
    strokeLinejoin: "round",
  };
  switch (name) {
    case "home":
      return (
        <svg {...props}>
          <path d="M3 10.5L12 3l9 7.5" />
          <path d="M5 9.5V20h14V9.5" />
        </svg>
      );
    case "report":
      return (
        <svg {...props}>
          <rect x="4" y="3" width="16" height="18" rx="3" />
          <path d="M8 9h8M8 13h8M8 17h5" />
        </svg>
      );
    case "layers":
      return (
        <svg {...props}>
          <polygon points="12 2 2 7 12 12 22 7 12 2" />
          <polyline points="2 12 12 17 22 12" />
          <polyline points="2 17 12 22 22 17" />
        </svg>
      );
    case "database":
      return (
        <svg {...props}>
          <ellipse cx="12" cy="5" rx="8" ry="3" />
          <path d="M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5" />
          <path d="M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3" />
        </svg>
      );
    case "sliders":
      return (
        <svg {...props}>
          <line x1="4" y1="21" x2="4" y2="14" />
          <line x1="4" y1="10" x2="4" y2="3" />
          <line x1="12" y1="21" x2="12" y2="12" />
          <line x1="12" y1="8" x2="12" y2="3" />
          <line x1="20" y1="21" x2="20" y2="16" />
          <line x1="20" y1="12" x2="20" y2="3" />
          <line x1="1" y1="14" x2="7" y2="14" />
          <line x1="9" y1="8" x2="15" y2="8" />
          <line x1="17" y1="16" x2="23" y2="16" />
        </svg>
      );
    case "search":
      return (
        <svg {...props}>
          <circle cx="11" cy="11" r="7" />
          <line x1="20" y1="20" x2="16.5" y2="16.5" />
        </svg>
      );
    case "bell":
      return (
        <svg {...props}>
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
      );
    case "cpu":
      return (
        <svg {...props}>
          <rect x="6" y="6" width="12" height="12" rx="2" />
          <path d="M9 1v3M15 1v3M9 20v3M15 20v3M1 9h3M1 15h3M20 9h3M20 15h3" />
        </svg>
      );
    case "bolt":
      return (
        <svg {...props}>
          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
        </svg>
      );
    case "check":
      return (
        <svg {...props}>
          <polyline points="20 6 9 17 4 12" />
        </svg>
      );
    case "sun":
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
      );
    case "coffee":
      return (
        <svg {...props}>
          <path d="M17 8h1a4 4 0 1 1 0 8h-1" />
          <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
          <line x1="6" y1="2" x2="6" y2="4" />
          <line x1="10" y1="2" x2="10" y2="4" />
          <line x1="14" y1="2" x2="14" y2="4" />
        </svg>
      );
    case "moon":
      return (
        <svg {...props}>
          <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
        </svg>
      );
    case "sidebar-toggle":
      return (
        <svg {...props}>
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <line x1="9" y1="3" x2="9" y2="21" />
        </svg>
      );
    case "bar-chart":
      return (
        <svg {...props}>
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <line x1="8" y1="16" x2="8" y2="11" />
          <line x1="12" y1="16" x2="12" y2="7" />
          <line x1="16" y1="16" x2="16" y2="13" />
        </svg>
      );
    case "arrow-up-right":
      return (
        <svg {...props}>
          <line x1="7" y1="17" x2="17" y2="7" />
          <polyline points="8 7 17 7 17 16" />
        </svg>
      );
    default:
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="9" />
        </svg>
      );
  }
}

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArcCCW(cx, cy, r, startAngle, sweepDeg) {
  const clampedSweep = Math.max(8, Math.min(350, sweepDeg));
  const endAngle = startAngle - clampedSweep;
  const start = polarToCartesian(cx, cy, r, startAngle);
  const end = polarToCartesian(cx, cy, r, endAngle);
  const largeArc = clampedSweep > 180 ? 1 : 0;
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} 0 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

function RadialGauge({ accuracy, precision, recall, f1, label, deltaText }) {
  const accPct = Math.max(0, Math.min(1, accuracy || 0.9579));
  const precRatio = Math.max(0.25, Math.min(1, ((precision || 0.96) - 0.5) / 0.5));
  const recRatio = Math.max(0.25, Math.min(1, ((recall || 0.94) - 0.5) / 0.5));
  const f1Ratio = Math.max(0.25, Math.min(1, ((f1 || 0.95) - 0.5) / 0.5));

  const cx = 109;
  const cy = 109;
  const startAngle = -90;
  const maxSweep = 250;

  const rings = [
    { r: 96, color: "#4453FF", sweep: maxSweep * Math.min(0.95, 0.45 + precRatio * 0.5) },
    { r: 72, color: "#6E7BFF", sweep: maxSweep * Math.min(0.82, 0.38 + recRatio * 0.42) },
    { r: 48, color: "#EF4444", sweep: maxSweep * Math.min(0.68, 0.3 + f1Ratio * 0.36) },
  ];

  return (
    <div className="gauge-hero">
      <svg className="gauge-svg" width="236" height="218" viewBox="0 0 236 218">
        {rings.map((ring) => (
          <g key={ring.r}>
            <path
              d={describeArcCCW(cx, cy, ring.r, startAngle, maxSweep)}
              fill="none"
              stroke="var(--border)"
              strokeWidth="16.5"
              strokeLinecap="round"
            />
            <path
              d={describeArcCCW(cx, cy, ring.r, startAngle, ring.sweep)}
              fill="none"
              stroke={ring.color}
              strokeWidth="16.5"
              strokeLinecap="round"
            />
          </g>
        ))}
      </svg>
      <div className="gauge-readout">
        <div className="gauge-big">{(accPct * 100).toFixed(2)}%</div>
        <div className="gauge-sub">{label}</div>
        <span className="trend-pill up">{deltaText}</span>
      </div>
    </div>
  );
}

function HighlightedReview({ text, weights }) {
  const weightMap = useMemo(() => {
    const map = new Map();
    if (!weights) return map;
    for (const item of weights) {
      map.set(item.word.toLowerCase(), item.weight);
    }
    return map;
  }, [weights]);

  const maxAbs = useMemo(() => {
    if (!weights || weights.length === 0) return 1;
    return Math.max(...weights.map((w) => Math.abs(w.weight)), 0.01);
  }, [weights]);

  const parts = text.split(/([A-Za-z']+)/g);

  return (
    <div className="lime-inline-box">
      {parts.map((part, idx) => {
        const w = weightMap.get(part.toLowerCase());
        if (w === undefined) return <React.Fragment key={idx}>{part}</React.Fragment>;
        const alpha = Math.min(0.24, 0.08 + (Math.abs(w) / maxAbs) * 0.16);
        const bg =
          w >= 0
            ? `rgba(68, 83, 255, ${alpha.toFixed(2)})`
            : `rgba(239, 68, 68, ${alpha.toFixed(2)})`;
        const fg = w >= 0 ? "#2430a8" : "#991b1b";
        return (
          <span
            key={idx}
            className="lime-tok"
            style={{ backgroundColor: bg, color: fg }}
            title={`LIME: ${w > 0 ? "+" : ""}${w.toFixed(4)}`}
          >
            {part}
          </span>
        );
      })}
    </div>
  );
}

function WordBubblesCard({ weights, modelName }) {
  const allWeights = weights || [];
  const topFour = allWeights.slice(0, 4);
  const maxAbs = Math.max(...allWeights.map((w) => Math.abs(w.weight)), 0.001);

  const positions = [
    { size: 88, top: 6, left: 48, bg: "rgba(68, 83, 255, 0.94)" },
    { size: 74, top: 78, left: 6, bg: "rgba(96, 108, 255, 0.9)" },
    { size: 68, top: 90, left: 76, bg: "rgba(122, 132, 255, 0.9)" },
    { size: 58, top: 26, left: 2, bg: "rgba(148, 157, 255, 0.92)" },
  ];

  return (
    <div className="panel-card">
      <div className="panel-head">
        <div>
          <h2 className="panel-title">LIME Word Impact</h2>
          <p className="panel-sub">
            {allWeights.length > 0
              ? `All ${allWeights.length} tokens influencing ${modelName || "GRU"}`
              : `Tokens influencing ${modelName || "GRU"}`}
          </p>
        </div>
        <span className="pill-select">XAI</span>
      </div>

      {allWeights.length === 0 ? (
        <div className="panel-sub" style={{ padding: "24px 0" }}>
          Aktifkan LIME dan klik Analyze untuk melihat kata kunci dominan.
        </div>
      ) : (
        <div className="growth-grid">
          <div className="bubble-cluster">
            {topFour.map((item, idx) => {
              const pos = positions[idx];
              const isNeg = item.weight < 0;
              const bg = isNeg
                ? idx === 0
                  ? "rgba(220, 38, 38, 0.88)"
                  : "rgba(239, 68, 68, 0.78)"
                : pos.bg;
              return (
                <div
                  key={item.word}
                  className="bubble-node"
                  style={{
                    width: pos.size,
                    height: pos.size,
                    top: pos.top,
                    left: pos.left,
                    background: bg,
                  }}
                >
                  <span className="bubble-word">{item.word}</span>
                  <span className="bubble-val">
                    {item.weight >= 0 ? "+" : ""}
                    {item.weight.toFixed(3)}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="token-bars-list">
            {allWeights.map((item) => {
              const pct = Math.min(100, (Math.abs(item.weight) / maxAbs) * 100);
              const isPos = item.weight >= 0;
              return (
                <div key={item.word} className="token-bar-item">
                  <div className="token-bar-meta">
                    <span className="token-bar-name">{item.word}</span>
                    <span className="token-bar-num">
                      {isPos ? "+" : ""}
                      {item.weight.toFixed(3)}
                    </span>
                  </div>
                  <div className="thin-track">
                    <div
                      className={isPos ? "thin-fill-blue" : "thin-fill-red"}
                      style={{ width: `${pct.toFixed(0)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function PillComparisonChart({ lstm, gru, onOpenReport }) {
  const [selectedModel, setSelectedModel] = useState("GRU");
  const [activeIdx, setActiveIdx] = useState(3);

  const calcSpecificity = (cm) => {
    if (!cm || !cm[0]) return 0;
    const tn = cm[0][0] || 0;
    const fp = cm[0][1] || 0;
    return tn + fp > 0 ? (tn / (tn + fp)) * 100 : 0;
  };

  const src = selectedModel === "GRU" ? gru : lstm;
  const other = selectedModel === "GRU" ? lstm : gru;
  const otherName = selectedModel === "GRU" ? "LSTM" : "GRU";

  const items = [
    { label: "Accuracy", val: src.accuracy * 100, otherVal: other.accuracy * 100 },
    { label: "Precision", val: src.precision * 100, otherVal: other.precision * 100 },
    { label: "Recall", val: src.recall * 100, otherVal: other.recall * 100 },
    { label: "F1-Score", val: src.f1_score * 100, otherVal: other.f1_score * 100 },
    {
      label: "Specificity",
      val: calcSpecificity(src.confusion_matrix),
      otherVal: calcSpecificity(other.confusion_matrix),
    },
    { label: "ROC-AUC", val: src.roc_auc * 100, otherVal: other.roc_auc * 100 },
  ];

  const yTicks = ["100%", "98%", "96%", "94%", "92%", "90%"];

  const toHeightPct = (pct) => {
    const clamped = Math.max(91.5, Math.min(99.6, pct));
    return Number((((clamped - 90) / 10) * 100).toFixed(1));
  };

  const activeItem = items[activeIdx] || items[0];
  const delta = activeItem.val - activeItem.otherVal;

  return (
    <div className="panel-card panel-card--chart">
      <div className="eng-header">
        <div className="eng-title-group">
          <div className="eng-icon-circle">
            <Icon name="bar-chart" size={17} />
          </div>
          <div>
            <h2 className="panel-title">Metric Comparison</h2>
            <p className="panel-sub">
              {selectedModel} {activeItem.label}: {activeItem.val.toFixed(2)}% ({delta >= 0 ? "+" : ""}
              {delta.toFixed(2)}% vs {otherName})
            </p>
          </div>
        </div>

        <div className="eng-controls">
          <div className="eng-seg" role="group" aria-label="Select model">
            {["GRU", "LSTM"].map((m) => (
              <button
                key={m}
                type="button"
                className={`eng-seg-btn ${selectedModel === m ? "active" : ""}`}
                onClick={() => setSelectedModel(m)}
              >
                {m}
              </button>
            ))}
          </div>
          {onOpenReport && (
            <button
              type="button"
              className="eng-arrow-btn"
              onClick={onOpenReport}
              title="Buka Model Report"
              aria-label="Buka Model Report"
            >
              <Icon name="arrow-up-right" size={15} />
            </button>
          )}
        </div>
      </div>

      <div className="eng-chart-shell">
        <div className="eng-yaxis" aria-hidden="true">
          {yTicks.map((tick) => (
            <span key={tick}>{tick}</span>
          ))}
        </div>

        <div className="eng-plot-col">
          <div className="eng-plot-area">
            <div className="eng-gridlines" aria-hidden="true">
              {yTicks.map((tick) => (
                <div key={tick} className="eng-gridline" />
              ))}
            </div>

            <div className="eng-bars-grid">
              {items.map((item, idx) => {
                const isActive = activeIdx === idx;
                const hPct = toHeightPct(item.val);
                return (
                  <button
                    key={item.label}
                    type="button"
                    className={`eng-bar-slot ${isActive ? "active" : ""}`}
                    onMouseEnter={() => setActiveIdx(idx)}
                    onClick={() => setActiveIdx(idx)}
                    aria-label={`${item.label} ${item.val.toFixed(2)}%`}
                  >
                    <div
                      className={`eng-pill ${isActive ? "active" : ""}`}
                      style={{ height: `${hPct}%` }}
                    >
                      {isActive && (
                        <>
                          <span className="eng-active-pill">
                            {item.val.toFixed(2)}%
                          </span>
                          <span className="eng-active-dot" aria-hidden="true" />
                        </>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="eng-xaxis">
            {items.map((item, idx) => (
              <span
                key={item.label}
                className={activeIdx === idx ? "active" : ""}
                onMouseEnter={() => setActiveIdx(idx)}
              >
                {item.label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function SentimentDetailPanel({ result }) {
  const [showCleaned, setShowCleaned] = useState(false);

  if (!result) return null;

  const { gru, lstm, agreement, cleaned_text: cleanedText, lime } = result;
  const weights = lime?.weights || [];
  const dominantLabel = gru.label;
  const pillTone =
    dominantLabel === "Positif" ? "up" : dominantLabel === "Negatif" ? "down" : "neutral";

  const gruPct = (
    (gru.prob_positive >= 0.5 ? gru.prob_positive : gru.prob_negative) * 100
  ).toFixed(1);
  const lstmPct = (
    (lstm.prob_positive >= 0.5 ? lstm.prob_positive : lstm.prob_negative) * 100
  ).toFixed(1);

  return (
    <div className="result-clean-wrap">
      <div className="verdict-banner">
        <div className="verdict-banner-left">
          <span className={`trend-pill ${pillTone}`}>{dominantLabel}</span>
          <span className="verdict-banner-text">
            {agreement
              ? `Sepakat · GRU ${gruPct}% · LSTM ${lstmPct}%`
              : `Berbeda · GRU ${gru.label} (${gruPct}%) vs LSTM ${lstm.label} (${lstmPct}%)`}
          </span>
        </div>
        <button
          type="button"
          className="subtle-link-btn"
          onClick={() => setShowCleaned((v) => !v)}
        >
          {showCleaned ? "Tutup preprocessing" : "Teks preprocessing"}
        </button>
      </div>

      <p className="panel-sub">
        Model dilatih untuk dua kelas. Label Netral / Campuran hanya menandai skor
        dekat ambang (0,4–0,6), bukan kelas netral yang dipelajari model.
        LIME menjelaskan kontribusi kata terhadap kelas positif.
      </p>
      {showCleaned && (
        <div className="cleaned-preview">
          <span className="cleaned-tag">Cleaned ({cleanedText.split(" ").length} kata):</span>{" "}
          <code>{cleanedText}</code>
        </div>
      )}

      {lime && (
        <div className="lime-clean-section">
          <div className="lime-detail-head">
            <span className="lime-detail-title">
              Sorotan Kalimat (LIME · {lime.model})
            </span>
            <div className="lime-legend">
              <span>
                <span className="legend-dot" style={{ background: "#4453FF" }} />
                Positif
              </span>
              <span>
                <span className="legend-dot" style={{ background: "#EF4444" }} />
                Negatif
              </span>
            </div>
          </div>

          <HighlightedReview text={result.input_text} weights={weights} />
        </div>
      )}
    </div>
  );
}

function CorpusSplitCard({ config }) {
  const trainSize = config?.train_size || 105000;
  const valSize = config?.val_size || 22500;
  const testSize = config?.test_size || 22500;
  const totalSamples = config?.total_samples || 150000;
  const vocabSize = config?.vocab_size || 20000;

  const bubbles = [
    { label: "105K", sub: "Train", size: 84, top: 2, left: 46, bg: "rgba(68, 83, 255, 0.94)" },
    { label: "22.5K", sub: "Val", size: 68, top: 72, left: 6, bg: "rgba(96, 108, 255, 0.9)" },
    { label: "22.5K", sub: "Test", size: 64, top: 82, left: 72, bg: "rgba(122, 132, 255, 0.9)" },
    { label: "20K", sub: "Vocab", size: 54, top: 20, left: 2, bg: "rgba(148, 157, 255, 0.92)" },
  ];

  const rows = [
    { name: "Train Split", detail: `${(trainSize / 1000).toFixed(0)}K (70%)`, pct: 70 },
    { name: "Validation Split", detail: `${(valSize / 1000).toFixed(1)}K (15%)`, pct: 15 },
    { name: "Test Split", detail: `${(testSize / 1000).toFixed(1)}K (15%)`, pct: 15 },
    { name: "Vocabulary", detail: `${(vocabSize / 1000).toFixed(0)}K tokens`, pct: 40 },
  ];

  return (
    <div className="panel-card panel-card--corpus">
      <div className="panel-head">
        <div>
          <h2 className="panel-title">Corpus Distribution</h2>
          <p className="panel-sub">Stratified split from {(totalSamples / 1000).toFixed(0)}K clean reviews</p>
        </div>
        <span className="pill-select">{(totalSamples / 1000).toFixed(0)}K</span>
      </div>

      <div className="growth-grid">
        <div className="bubble-cluster">
          {bubbles.map((b) => (
            <div
              key={b.sub}
              className="bubble-node"
              style={{
                width: b.size,
                height: b.size,
                top: b.top,
                left: b.left,
                background: b.bg,
              }}
            >
              <span className="bubble-word">{b.label}</span>
              <span className="bubble-val">{b.sub}</span>
            </div>
          ))}
        </div>

        <div className="token-bars-list" style={{ maxHeight: "none", overflow: "visible" }}>
          {rows.map((r) => (
            <div key={r.name} className="token-bar-item">
              <div className="token-bar-meta">
                <span className="token-bar-name">{r.name}</span>
                <span className="token-bar-num">{r.detail}</span>
              </div>
              <div className="thin-track">
                <div className="thin-fill-blue" style={{ width: `${r.pct}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function DashboardView({ overview, onOpenReport }) {
  const [gaugeModel, setGaugeModel] = useState("GRU");

  const lstmBench = overview?.metrics?.LSTM;
  const gruBench = overview?.metrics?.GRU;
  const cfg = overview?.config;
  const activeBench = gaugeModel === "GRU" ? gruBench : lstmBench;

  const gruAcc = gruBench ? `${(gruBench.accuracy * 100).toFixed(2)}%` : "95.79%";
  const lstmAcc = lstmBench ? `${(lstmBench.accuracy * 100).toFixed(2)}%` : "95.62%";
  const gruTime = gruBench ? gruBench.train_time_sec : 20.72;
  const lstmTime = lstmBench ? lstmBench.train_time_sec : 29.01;
  const speedup = (((lstmTime - gruTime) / lstmTime) * 100).toFixed(1);
  const totalSamples = cfg?.total_samples || 150000;

  return (
    <div className="dashboard-fit-grid">
      {/* Left Column: 2x2 Pure Analytics KPIs + Pill Comparison Chart */}
      <div className="dashboard-fit-col-left">
        <div className="kpi-grid">
          <div className="kpi-card featured">
            <div className="kpi-top">
              <div className="kpi-icon-box">
                <Icon name="cpu" size={18} />
              </div>
              <span className="trend-pill up">+0.17%</span>
            </div>
            <div>
              <div className="kpi-label">GRU Test Accuracy</div>
              <div className="kpi-bottom">
                <div className="kpi-value">{gruAcc}</div>
                <div className="kpi-sub">
                  {gruTime}s train
                  <br />
                  22.5k test
                </div>
              </div>
            </div>
          </div>

          <div className="kpi-card">
            <div className="kpi-top">
              <div className="kpi-icon-box">
                <Icon name="check" size={18} />
              </div>
              <span className="trend-pill up">
                {lstmBench ? `${lstmBench.roc_auc.toFixed(3)} AUC` : "0.985 AUC"}
              </span>
            </div>
            <div>
              <div className="kpi-label">LSTM Test Accuracy</div>
              <div className="kpi-bottom">
                <div className="kpi-value">{lstmAcc}</div>
                <div className="kpi-sub">
                  {lstmTime}s train
                  <br />
                  22.5k test
                </div>
              </div>
            </div>
          </div>

          <div className="kpi-card">
            <div className="kpi-top">
              <div className="kpi-icon-box">
                <Icon name="bolt" size={18} />
              </div>
              <span className="trend-pill up">Faster GRU</span>
            </div>
            <div>
              <div className="kpi-label">Training Speedup</div>
              <div className="kpi-bottom">
                <div className="kpi-value">{speedup}%</div>
                <div className="kpi-sub">
                  {gruTime}s vs {lstmTime}s
                  <br />
                  T4 GPU Colab
                </div>
              </div>
            </div>
          </div>

          <div className="kpi-card">
            <div className="kpi-top">
              <div className="kpi-icon-box">
                <Icon name="database" size={18} />
              </div>
              <span className="trend-pill up">50:50 Split</span>
            </div>
            <div>
              <div className="kpi-label">Balanced Corpus</div>
              <div className="kpi-bottom">
                <div className="kpi-value">{totalSamples.toLocaleString()}</div>
                <div className="kpi-sub">
                  75k Pos · 75k Neg
                  <br />
                  Pre-padded (80)
                </div>
              </div>
            </div>
          </div>
        </div>

        {lstmBench && gruBench ? (
          <PillComparisonChart
            lstm={lstmBench}
            gru={gruBench}
            onOpenReport={onOpenReport}
          />
        ) : (
          <div className="panel-card">
            <div className="panel-sub">Memuat grafik perbandingan metrik...</div>
          </div>
        )}
      </div>

      {/* Right Column: Radial Gauge + Corpus Split Bubble Card */}
      <div className="dashboard-fit-col-right">
        <div className="panel-card panel-card--stat">
          <div className="panel-head">
            <div>
              <h2 className="panel-title">Model Statistic</h2>
              <p className="panel-sub">Evaluation summary on test data</p>
            </div>
            <select
              className="pill-select"
              value={gaugeModel}
              onChange={(e) => setGaugeModel(e.target.value)}
              aria-label="Select model statistic"
            >
              <option value="GRU">GRU</option>
              <option value="LSTM">LSTM</option>
            </select>
          </div>

          <RadialGauge
            accuracy={activeBench?.accuracy || 0.9579}
            precision={activeBench?.precision || 0.9676}
            recall={activeBench?.recall || 0.9476}
            f1={activeBench?.f1_score || 0.9575}
            label={`${gaugeModel} Accuracy`}
            deltaText={gaugeModel === "GRU" ? `Faster ${speedup}%` : "AUC 0.9854"}
          />

          <div className="stat-rows">
            <div className="stat-row">
              <div className="stat-row-left">
                <div className="mini-icon">
                  <span className="ring-dot" style={{ background: "#4453FF" }} />
                </div>
                <span>Precision</span>
              </div>
              <div className="stat-row-right">
                <span>
                  {activeBench ? `${(activeBench.precision * 100).toFixed(2)}%` : "-"}
                </span>
                <span className="trend-pill up">High</span>
              </div>
            </div>

            <div className="stat-row">
              <div className="stat-row-left">
                <div className="mini-icon">
                  <span className="ring-dot" style={{ background: "#6E7BFF" }} />
                </div>
                <span>Recall</span>
              </div>
              <div className="stat-row-right">
                <span>
                  {activeBench ? `${(activeBench.recall * 100).toFixed(2)}%` : "-"}
                </span>
                <span className="trend-pill up">Stable</span>
              </div>
            </div>

            <div className="stat-row">
              <div className="stat-row-left">
                <div className="mini-icon">
                  <span className="ring-dot" style={{ background: "#EF4444" }} />
                </div>
                <span>F1-Score</span>
              </div>
              <div className="stat-row-right">
                <span>
                  {activeBench ? `${(activeBench.f1_score * 100).toFixed(2)}%` : "-"}
                </span>
                <span className="trend-pill up">
                  {activeBench ? activeBench.roc_auc.toFixed(3) : "-"} AUC
                </span>
              </div>
            </div>
          </div>
        </div>

        <CorpusSplitCard config={cfg} />
      </div>
    </div>
  );
}

function PredictView() {
  const [text, setText] = useState(SAMPLE_REVIEWS[0].text);
  const [explain, setExplain] = useState(true);
  const [explainModel, setExplainModel] = useState("GRU");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [showAllTokens, setShowAllTokens] = useState(false);

  async function runAnalysis(targetText, useExplain, targetExplainModel) {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: targetText,
          explain: useExplain,
          explain_model: targetExplainModel,
          num_features: "all",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menganalisis ulasan.");
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    runAnalysis(SAMPLE_REVIEWS[0].text, true, "GRU");
  }, []);

  function handleSubmit(e) {
    e.preventDefault();
    runAnalysis(text, explain, explainModel);
  }

  const gruLive = result?.gru;
  const lstmLive = result?.lstm;
  const weights = result?.lime?.weights || [];
  const visibleWeights = showAllTokens ? weights : weights.slice(0, 8);
  const maxAbs = Math.max(...weights.map((w) => Math.abs(w.weight)), 0.001);

  return (
    <div className="workspace-grid">
      <form className="panel-card workspace-card" onSubmit={handleSubmit}>
        <div className="panel-head">
          <div>
            <h2 className="panel-title">Analisis Ulasan Hotel</h2>
            <p className="panel-sub">
              Masukkan ulasan berbahasa Inggris untuk prediksi GRU &amp; LSTM beserta LIME
            </p>
          </div>
          <span className="pill-select">
            {result?.agreement === false ? "Models Differ" : "Agreement"}
          </span>
        </div>

        <div className="sample-pills">
          {SAMPLE_REVIEWS.map((s) => (
            <button
              key={s.label}
              type="button"
              className="chip-btn"
              onClick={() => {
                setText(s.text);
                runAnalysis(s.text, explain, explainModel);
              }}
            >
              {s.label}
            </button>
          ))}
        </div>

        <textarea
          className="review-box"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Write or paste an English hotel review..."
        />

        <div className="analyzer-footer">
          <div className="analyzer-opts">
            <label className="toggle-check">
              <input
                type="checkbox"
                checked={explain}
                onChange={(e) => setExplain(e.target.checked)}
              />
              LIME Highlight
            </label>

            {explain && (
              <div className="seg-group">
                {["GRU", "LSTM"].map((m) => (
                  <button
                    key={m}
                    type="button"
                    className={explainModel === m ? "active" : ""}
                    onClick={() => {
                      setExplainModel(m);
                      if (text.trim()) runAnalysis(text, true, m);
                    }}
                  >
                    {m}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Analyzing..." : "Analyze Sentiment"}
          </button>
        </div>

        {error && <div className="error-box">{error}</div>}

        <SentimentDetailPanel result={result} />
      </form>

      <div className="panel-card workspace-card">
        <div className="panel-head">
          <div>
            <h2 className="panel-title">Hasil &amp; Pengaruh Kata</h2>
            <p className="panel-sub">Perbandingan skor prediksi dan bobot LIME tiap kata</p>
          </div>
        </div>

        <div className="live-models-list">
          {[
            { name: "GRU", data: gruLive },
            { name: "LSTM", data: lstmLive },
          ].map(({ name, data }) => {
            const isPos = !data || data.prob_positive >= 0.5;
            const pct = data
              ? ((isPos ? data.prob_positive : data.prob_negative) * 100).toFixed(1)
              : "0.0";
            const label = data?.label || "-";
            const pill = label === "Positif" ? "up" : label === "Negatif" ? "down" : "neutral";
            return (
              <div key={name} className="live-model-row">
                <div className="live-model-top">
                  <div className="live-model-id">
                    <span className="live-model-name">{name}</span>
                    <span className={`trend-pill ${pill}`}>{label}</span>
                  </div>
                  <div className="live-model-nums">
                    <strong>{pct}%</strong>
                    <span>{data ? `${data.inference_ms.toFixed(1)} ms` : ""}</span>
                  </div>
                </div>
                <div className="thin-track" style={{ height: 6 }}>
                  <div
                    className={isPos ? "thin-fill-blue" : "thin-fill-red"}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="tokens-section">
          <div className="tokens-head">
            <span className="lime-detail-title">
              Bobot Kata LIME ({weights.length} kata)
            </span>
            {weights.length > 8 && (
              <button
                type="button"
                className="subtle-link-btn"
                onClick={() => setShowAllTokens((v) => !v)}
              >
                {showAllTokens ? "Tampilkan ringkas" : `Lihat semua (${weights.length})`}
              </button>
            )}
          </div>

          {visibleWeights.length === 0 ? (
            <div className="panel-sub">Aktifkan LIME untuk melihat pengaruh tiap kata.</div>
          ) : (
            <div className="tokens-clean-list">
              {visibleWeights.map((item) => {
                const isPos = item.weight >= 0;
                const pct = Math.min(100, (Math.abs(item.weight) / maxAbs) * 100);
                return (
                  <div key={item.word} className="token-clean-row">
                    <span className="token-clean-word">{item.word}</span>
                    <div className="thin-track">
                      <div
                        className={isPos ? "thin-fill-blue" : "thin-fill-red"}
                        style={{ width: `${pct.toFixed(0)}%` }}
                      />
                    </div>
                    <span className={`lime-all-val ${isPos ? "pos" : "neg"}`}>
                      {isPos ? "+" : ""}
                      {item.weight.toFixed(3)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ReportView({ overview }) {
  const lstm = overview?.metrics?.LSTM;
  const gru = overview?.metrics?.GRU;

  return (
    <div className="stack-col">
      {lstm && gru && <PillComparisonChart lstm={lstm} gru={gru} />}

      {lstm && gru && (
        <div className="table-card">
          <table>
            <thead>
              <tr>
                <th>Model</th>
                <th>Accuracy</th>
                <th>Precision</th>
                <th>Recall</th>
                <th>F1-Score</th>
                <th>ROC-AUC</th>
                <th>Train Time</th>
                <th>Params</th>
              </tr>
            </thead>
            <tbody>
              {[lstm, gru].map((m) => (
                <tr key={m.model}>
                  <td style={{ fontWeight: 600 }}>{m.model}</td>
                  <td className="num">{(m.accuracy * 100).toFixed(2)}%</td>
                  <td className="num">{(m.precision * 100).toFixed(2)}%</td>
                  <td className="num">{(m.recall * 100).toFixed(2)}%</td>
                  <td className="num">{(m.f1_score * 100).toFixed(2)}%</td>
                  <td className="num">{m.roc_auc.toFixed(4)}</td>
                  <td className="num">{m.train_time_sec}s</td>
                  <td className="num">{m.total_params.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="charts-2col">
        <div className="panel-card img-card">
          <div className="panel-head">
            <div>
              <h2 className="panel-title">Training History</h2>
              <p className="panel-sub">Accuracy and loss across epochs</p>
            </div>
          </div>
          <img src="/artifacts/training_history.png" alt="Training History" />
        </div>

        <div className="panel-card img-card">
          <div className="panel-head">
            <div>
              <h2 className="panel-title">Confusion Matrices</h2>
              <p className="panel-sub">Test set breakdown (22,500 reviews)</p>
            </div>
          </div>
          <img src="/artifacts/confusion_matrices.png" alt="Confusion Matrices" />
        </div>
      </div>
    </div>
  );
}

function BatchView() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [rows, setRows] = useState([]);
  const [truncated, setTruncated] = useState(false);

  async function handleUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setLoading(true);
    setRows([]);
    setTruncated(false);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/predict-batch", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal memproses file.");
      setRows(data.results || []);
      setTruncated(Boolean(data.truncated));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function downloadCsv() {
    if (!rows.length) return;
    const headers = [
      "id",
      "review",
      "lstm_prob_positive",
      "lstm_label",
      "gru_prob_positive",
      "gru_label",
    ];
    const esc = (v) => `"${String(v).replace(/"/g, '""')}"`;
    const lines = [
      headers.join(","),
      ...rows.map((r) => headers.map((h) => esc(r[h])).join(",")),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "batch_sentiment_results.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="stack-col">
      <div className="panel-card">
        <div className="panel-head">
          <div>
            <h2 className="panel-title">Batch Review Prediction</h2>
            <p className="panel-sub">
              Upload `.csv` (kolom `review`/`text`) atau `.txt` (1 ulasan per baris, maks. 200)
            </p>
          </div>
          {rows.length > 0 && (
            <button type="button" className="btn-primary" onClick={downloadCsv}>
              Download CSV
            </button>
          )}
        </div>

        <input
          type="file"
          accept=".csv,.txt"
          onChange={handleUpload}
          disabled={loading}
        />
        {loading && <p className="panel-sub" style={{ marginTop: 10 }}>Memproses ulasan...</p>}
        {error && <div className="error-box">{error}</div>}
        {truncated && <p className="panel-sub">File berisi lebih dari 200 ulasan valid. Hanya 200 ulasan pertama diproses.</p>}
      </div>

      {rows.length > 0 && (
        <div className="table-card">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Review</th>
                <th>LSTM</th>
                <th>GRU</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="num">{r.id}</td>
                  <td>{r.review}</td>
                  <td>
                    <span
                      className={`trend-pill ${
                        r.lstm_label === "Positif" ? "up" : "down"
                      }`}
                    >
                      {r.lstm_label} ({(r.lstm_prob_positive * 100).toFixed(1)}%)
                    </span>
                  </td>
                  <td>
                    <span
                      className={`trend-pill ${
                        r.gru_label === "Positif" ? "up" : "down"
                      }`}
                    >
                      {r.gru_label} ({(r.gru_prob_positive * 100).toFixed(1)}%)
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function DatasetView({ overview }) {
  const cfg = overview?.config || {};

  return (
    <div className="stack-col">
      <div className="kpi-grid" style={{ gridTemplateColumns: "repeat(4, minmax(0, 1fr))" }}>
        <div className="kpi-card featured">
          <div className="kpi-label">Raw Dataset</div>
          <div className="kpi-value">{(cfg.raw_total_rows || 515738).toLocaleString()}</div>
          <div className="kpi-sub" style={{ textAlign: "left" }}>515K Europe Reviews</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Balanced Samples</div>
          <div className="kpi-value">{(cfg.total_samples || 150000).toLocaleString()}</div>
          <div className="kpi-sub" style={{ textAlign: "left" }}>75k Pos · 75k Neg</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Vocabulary Size</div>
          <div className="kpi-value">{(cfg.vocab_size || 20000).toLocaleString()}</div>
          <div className="kpi-sub" style={{ textAlign: "left" }}>Fit on Train Split Only</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Sequence Padding</div>
          <div className="kpi-value">
            {(cfg.padding || "pre").toUpperCase()} · {cfg.max_len || 80}
          </div>
          <div className="kpi-sub" style={{ textAlign: "left" }}>Padding di awal; gunakan 80 token pertama</div>
        </div>
      </div>

      <div className="panel-card img-card">
        <div className="panel-head">
          <div>
            <h2 className="panel-title">Exploratory Data Analysis</h2>
            <p className="panel-sub">
              Distribusi kelas seimbang dan panjang kata setelah pembersihan placeholder noise
            </p>
          </div>
        </div>
        <img src="/artifacts/eda_class_length.png" alt="EDA Class and Length" />
      </div>
    </div>
  );
}

function FineTuningView({ overview }) {
  const experiments = overview?.experiments || [];
  const baselineVerified = experiments[0]?.evidence === "Artefak eksperimen ulang";

  return (
    <div className="stack-col">
      <div className="panel-card">
        <h2 className="panel-title">Status Bukti Eksperimen</h2>
        <p className="panel-sub">
          {baselineVerified
            ? "Hasil eksperimen ulang baseline tersedia. Perbandingan mengubah padding dan patience bersamaan sehingga tidak mengisolasi pengaruh padding."
            : "Baseline merupakan catatan historis yang belum dilengkapi artefak. Selisih terhadap baseline belum dapat dianggap sebagai peningkatan terverifikasi. Notebook menyediakan eksperimen baseline opsional pada split yang sama."}
          {" "}Evaluasi akhir tersedia di models/evaluation_metrics.json.
        </p>
      </div>
      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>Stage</th>
              <th>Experiment</th>
              <th>Configuration</th>
              <th>LSTM Acc</th>
              <th>GRU Acc</th>
              <th>Insight</th>
              <th>Bukti</th>
            </tr>
          </thead>
          <tbody>
            {experiments.map((ex) => (
              <tr key={ex.step}>
                <td className="num">{ex.step}</td>
                <td style={{ fontWeight: 600 }}>{ex.change}</td>
                <td className="num" style={{ fontSize: "0.78rem" }}>{ex.setting}</td>
                <td>
                  <span className="trend-pill neutral">{ex.lstm_acc}</span>
                </td>
                <td>
                  <span className="trend-pill up">{ex.gru_acc}</span>
                </td>
                <td>{ex.notes}</td>
                <td>{ex.evidence}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="panel-card img-card">
        <div className="panel-head">
          <div>
            <h2 className="panel-title">Final Test Benchmark</h2>
            <p className="panel-sub">Perbandingan akhir LSTM vs GRU setelah pre-padding</p>
          </div>
        </div>
        <img src="/artifacts/model_comparison.png" alt="Model Comparison Chart" />
      </div>
    </div>
  );
}

const PAGE_TITLES = {
  dashboard: {
    title: "Sentiment Report",
    sub: "Hotel Reviews NLP Benchmark (LSTM vs GRU)",
  },
  predict: {
    title: "Predict Sentiment",
    sub: "Live English hotel review inference with GRU, LSTM & LIME XAI",
  },
  batch: { title: "Batch Prediction", sub: "Analyze multiple reviews from CSV or TXT files" },
  report: { title: "Model Report", sub: "Test metrics, training curves, and confusion matrices" },
  dataset: { title: "Dataset & EDA", sub: "515K Hotel Reviews Data in Europe · Preprocessing pipeline" },
  tuning: { title: "Fine-Tuning Log", sub: "Experiment tracking from post-padding to pre-padding" },
};

const NAV_GROUPS = [
  {
    section: "Workspace",
    shortSection: "Work",
    items: [
      { id: "dashboard", label: "Dashboard", icon: "home", shortcut: "1" },
      { id: "predict", label: "Predict Sentiment", icon: "search", shortcut: "2" },
      { id: "batch", label: "Batch Check", icon: "layers", shortcut: "3" },
    ],
  },
  {
    section: "Analytics",
    shortSection: "Data",
    items: [
      { id: "report", label: "Model Report", icon: "report", shortcut: "4" },
      { id: "dataset", label: "Dataset & EDA", icon: "database", shortcut: "5" },
      { id: "tuning", label: "Fine-Tuning Log", icon: "sliders", shortcut: "6" },
    ],
  },
];

const THEMES = [
  { id: "light", label: "Light", icon: "sun" },
  { id: "warm", label: "Warm", icon: "coffee" },
  { id: "dark", label: "Dark", icon: "moon" },
];

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [overview, setOverview] = useState(null);
  const [isOnline, setIsOnline] = useState(true);
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem("hs_sidebar_collapsed") === "1";
    } catch {
      return false;
    }
  });
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem("hs_theme") || "light";
    } catch {
      return "light";
    }
  });

  useEffect(() => {
    fetch("/api/overview")
      .then((res) => {
        setIsOnline(res.ok);
        return res.ok ? res.json() : null;
      })
      .then((data) => {
        if (data) setOverview(data);
      })
      .catch(() => setIsOnline(false));
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("hs_theme", theme);
    } catch {}
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem("hs_sidebar_collapsed", collapsed ? "1" : "0");
    } catch {}
  }, [collapsed]);

  useEffect(() => {
    function handleKeyDown(e) {
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const keyMap = {
        1: "dashboard",
        2: "predict",
        3: "batch",
        4: "report",
        5: "dataset",
        6: "tuning",
      };
      if (keyMap[e.key]) {
        setPage(keyMap[e.key]);
      } else if (e.key === "[") {
        setCollapsed((v) => !v);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  function cycleTheme() {
    const order = ["light", "warm", "dark"];
    const next = order[(order.indexOf(theme) + 1) % order.length];
    setTheme(next);
  }

  const meta = PAGE_TITLES[page] || PAGE_TITLES.dashboard;
  const isDashboardFit = page === "dashboard";

  return (
    <div
      className={`dashboard-layout ${collapsed ? "sidebar-collapsed" : ""} ${isDashboardFit ? "dashboard-layout--fit" : ""}`}
      data-theme={theme}
    >
      <aside className="sidebar">
        <div>
          <div className="brand-row">
            <div className="brand-left">
              <div className="brand-logo" title="HotelSense">
                <Icon name="cpu" size={18} />
              </div>
              {!collapsed && <span className="brand-title">HotelSense</span>}
            </div>
            <button
              type="button"
              className="collapse-btn"
              onClick={() => setCollapsed((v) => !v)}
              title={collapsed ? "Expand sidebar ([)" : "Collapse sidebar ([)"}
              aria-label="Toggle sidebar"
            >
              <Icon name="sidebar-toggle" size={15} />
            </button>
          </div>

          {NAV_GROUPS.map((group) => (
            <div key={group.section}>
              <div className="nav-section-label">
                {collapsed ? group.shortSection : group.section}
              </div>
              <div className="nav-list">
                {group.items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`nav-item ${page === item.id ? "active" : ""}`}
                    onClick={() => setPage(item.id)}
                    title={
                      collapsed
                        ? `${item.label} (${item.shortcut})`
                        : `Shortcut: ${item.shortcut}`
                    }
                  >
                    <span className="nav-item-main">
                      <Icon name={item.icon} size={17} />
                      {!collapsed && <span>{item.label}</span>}
                    </span>
                    {!collapsed && <span className="kbd-hint">{item.shortcut}</span>}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="sidebar-footer">
          {!collapsed ? (
            <>
              <div className="theme-switcher-label">Eye Comfort</div>
              <div className="theme-seg" role="group" aria-label="Theme appearance">
                {THEMES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className={`theme-seg-btn ${theme === t.id ? "active" : ""}`}
                    onClick={() => setTheme(t.id)}
                  >
                    <Icon name={t.icon} size={13} />
                    <span>{t.label}</span>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <button
              type="button"
              className="theme-cycle-btn"
              onClick={cycleTheme}
              title={`Theme: ${theme} (click to switch)`}
              aria-label="Cycle theme"
            >
              <Icon
                name={theme === "dark" ? "moon" : theme === "warm" ? "coffee" : "sun"}
                size={15}
              />
            </button>
          )}

          <div
            className="status-pill"
            title={isOnline ? "LSTM & GRU models ready" : "Backend offline"}
          >
            <span className="status-left">
              <span className={`status-dot ${isOnline ? "" : "offline"}`} />
              {!collapsed && <span>{isOnline ? "Models Ready" : "Offline"}</span>}
            </span>
            {!collapsed && <span className="status-meta">150k · LIME</span>}
          </div>
        </div>
      </aside>

      <main className={`main-content ${isDashboardFit ? "main-content--fit" : ""}`}>
        <header className="header-bar">
          <div>
            <h1 className="header-title">{meta.title}</h1>
            <p className="header-sub">{meta.sub}</p>
          </div>

          <div className="header-actions">
            <button
              type="button"
              className="icon-circle-btn"
              title="Predict Sentiment"
              onClick={() => setPage("predict")}
            >
              <Icon name="search" size={16} />
            </button>
            <button
              type="button"
              className="icon-circle-btn"
              title="Model Report"
              onClick={() => setPage("report")}
            >
              <Icon name="bell" size={16} />
            </button>
            <div className="profile-pill">
              <div className="avatar-circle">SF</div>
              <div>
                <div className="profile-name">Sandi Fariz A.</div>
                <div className="profile-role">202310370311076 · 7B</div>
              </div>
            </div>
          </div>
        </header>

        {page === "dashboard" && (
          <DashboardView
            overview={overview}
            onOpenReport={() => setPage("report")}
          />
        )}
        {page === "predict" && <PredictView />}
        {page === "batch" && <BatchView />}
        {page === "report" && <ReportView overview={overview} />}
        {page === "dataset" && <DatasetView overview={overview} />}
        {page === "tuning" && <FineTuningView overview={overview} />}
      </main>
    </div>
  );
}
