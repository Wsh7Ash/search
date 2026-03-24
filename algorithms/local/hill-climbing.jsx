import { useState, useEffect, useRef, useCallback } from "react";

function generateLandscape() {
  const size = 100; // Support up to 1000 items
  const landscape = [];
  
  // Generate a random landscape with local maxima
  for (let i = 0; i < size; i++) {
    const height = Math.floor(Math.random() * 100) + 10;
    landscape.push({
      x: i,
      y: height,
      isCurrent: false,
      isVisited: false
    });
  }
  
  return landscape;
}

function sleep(ms) {
  return new Promise((res) => setTimeout(res, ms));
}

export default function HillClimbingVisualizer() {
  const [landscape, setLandscape] = useState(() => generateLandscape());
  const [currentPos, setCurrentPos] = useState(50);
  const [speed, setSpeed] = useState(50);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [stats, setStats] = useState({ steps: 0, maxHeight: 0, finalHeight: 0 });
  const [logLines, setLogLines] = useState([]);
  const [visitedPositions, setVisitedPositions] = useState([]);
  const [variant, setVariant] = useState("steepest"); // steepest, stochastic, restart
  const stopRef = useRef(false);
  const logRef = useRef(null);

  const addLog = useCallback((msg, type = "info") => {
    setLogLines((prev) => {
      const next = [...prev.slice(-15), { msg, type, id: Date.now() + Math.random() }];
      return next;
    });
  }, []);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [logLines]);

  const reset = useCallback(() => {
    stopRef.current = true;
    setTimeout(() => {
      const newLandscape = generateLandscape();
      setLandscape(newLandscape);
      setRunning(false);
      setDone(false);
      setCurrentPos(10);
      setStats({ steps: 0, maxHeight: 0, finalHeight: 0 });
      setLogLines([{ msg: "> Landscape regenerated", type: "system", id: Date.now() }]);
      setVisitedPositions([]);
      stopRef.current = false;
    }, 100);
  }, []);

  const delay = useCallback(() => sleep(Math.max(10, 600 - speed * 5.9)), [speed]);

  const updateLandscape = (newLandscape) => {
    setLandscape(newLandscape);
  };

  async function hillClimbing() {
    const n = landscape.length;
    let current = currentPos;
    let steps = 0;
    let maxHeight = Math.max(...landscape.map(p => p.y));
    
    setCurrentPos(current);
    setVisitedPositions([current]);
    
    addLog(`> Hill Climbing starting at position ${current}`, "system");
    addLog(`> Current height: ${landscape[current].y}`, "system");
    addLog(`> Variant: ${variant}`, "system");
    
    while (!stopRef.current) {
      steps++;
      setStats(prev => ({ ...prev, steps, maxHeight }));
      
      // Update current position visual
      const newLandscape = landscape.map((point, idx) => ({
        ...point,
        isCurrent: idx === current,
        isVisited: visitedPositions.includes(idx)
      }));
      updateLandscape(newLandscape);
      await delay();
      
      // Find neighbors
      const neighbors = [];
      if (current > 0) neighbors.push(current - 1);
      if (current < n - 1) neighbors.push(current + 1);
      
      let nextPos;
      
      if (variant === "steepest") {
        // Steepest Ascent: Choose best neighbor
        let bestNeighbor = current;
        let bestHeight = landscape[current].y;
        
        for (const neighbor of neighbors) {
          if (landscape[neighbor].y > bestHeight) {
            bestHeight = landscape[neighbor].y;
            bestNeighbor = neighbor;
          }
        }
        
        nextPos = bestNeighbor;
        
        if (bestNeighbor === current) {
          addLog(`No better neighbor found at position ${current}`, "info");
          addLog(`Local maximum reached! Height: ${landscape[current].y}`, "found");
          break;
        } else {
          addLog(`Moving from ${current} to ${bestNeighbor} (height: ${landscape[bestNeighbor].y})`, "info");
        }
        
      } else if (variant === "stochastic") {
        // Stochastic Hill Climbing: Random uphill move
        const uphillNeighbors = neighbors.filter(n => landscape[n].y > landscape[current].y);
        
        if (uphillNeighbors.length === 0) {
          addLog(`No uphill neighbors at position ${current}`, "info");
          addLog(`Local maximum reached! Height: ${landscape[current].y}`, "found");
          break;
        }
        
        nextPos = uphillNeighbors[Math.floor(Math.random() * uphillNeighbors.length)];
        addLog(`Stochastic choice: moving to ${nextPos} (height: ${landscape[nextPos].y})`, "info");
        
      } else if (variant === "restart") {
        // Random Restart Hill Climbing
        if (landscape[current].y >= maxHeight * 0.9) {
          addLog(`Near global maximum! Height: ${landscape[current].y}`, "found");
          break;
        }
        
        // With some probability, restart from random position
        if (Math.random() < 0.1 && steps > 5) {
          const restartPos = Math.floor(Math.random() * n);
          addLog(`Random restart! Moving from ${current} to ${restartPos}`, "system");
          current = restartPos;
          setVisitedPositions(prev => [...prev, restartPos]);
          setCurrentPos(restartPos);
          await delay();
          continue;
        }
        
        // Otherwise use steepest ascent
        let bestNeighbor = current;
        let bestHeight = landscape[current].y;
        
        for (const neighbor of neighbors) {
          if (landscape[neighbor].y > bestHeight) {
            bestHeight = landscape[neighbor].y;
            bestNeighbor = neighbor;
          }
        }
        
        nextPos = bestNeighbor;
        
        if (bestNeighbor === current) {
          addLog(`No better neighbor found at position ${current}`, "info");
          addLog(`Local maximum reached! Height: ${landscape[current].y}`, "found");
          break;
        } else {
          addLog(`Moving from ${current} to ${bestNeighbor} (height: ${landscape[bestNeighbor].y})`, "info");
        }
      }
      
      if (nextPos === current) {
        break;
      }
      
      current = nextPos;
      setCurrentPos(current);
      setVisitedPositions(prev => [...prev, current]);
      await delay();
    }
    
    if (!stopRef.current) {
      setStats(prev => ({ ...prev, finalHeight: landscape[current].y }));
      setDone(true);
    }
  }

  const run = async () => {
    if (running) return;
    setRunning(true);
    setDone(false);
    stopRef.current = false;
    setLogLines([{ msg: "> Starting Hill Climbing...", type: "system", id: Date.now() }]);
    setVisitedPositions([currentPos]);
    
    await hillClimbing();
    
    if (!stopRef.current) {
      setDone(true);
    }
    setRunning(false);
  };

  const maxHeight = Math.max(...landscape.map(p => p.y));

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
          ◈ HILL CLIMBING ALGORITHM ◈
        </h1>
        <p style={{ color: "#64748b", fontSize: "14px", margin: "8px 0 0 0", textAlign: "center" }}>
          Time: O(n) | Space: O(1) | Local optimization search
        </p>
      </div>

      <div style={{ display: "flex", gap: "20px", flex: 1 }}>
        {/* Controls */}
        <div style={{
          width: "280px", background: "#0d1117", border: "1px solid #1e3a5f",
          borderRadius: "8px", padding: "20px", display: "flex", flexDirection: "column", gap: "16px"
        }}>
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
              Start Position: {currentPos}
            </label>
            <input type="range" min="0" max="99" value={currentPos} disabled={running}
              onChange={(e) => setCurrentPos(+e.target.value)}
              style={{ width: "100%", accentColor: "#38bdf8" }} />
          </div>

          <div>
            <label style={{ color: "#64748b", fontSize: "12px", display: "block", marginBottom: "8px" }}>
              Variant
            </label>
            <select
              value={variant}
              onChange={(e) => setVariant(e.target.value)}
              disabled={running}
              style={{
                width: "100%", padding: "8px", background: "#0f172a", border: "1px solid #1e3a5f",
                color: "#e2e8f0", fontSize: "12px", borderRadius: "4px"
              }}
            >
              <option value="steepest">Steepest Ascent</option>
              <option value="stochastic">Stochastic</option>
              <option value="restart">Random Restart</option>
            </select>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <button onClick={run} disabled={running}
              style={{
                padding: "12px", background: running ? "#1e293b" : "linear-gradient(135deg, #6366f1, #a855f7)",
                border: "none", color: running ? "#475569" : "white", cursor: running ? "not-allowed" : "pointer",
                fontSize: "12px", letterSpacing: "2px", textTransform: "uppercase", borderRadius: "6px",
                fontFamily: "inherit", transition: "all 0.2s"
              }}>
              {running ? "● CLIMBING..." : "▶ START CLIMB"}
            </button>
            <button onClick={reset} disabled={running && !stopRef.current}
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
              <div><span style={{ color: "#475569" }}>Steps: </span><span style={{ color: "#f59e0b" }}>{stats.steps}</span></div>
              <div><span style={{ color: "#475569" }}>Current Height: </span><span style={{ color: "#38bdf8" }}>{landscape[currentPos]?.y || 0}</span></div>
              <div><span style={{ color: "#475569" }}>Max Height: </span><span style={{ color: "#a855f7" }}>{maxHeight}</span></div>
              <div><span style={{ color: "#475569" }}>Final Height: </span><span style={{ color: "#06b6d4" }}>{stats.finalHeight}</span></div>
            </div>
          </div>

          <div>
            <h3 style={{ color: "#64748b", fontSize: "12px", margin: "0 0 8px 0" }}>LEGEND</h3>
            {[
              ["#f59e0b", "Current"],
              ["#06b6d4", "Visited"],
              ["#10b981", "Global Max"],
              ["#374151", "Unvisited"],
              ["#1e3a5f", "Grid Lines"]
            ].map(([c, l]) => (
              <div key={l} style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                <div style={{ width: 12, height: 12, background: c, borderRadius: "2px" }} />
                <span style={{ fontSize: "10px", color: "#475569" }}>{l}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Landscape Visualization */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "20px" }}>
          <div style={{
            background: "#0d1117", border: "1px solid #1e3a5f", borderRadius: "8px",
            padding: "24px", flex: 1, position: "relative", minHeight: "400px"
          }}>
            <svg width="600" height="300" style={{ width: "100%", height: "100%" }}>
              {/* Grid lines */}
              {[...Array(6)].map((_, i) => (
                <line
                  key={`h-${i}`}
                  x1="0"
                  y1={i * 50}
                  x2="600"
                  y2={i * 50}
                  stroke="#1e3a5f"
                  strokeWidth="0.5"
                />
              ))}
              {[...Array(13)].map((_, i) => (
                <line
                  key={`v-${i}`}
                  x1={i * 50}
                  y1="0"
                  x2={i * 50}
                  y2="300"
                  stroke="#1e3a5f"
                  strokeWidth="0.5"
                />
              ))}
              
              {/* Landscape bars */}
              {landscape.map((point, idx) => {
                const isCurrent = idx === currentPos;
                const isVisited = visitedPositions.includes(idx);
                const isGlobalMax = point.y === maxHeight;
                
                let color = "#374151";
                if (isCurrent) color = "#f59e0b";
                else if (isGlobalMax) color = "#10b981";
                else if (isVisited) color = "#06b6d4";
                
                const barWidth = 25;
                const x = idx * 30 + 5;
                const height = (point.y / maxHeight) * 250;
                
                return (
                  <g key={idx}>
                    <rect
                      x={x}
                      y={300 - height}
                      width={barWidth}
                      height={height}
                      fill={color}
                      stroke={isCurrent ? "#f59e0b" : "none"}
                      strokeWidth={isCurrent ? 2 : 0}
                      style={{ cursor: "pointer" }}
                    />
                    <text
                      x={x + barWidth / 2}
                      y={305}
                      textAnchor="middle"
                      fill="white"
                      fontSize="10"
                      fontWeight="bold"
                    >
                      {point.y}
                    </text>
                  </g>
                );
              })}
            </svg>

            {done && (
              <div style={{
                position: "absolute", top: "20px", right: "20px",
                background: "rgba(3,7,18,0.9)", border: "1px solid #06b6d4",
                padding: "12px 24px", borderRadius: "8px",
                color: "#06b6d4", fontSize: "16px", letterSpacing: "2px",
                boxShadow: "0 0 30px rgba(6,182,212,0.3)"
              }}>
                ✓ LOCAL MAXIMUM
              </div>
            )}
          </div>

          {/* Log */}
          <div style={{
            background: "#0d1117", border: "1px solid #1e3a5f", borderRadius: "8px",
            padding: "16px", height: "150px", overflow: "hidden"
          }}>
            <h3 style={{ color: "#64748b", fontSize: "12px", margin: "0 0 8px 0" }}>CLIMB LOG</h3>
            <div ref={logRef} style={{ height: "100px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "2px" }}>
              {logLines.map((l) => (
                <div key={l.id} style={{
                  fontSize: "11px", fontFamily: "monospace", lineHeight: "1.5",
                  color: l.type === "system" ? "#38bdf8"
                    : l.type === "found" ? "#06b6d4"
                    : l.type === "error" ? "#f87171"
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
