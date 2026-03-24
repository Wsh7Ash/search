import { useState, useEffect, useRef, useCallback } from "react";

function generateArray(size) {
  return Array.from({ length: size }, () => Math.floor(Math.random() * 90) + 10);
}

function sleep(ms) {
  return new Promise((res) => setTimeout(res, ms));
}

export default function InterpolationSearchVisualizer() {
  const [arraySize, setArraySize] = useState(30);
  const [speed, setSpeed] = useState(50);
  const [arr, setArr] = useState(() => generateArray(30));
  const [sortedArr, setSortedArr] = useState([]);
  const [colors, setColors] = useState({});
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [searchTarget, setSearchTarget] = useState("");
  const [stats, setStats] = useState({ comparisons: 0, index: -1, probes: 0 });
  const [logLines, setLogLines] = useState([]);
  const [currentPos, setCurrentPos] = useState({ pos: 0, low: 0, high: 0 });
  const [formula, setFormula] = useState("");
  const stopRef = useRef(false);
  const logRef = useRef(null);

  const addLog = useCallback((msg, type = "info") => {
    setLogLines((prev) => {
      const next = [...prev.slice(-20), { msg, type, id: Date.now() + Math.random() }];
      return next;
    });
  }, []);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [logLines]);

  const reset = useCallback((size = arraySize) => {
    stopRef.current = true;
    setTimeout(() => {
      const newArr = generateArray(size);
      setArr(newArr);
      setSortedArr([]);
      setColors({});
      setRunning(false);
      setDone(false);
      setStats({ comparisons: 0, index: -1, probes: 0 });
      setCurrentPos({ pos: 0, low: 0, high: 0 });
      setFormula("");
      setLogLines([{ msg: `> Array regenerated (n=${size})`, type: "system", id: Date.now() }]);
      stopRef.current = false;
    }, 100);
  }, [arraySize]);

  useEffect(() => { reset(arraySize); }, [arraySize]);

  const delay = useCallback(() => sleep(Math.max(5, 500 - speed * 4.9)), [speed]);

  const updateArr = (a) => setArr([...a]);
  const updateColors = (c) => setColors({ ...c });

  async function interpolationSearch(a, target, cmp) {
    const n = a.length;
    const sorted = [...a].sort((x, y) => x - y);
    setSortedArr(sorted);
    addLog(`> Interpolation search for ${target}`, "system");
    addLog(`Array sorted first`, "system");
    setArr(sorted);
    await delay(); await delay();
    
    let low = 0;
    let high = n - 1;
    
    while (low <= high && target >= sorted[low] && target <= sorted[high]) {
      if (stopRef.current) return -1;
      
      // Calculate position using interpolation formula
      const pos = low + Math.floor(((target - sorted[low]) * (high - low)) / (sorted[high] - sorted[low]));
      
      setCurrentPos({ pos, low, high });
      
      // Calculate formula for display
      const formulaStr = `pos = ${low} + ((${target} - ${sorted[low]}) × (${high} - ${low})) / (${sorted[high]} - ${sorted[low]})`;
      setFormula(formulaStr);
      
      // Update colors
      const rangeColors = {};
      for (let i = 0; i < n; i++) {
        if (i < low || i > high) {
          rangeColors[i] = "visited";
        } else if (i === pos) {
          rangeColors[i] = "pivot";
        } else {
          rangeColors[i] = "compare";
        }
      }
      updateColors(rangeColors);
      
      cmp(); 
      addLog(`Formula: ${formulaStr}`);
      addLog(`Checking a[${pos}]=${sorted[pos]}`);
      await delay();
      
      if (sorted[pos] === target) {
        updateColors({ [pos]: "found" });
        addLog(`✓ Found ${target} at index ${pos}!`, "found");
        return pos;
      }
      
      if (sorted[pos] < target) {
        addLog(`${sorted[pos]} < ${target}, search right`, "system");
        low = pos + 1;
      } else {
        addLog(`${sorted[pos]} > ${target}, search left`, "system");
        high = pos - 1;
      }
      
      setStats(s => ({ ...s, probes: s.probes + 1 }));
    }
    
    addLog(`✗ ${target} not found`, "error");
    return -1;
  }

  const run = async () => {
    if (running) return;
    setRunning(true); 
    setDone(false);
    stopRef.current = false;
    setLogLines([{ msg: "> Starting Interpolation Search...", type: "system", id: Date.now() }]);
    
    const a = [...arr];
    let comparisons = 0;
    const cmp = () => { comparisons++; setStats((s) => ({ ...s, comparisons: comparisons })); };
    
    const target = parseInt(searchTarget);
    if (isNaN(target)) { 
      addLog("Enter a valid number to search.", "error"); 
      setRunning(false); 
      return; 
    }
    
    const result = await interpolationSearch(a, target, cmp);
    
    if (!stopRef.current) {
      setDone(true);
      setStats((s) => ({ ...s, index: result }));
      addLog(`> Done! ${comparisons} comparisons, ${stats.probes} probes.`, "found");
    }
    setRunning(false);
  };

  const COLOR_MAP = {
    compare: "#f59e0b",
    swap: "#ef4444",
    sorted: "#10b981",
    found: "#06b6d4",
    pivot: "#a855f7",
    visited: "#374151",
  };

  const displayArr = sortedArr.length > 0 ? sortedArr : arr;
  const maxVal = Math.max(...displayArr);

  return (
    <div style={{
      minHeight: "100vh", background: "#030712",
      fontFamily: "'Courier New', monospace", color: "#e2e8f0",
      display: "flex", flexDirection: "column", padding: "20px"
    }}>
      <div style={{
        background: "linear-gradient(90deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)",
        borderBottom: "1px solid #1e3a5f", padding: "16px 24px",
        borderRadius: "8px 8px 0 0", marginBottom: "20px"
      }}>
        <h1 style={{ color: "#38bdf8", fontSize: "24px", margin: 0, textAlign: "center" }}>
          ◈ INTERPOLATION SEARCH VISUALIZER ◈
        </h1>
        <p style={{ color: "#64748b", fontSize: "14px", margin: "8px 0 0 0", textAlign: "center" }}>
          Time: O(log log n) | Space: O(1) | Best for uniformly distributed data
        </p>
        {sortedArr.length > 0 && (
          <p style={{ color: "#10b981", fontSize: "12px", margin: "4px 0 0 0", textAlign: "center" }}>
            ✓ Array sorted for interpolation search
          </p>
        )}
        {formula && (
          <div style={{ 
            background: "rgba(168,85,247,0.1)", 
            border: "1px solid #a855f7", 
            borderRadius: "4px", 
            padding: "8px", 
            margin: "8px 0 0 0",
            fontSize: "11px", 
            color: "#a855f7",
            fontFamily: "monospace",
            wordBreak: "break-all"
          }}>
            <strong>Formula:</strong> {formula}
          </div>
        )}
      </div>

      <div style={{ display: "flex", gap: "20px", flex: 1 }}>
        {/* Controls */}
        <div style={{
          width: "280px", background: "#0d1117", border: "1px solid #1e3a5f",
          borderRadius: "8px", padding: "20px", display: "flex", flexDirection: "column", gap: "16px"
        }}>
          <div>
            <label style={{ color: "#64748b", fontSize: "12px", display: "block", marginBottom: "8px" }}>
              Array Size: {arraySize}
            </label>
            <input type="range" min="10" max="50" value={arraySize} disabled={running}
              onChange={(e) => setArraySize(+e.target.value)}
              style={{ width: "100%", accentColor: "#38bdf8" }} />
          </div>

          <div>
            <label style={{ color: "#64748b", fontSize: "12px", display: "block", marginBottom: "8px" }}>
              Speed: {speed}%
            </label>
            <input type="range" min="1" max="100" value={speed}
              onChange={(e) => setSpeed(+e.target.value)}
              style={{ width: "100%", accentColor: "#38bdf8" }} />
          </div>

          <div>
            <label style={{ color: "#64748b", fontSize: "12px", display: "block", marginBottom: "8px" }}>
              Target Value
            </label>
            <input type="number" value={searchTarget} onChange={(e) => setSearchTarget(e.target.value)}
              placeholder="e.g. 42" disabled={running}
              style={{
                width: "100%", padding: "8px", background: "#0f172a", border: "1px solid #1e3a5f",
                color: "#38bdf8", fontSize: "13px", borderRadius: "4px", boxSizing: "border-box",
                outline: "none"
              }} />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <button onClick={run} disabled={running}
              style={{
                padding: "12px", background: running ? "#1e293b" : "linear-gradient(135deg, #6366f1, #a855f7)",
                border: "none", color: running ? "#475569" : "white", cursor: running ? "not-allowed" : "pointer",
                fontSize: "12px", letterSpacing: "2px", textTransform: "uppercase", borderRadius: "6px",
                fontFamily: "inherit", transition: "all 0.2s"
              }}>
              {running ? "● SEARCHING..." : "🔍 SEARCH"}
            </button>
            <button onClick={() => reset()} disabled={running && !stopRef.current}
              style={{
                padding: "10px", background: "transparent", border: "1px solid #1e3a5f",
                color: "#64748b", cursor: "pointer", fontSize: "11px", letterSpacing: "1px",
                textTransform: "uppercase", borderRadius: "6px", fontFamily: "inherit"
              }}>⟳ RESET</button>
            <button onClick={() => { stopRef.current = true; setRunning(false); }} disabled={!running}
              style={{
                padding: "10px", background: "transparent", border: "1px solid #ef4444",
                color: "#ef4444", cursor: "pointer", fontSize: "11px", letterSpacing: "1px",
                textTransform: "uppercase", borderRadius: "6px", fontFamily: "inherit"
              }}>⏸ STOP</button>
          </div>

          <div style={{ background: "#0f172a", border: "1px solid #1e3a5f", borderRadius: "6px", padding: "12px" }}>
            <h3 style={{ color: "#64748b", fontSize: "12px", margin: "0 0 8px 0" }}>STATS</h3>
            <div style={{ fontSize: "11px", lineHeight: "1.8" }}>
              <div><span style={{ color: "#475569" }}>Comparisons: </span><span style={{ color: "#f59e0b" }}>{stats.comparisons}</span></div>
              <div><span style={{ color: "#475569" }}>Found Index: </span><span style={{ color: "#06b6d4" }}>{stats.index}</span></div>
              <div><span style={{ color: "#475569" }}>Probes: </span><span style={{ color: "#a855f7" }}>{stats.probes}</span></div>
              {currentPos.pos > 0 && (
                <div><span style={{ color: "#475569" }}>Current Pos: </span><span style={{ color: "#f59e0b" }}>{currentPos.pos}</span></div>
              )}
            </div>
          </div>

          <div>
            <h3 style={{ color: "#64748b", fontSize: "12px", margin: "0 0 8px 0" }}>LEGEND</h3>
            {[
              ["#f59e0b", "Search Range"],
              ["#a855f7", "Formula Position"],
              ["#06b6d4", "Found"],
              ["#374151", "Excluded"],
            ].map(([c, l]) => (
              <div key={l} style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                <div style={{ width: 10, height: 10, background: c, borderRadius: "2px" }} />
                <span style={{ fontSize: "10px", color: "#475569" }}>{l}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Main Content */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "20px" }}>
          {/* Visualizer */}
          <div style={{
            background: "#0d1117", border: "1px solid #1e3a5f", borderRadius: "8px",
            padding: "24px", flex: 1, display: "flex", alignItems: "flex-end",
            gap: "2px", position: "relative", minHeight: "300px"
          }}>
            {displayArr.map((val, i) => {
              const colorKey = colors[i];
              const barColor = colorKey ? COLOR_MAP[colorKey] : "#1e3a5f";
              const isCurrentPos = i === currentPos.pos;
              return (
                <div key={i} style={{
                  flex: 1, height: `${(val / maxVal) * 85}%`,
                  background: barColor,
                  boxShadow: colorKey ? `0 0 8px ${barColor}` : "none",
                  transition: "height 0.05s ease, background 0.1s ease, box-shadow 0.1s ease",
                  borderRadius: "2px 2px 0 0", minWidth: "2px",
                  border: isCurrentPos ? "2px solid #38bdf8" : "none",
                  display: "flex", alignItems: "flex-end", justifyContent: "center",
                  paddingBottom: "4px", fontSize: "10px", color: "white", fontWeight: "bold"
                }}>
                  {val}
                </div>
              );
            })}

            {done && (
              <div style={{
                position: "absolute", top: "50%", left: "50%",
                transform: "translate(-50%, -50%)",
                background: "rgba(3,7,18,0.9)", border: "1px solid #06b6d4",
                padding: "12px 24px", borderRadius: "8px",
                color: "#06b6d4", fontSize: "16px", letterSpacing: "2px",
                boxShadow: "0 0 30px rgba(6,182,212,0.3)"
              }}>
                ✓ FOUND
              </div>
            )}
          </div>

          {/* Log */}
          <div style={{
            background: "#0d1117", border: "1px solid #1e3a5f", borderRadius: "8px",
            padding: "16px", height: "150px", overflow: "hidden"
          }}>
            <h3 style={{ color: "#64748b", fontSize: "12px", margin: "0 0 8px 0" }}>SEARCH LOG</h3>
            <div ref={logRef} style={{ height: "100px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "2px" }}>
              {logLines.map((l) => (
                <div key={l.id} style={{
                  fontSize: "11px", fontFamily: "monospace", lineHeight: "1.5",
                  color: l.type === "system" ? "#38bdf8"
                    : l.type === "swap" ? "#ef4444"
                    : l.type === "found" ? "#06b6d4"
                    : l.type === "error" ? "#f87171"
                    : l.type === "pivot" ? "#a855f7"
                    : "#475569"
                }}>
                  {l.msg}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
