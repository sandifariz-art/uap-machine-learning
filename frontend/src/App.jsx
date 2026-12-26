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

  const cx = 92;
  const cy = 104;
  const startAngle = -90;
  const maxSweep = 250;

  const rings = [
    { r: 78, color: "#4453FF", sweep: maxSweep * Math.min(0.95, 0.45 + precRatio * 0.5) },
    { r: 61, color: "#6E7BFF", sweep: maxSweep * Math.min(0.82, 0.38 + recRatio * 0.42) },
    { r: 44, color: "#EF4444", sweep: maxSweep * Math.min(0.68, 0.3 + f1Ratio * 0.36) },
  ];

  return (
    <div className="gauge-hero">
      <svg className="gauge-svg" width="210" height="196" viewBox="0 0 210 196">
        {rings.map((ring) => (
          <g key={ring.r}>
            <path
              d={describeArcCCW(cx, cy, ring.r, startAngle, maxSweep)}
              fill="none"
              stroke="#ECEEF5"
              strokeWidth="8.5"
              strokeLinecap="round"
            />
            <path
              d={describeArcCCW(cx, cy, ring.r, startAngle, ring.sweep)}
              fill="none"
              stroke={ring.color}
              strokeWidth="8.5"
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

function PillComparisonChart({ lstm, gru }) {
  const [hoveredIdx, setHoveredIdx] = useState(1);

  const items = [
    { label: "Accuracy", lstmVal: lstm.accuracy * 100, gruVal: gru.accuracy * 100 },
    { label: "Precision", lstmVal: lstm.precision * 100, gruVal: gru.precision * 100 },
    { label: "Recall", lstmVal: lstm.recall * 100, gruVal: gru.recall * 100 },
    { label: "F1-Score", lstmVal: lstm.f1_score * 100, gruVal: gru.f1_score * 100 },
    { label: "ROC-AUC", lstmVal: lstm.roc_auc * 100, gruVal: gru.roc_auc * 100 },
  ];

  const toHeight = (pct) => {
    const clamped = Math.max(85, Math.min(100, pct));
    return Math.round(35 + ((clamped - 85) / 15) * 105);
  };

  return (
    <div className="panel-card">
      <div className="panel-head">
        <div>
          <h2 className="panel-title">Metric Comparison</h2>
          <p className="panel-sub">LSTM vs GRU evaluation on 22,500 test reviews</p>
        </div>
        <span className="pill-select">Test Set</span>
      </div>

      <div className="chart-legend">
        <span>
          <span className="legend-dot" style={{ background: "#D8DCE6" }} />
          LSTM
        </span>
        <span>
          <span className="legend-dot" style={{ background: "#4453FF" }} />
          GRU
        </span>
      </div>

      <div className="pill-chart-wrap">
        <div className="pill-bars-grid">
          {items.map((item, idx) => (
            <div
              key={item.label}
              className="pill-group"
              onMouseEnter={() => setHoveredIdx(idx)}
            >
              {hoveredIdx === idx && (
                <div className="dark-tooltip">
                  <div>
                    <span className="legend-dot" style={{ background: "#D8DCE6" }} />
                    <span>{item.lstmVal.toFixed(2)}% LSTM</span>
                  </div>
                  <div>
                    <span className="legend-dot" style={{ background: "#4453FF" }} />
                    <span>{item.gruVal.toFixed(2)}% GRU</span>
                  </div>
                </div>
              )}
              <div className="pill-pair">
                <div
                  className="pill-bar gray"
                  style={{ height: `${toHeight(item.lstmVal)}px` }}
                />
                <div
                  className="pill-bar blue"
                  style={{ height: `${toHeight(item.gruVal)}px` }}
                />
              </div>
              <span className="pill-xaxis">{item.label}</span>
            </div>
          ))}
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

function DashboardView({ overview }) {
  const [text, setText] = useState(SAMPLE_REVIEWS[0].text);
  const [explain, setExplain] = useState(true);
  const [explainModel, setExplainModel] = useState("GRU");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [gaugeModel, setGaugeModel] = useState("GRU");

  const lstmBench = overview?.metrics?.LSTM;
  const gruBench = overview?.metrics?.GRU;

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
  const activeBench = gaugeModel === "GRU" ? gruBench : lstmBench;

  const gruPct = gruLive
    ? ((gruLive.prob_positive >= 0.5 ? gruLive.prob_positive : gruLive.prob_negative) * 100).toFixed(1)
    : "99.9";
  const lstmPct = lstmLive
    ? ((lstmLive.prob_positive >= 0.5 ? lstmLive.prob_positive : lstmLive.prob_negative) * 100).toFixed(1)
    : "100.0";

  return (
    <div className="bento-grid">
      {/* Left Column */}
      <div className="bento-col">
        <div className="kpi-grid">
          <div className="kpi-card featured">
            <div className="kpi-top">
              <div className="kpi-icon-box">
                <Icon name="cpu" size={18} />
              </div>
              <span
                className={`trend-pill ${
                  gruLive?.label === "Negatif" ? "down" : "up"
                }`}
              >
                {gruLive?.label || "Positif"}
              </span>
            </div>
            <div>
              <div className="kpi-label">GRU Prediction</div>
              <div className="kpi-bottom">
                <div className="kpi-value">{gruPct}%</div>
                <div className="kpi-sub">
                  {gruLive ? `${gruLive.inference_ms.toFixed(1)} ms` : "Ready"}
                  <br />
                  Confidence
                </div>
              </div>
            </div>
          </div>

          <div className="kpi-card">
            <div className="kpi-top">
              <div className="kpi-icon-box">
                <Icon name="bolt" size={18} />
              </div>
              <span
                className={`trend-pill ${
                  lstmLive?.label === "Negatif" ? "down" : "up"
                }`}
              >
                {lstmLive?.label || "Positif"}
              </span>
            </div>
            <div>
              <div className="kpi-label">LSTM Prediction</div>
              <div className="kpi-bottom">
                <div className="kpi-value">{lstmPct}%</div>
                <div className="kpi-sub">
                  {lstmLive ? `${lstmLive.inference_ms.toFixed(1)} ms` : "Ready"}
                  <br />
                  Confidence
                </div>
              </div>
            </div>
          </div>

          <div className="kpi-card">
            <div className="kpi-top">
              <div className="kpi-icon-box">
                <Icon name="check" size={18} />
              </div>
              <span className="trend-pill up">+0.17%</span>
            </div>
            <div>
              <div className="kpi-label">GRU Test Accuracy</div>
              <div className="kpi-bottom">
                <div className="kpi-value">
                  {gruBench ? `${(gruBench.accuracy * 100).toFixed(2)}%` : "95.79%"}
                </div>
                <div className="kpi-sub">
                  {gruBench ? `${gruBench.train_time_sec}s train` : "20.72s"}
                  <br />
                  22.5k test
                </div>
              </div>
            </div>
          </div>

          <div className="kpi-card">
            <div className="kpi-top">
              <div className="kpi-icon-box">
                <Icon name="database" size={18} />
              </div>
              <span className="trend-pill up">Balanced</span>
            </div>
            <div>
              <div className="kpi-label">LSTM Test Accuracy</div>
              <div className="kpi-bottom">
                <div className="kpi-value">
                  {lstmBench ? `${(lstmBench.accuracy * 100).toFixed(2)}%` : "95.62%"}
                </div>
                <div className="kpi-sub">
                  {lstmBench ? `${lstmBench.train_time_sec}s train` : "29.01s"}
                  <br />
                  150k samples
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Live Sentiment Analyzer Card */}
        <form className="panel-card" onSubmit={handleSubmit}>
          <div className="panel-head">
            <div>
              <h2 className="panel-title">Live Sentiment Analyzer</h2>
              <p className="panel-sub">
                Test an English hotel review with LSTM, GRU, and LIME explanation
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
      </div>

      {/* Right Column */}
      <div className="bento-col">
        <div className="panel-card">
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
            deltaText={gaugeModel === "GRU" ? "Faster 28.6%" : "AUC 0.9854"}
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

        <WordBubblesCard
          weights={result?.lime?.weights}
          modelName={result?.lime?.model}
        />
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

  async function handleUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setLoading(true);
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
          <div className="kpi-sub" style={{ textAlign: "left" }}>Anti-vanishing gradient</div>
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

  return (
    <div className="stack-col">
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
  dashboard: { title: "Sentiment Report", sub: "Friday · Hotel Reviews NLP Benchmark (LSTM vs GRU)" },
  report: { title: "Model Report", sub: "Test metrics, training curves, and confusion matrices" },
  batch: { title: "Batch Prediction", sub: "Analyze multiple reviews from CSV or TXT files" },
  dataset: { title: "Dataset & EDA", sub: "515K Hotel Reviews Data in Europe · Preprocessing pipeline" },
  tuning: { title: "Fine-Tuning Log", sub: "Experiment tracking from post-padding to pre-padding" },
};

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [overview, setOverview] = useState(null);

  useEffect(() => {
    fetch("/api/overview")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setOverview(data);
      })
      .catch(() => {});
  }, []);

  const meta = PAGE_TITLES[page] || PAGE_TITLES.dashboard;

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div>
          <div className="brand-row">
            <div className="brand-logo">
              <Icon name="cpu" size={18} />
            </div>
            <span className="brand-title">HotelSense</span>
          </div>

          <div className="nav-section-label">Menu</div>
          <div className="nav-list">
            <button
              type="button"
              className={`nav-item ${page === "dashboard" ? "active" : ""}`}
              onClick={() => setPage("dashboard")}
            >
              <Icon name="home" size={17} />
              <span>Dashboard</span>
            </button>
            <button
              type="button"
              className={`nav-item ${page === "report" ? "active" : ""}`}
              onClick={() => setPage("report")}
            >
              <Icon name="report" size={17} />
              <span>Report</span>
            </button>
            <button
              type="button"
              className={`nav-item ${page === "batch" ? "active" : ""}`}
              onClick={() => setPage("batch")}
            >
              <Icon name="layers" size={17} />
              <span>Batch Check</span>
            </button>
          </div>

          <div className="nav-section-label">Analytics</div>
          <div className="nav-list">
            <button
              type="button"
              className={`nav-item ${page === "dataset" ? "active" : ""}`}
              onClick={() => setPage("dataset")}
            >
              <Icon name="database" size={17} />
              <span>Dataset &amp; EDA</span>
            </button>
            <button
              type="button"
              className={`nav-item ${page === "tuning" ? "active" : ""}`}
              onClick={() => setPage("tuning")}
            >
              <Icon name="sliders" size={17} />
              <span>Fine-Tuning Log</span>
            </button>
          </div>
        </div>

        <div className="sidebar-promo">
          <div className="promo-badge">
            <Icon name="bolt" size={15} />
          </div>
          <div className="promo-title">Dual RNN Active</div>
          <div className="promo-desc">
            LSTM 95.62% &amp; GRU 95.79% loaded with LIME explainer.
          </div>
          <button
            type="button"
            className="promo-btn"
            onClick={() => setPage("report")}
          >
            View Full Report
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="header-bar">
          <div>
            <h1 className="header-title">{meta.title}</h1>
            <p className="header-sub">{meta.sub}</p>
          </div>

          <div className="header-actions">
            <button
              type="button"
              className="icon-circle-btn"
              title="Go to Analyzer"
              onClick={() => setPage("dashboard")}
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

        {page === "dashboard" && <DashboardView overview={overview} />}
        {page === "report" && <ReportView overview={overview} />}
        {page === "batch" && <BatchView />}
        {page === "dataset" && <DatasetView overview={overview} />}
        {page === "tuning" && <FineTuningView overview={overview} />}
      </main>
    </div>
  );
}
