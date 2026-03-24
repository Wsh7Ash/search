import { useState, useEffect, useRef, useCallback } from "react";

function generateGrid() {
  const rows = 20;
  const cols = 30;
  const grid = [];
  
  for (let i = 0; i < rows; i++) {
    const row = [];
    for (let j = 0; j < cols; j++) {
      // Create some obstacles (walls)
      const isObstacle = Math.random() < 0.2 && !(i === 0 && j === 0) && !(i === rows-1 && j === cols-1);
      row.push({
        row: i,
        col: j,
        isObstacle,
        g: Infinity,
        h: 0,
        f: Infinity,
        parent: null,
        inOpenSet: false,
        inClosedSet: false
      });
    }
    grid.push(row);
  }
  
  return grid;
}

function sleep(ms) {
  return new Promise((res) => setTimeout(res, ms));
}

// Heuristic function (Manhattan distance)
function heuristic(node, goal) {
  return Math.abs(node.row - goal.row) + Math.abs(node.col - goal.col);
}

export default function AStarVisualizer() {
  const [grid, setGrid] = useState(() => generateGrid());
  const [startNode, setStartNode] = useState({ row: 0, col: 0 });
  const [endNode, setEndNode] = useState({ row: 19, col: 29 });
  const [speed, setSpeed] = useState(50);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [currentNode, setCurrentNode] = useState(null);
  const [openSet, setOpenSet] = useState([]);
  const [closedSet, setClosedSet] = useState([]);
  const [path, setPath] = useState([]);
  const [stats, setStats] = useState({ openSetSize: 0, closedSetSize: 0, pathLength: 0 });
  const [logLines, setLogLines] = useState([]);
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
      const newGrid = generateGrid();
      setGrid(newGrid);
      setRunning(false);
      setDone(false);
      setCurrentNode(null);
      setOpenSet([]);
      setClosedSet([]);
      setPath([]);
      setStats({ openSetSize: 0, closedSetSize: 0, pathLength: 0 });
      setLogLines([{ msg: "> Grid regenerated", type: "system", id: Date.now() }]);
      stopRef.current = false;
    }, 100);
  }, []);

  const delay = useCallback(() => sleep(Math.max(10, 600 - speed * 5.9)), [speed]);

  const updateGrid = (newGrid) => {
    setGrid(newGrid);
  };

  async function aStar() {
    const rows = grid.length;
    const cols = grid[0].length;
    
    // Initialize start and goal nodes
    const start = grid[startNode.row][startNode.col];
    const goal = grid[endNode.row][endNode.col];
    
    start.g = 0;
    start.h = heuristic(start, goal);
    start.f = start.h;
    start.inOpenSet = true;
    
    const open = [start];
    const closed = [];
    
    setOpenSet([start]);
    setClosedSet([]);
    
    addLog(`> A* starting from (${start.row}, ${start.col})`, "system");
    addLog(`> Goal: (${goal.row}, ${goal.col})`, "system");
    addLog(`> Initial h(${start.row},${start.col}) = ${start.h}`, "system");
    
    while (open.length > 0 && !stopRef.current) {
      // Find node with lowest f score
      let current = open[0];
      let currentIndex = 0;
      for (let i = 1; i < open.length; i++) {
        if (open[i].f < current.f) {
          current = open[i];
          currentIndex = i;
        }
      }
      
      // Remove current from open set
      open.splice(currentIndex, 1);
      current.inOpenSet = false;
      
      // Add to closed set
      closed.push(current);
      current.inClosedSet = true;
      
      setCurrentNode(current);
      setOpenSet([...open]);
      setClosedSet([...closed]);
      
      addLog(`Select node (${current.row}, ${current.col}) with f=${current.f.toFixed(1)}`, "info");
      await delay();
      
      // Check if we reached the goal
      if (current.row === goal.row && current.col === goal.col) {
        // Reconstruct path
        const pathNodes = [];
        let node = current;
        while (node !== null) {
          pathNodes.unshift(node);
          node = node.parent;
        }
        
        setPath(pathNodes);
        setStats({ 
          openSetSize: open.length, 
          closedSetSize: closed.length, 
          pathLength: pathNodes.length - 1 
        });
        addLog(`✓ Found goal! Path length: ${pathNodes.length - 1}`, "found");
        return;
      }
      
      // Check neighbors
      const neighbors = [];
      const directions = [
        [-1, 0], [1, 0], [0, -1], [0, 1], // up, down, left, right
        [-1, -1], [-1, 1], [1, -1], [1, 1] // diagonals
      ];
      
      for (const [dr, dc] of directions) {
        const newRow = current.row + dr;
        const newCol = current.col + dc;
        
        if (newRow >= 0 && newRow < rows && newCol >= 0 && newCol < cols) {
          const neighbor = grid[newRow][newCol];
          if (!neighbor.isObstacle) {
            neighbors.push(neighbor);
          }
        }
      }
      
      addLog(`Found ${neighbors.length} valid neighbors`, "info");
      
      // Process neighbors
      for (const neighbor of neighbors) {
        if (neighbor.inClosedSet) {
          continue;
        }
        
        const tentativeG = current.g + 1; // Cost is 1 for all moves
        
        if (!neighbor.inOpenSet) {
          // New node
          neighbor.g = tentativeG;
          neighbor.h = heuristic(neighbor, goal);
          neighbor.f = neighbor.g + neighbor.h;
          neighbor.parent = current;
          neighbor.inOpenSet = true;
          open.push(neighbor);
          
          addLog(`Add neighbor (${neighbor.row},${neighbor.col}): g=${tentativeG}, h=${neighbor.h.toFixed(1)}, f=${neighbor.f.toFixed(1)}`, "info");
        } else if (tentativeG < neighbor.g) {
          // Better path to existing node
          neighbor.g = tentativeG;
          neighbor.f = neighbor.g + neighbor.h;
          neighbor.parent = current;
          
          addLog(`Update neighbor (${neighbor.row},${neighbor.col}): new g=${tentativeG}, f=${neighbor.f.toFixed(1)}`, "info");
        }
      }
      
      // Update grid display
      const newGrid = grid.map(row => row.map(cell => ({ ...cell })));
      updateGrid(newGrid);
      setOpenSet([...open]);
      setClosedSet([...closed]);
    }
    
    if (!stopRef.current) {
      addLog(`✗ No path found to goal`, "error");
    }
  }

  const run = async () => {
    if (running) return;
    setRunning(true);
    setDone(false);
    stopRef.current = false;
    setLogLines([{ msg: "> Starting A*...", type: "system", id: Date.now() }]);
    setPath([]);
    
    await aStar();
    
    if (!stopRef.current) {
      setDone(true);
    }
    setRunning(false);
  };

  const toggleObstacle = (row, col) => {
    if (running) return;
    if ((row === startNode.row && col === startNode.col) || 
        (row === endNode.row && col === endNode.col)) return;
    
    const newGrid = grid.map(r => r.map(c => ({ ...c })));
    newGrid[row][col].isObstacle = !newGrid[row][col].isObstacle;
    setGrid(newGrid);
  };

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
          ◈ A* PATHFINDING ALGORITHM ◈
        </h1>
        <p style={{ color: "#64748b", fontSize: "14px", margin: "8px 0 0 0", textAlign: "center" }}>
          Time: O(b^d) | Space: O(b^d) | Best-first search with heuristic f = g + h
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
              Start: ({startNode.row}, {startNode.col})
            </label>
            <input type="range" min="0" max="9" value={startNode.row} disabled={running}
              onChange={(e) => setStartNode({ ...startNode, row: +e.target.value })}
              style={{ width: "100%", accentColor: "#38bdf8" }} />
            <input type="range" min="0" max="14" value={startNode.col} disabled={running}
              onChange={(e) => setStartNode({ ...startNode, col: +e.target.value })}
              style={{ width: "100%", accentColor: "#38bdf8" }} />
          </div>

          <div>
            <label style={{ color: "#64748b", fontSize: "12px", display: "block", marginBottom: "8px" }}>
              Goal: ({endNode.row}, {endNode.col})
            </label>
            <input type="range" min="0" max="9" value={endNode.row} disabled={running}
              onChange={(e) => setEndNode({ ...endNode, row: +e.target.value })}
              style={{ width: "100%", accentColor: "#38bdf8" }} />
            <input type="range" min="0" max="14" value={endNode.col} disabled={running}
              onChange={(e) => setEndNode({ ...endNode, col: +e.target.value })}
              style={{ width: "100%", accentColor: "#38bdf8" }} />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <button onClick={run} disabled={running}
              style={{
                padding: "12px", background: running ? "#1e293b" : "linear-gradient(135deg, #6366f1, #a855f7)",
                border: "none", color: running ? "#475569" : "white", cursor: running ? "not-allowed" : "pointer",
                fontSize: "12px", letterSpacing: "2px", textTransform: "uppercase", borderRadius: "6px",
                fontFamily: "inherit", transition: "all 0.2s"
              }}>
              {running ? "● SEARCHING..." : "▶ START A*"}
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
              <div><span style={{ color: "#475569" }}>Open Set: </span><span style={{ color: "#f59e0b" }}>{stats.openSetSize}</span></div>
              <div><span style={{ color: "#475569" }}>Closed Set: </span><span style={{ color: "#ef4444" }}>{stats.closedSetSize}</span></div>
              <div><span style={{ color: "#475569" }}>Path Length: </span><span style={{ color: "#06b6d4" }}>{stats.pathLength}</span></div>
            </div>
          </div>

          <div>
            <h3 style={{ color: "#64748b", fontSize: "12px", margin: "0 0 8px 0" }}>LEGEND</h3>
            {[
              ["#38bdf8", "Start"],
              ["#ef4444", "Goal"],
              ["#f59e0b", "Current"],
              ["#a855f7", "Open Set"],
              ["#10b981", "Closed Set"],
              ["#06b6d4", "Path"],
              ["#374151", "Obstacle"],
              ["#6b7280", "Empty"]
            ].map(([c, l]) => (
              <div key={l} style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                <div style={{ width: 12, height: 12, background: c, borderRadius: "2px" }} />
                <span style={{ fontSize: "10px", color: "#475569" }}>{l}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Grid Visualization */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "20px" }}>
          <div style={{
            background: "#0d1117", border: "1px solid #1e3a5f", borderRadius: "8px",
            padding: "20px", flex: 1, position: "relative"
          }}>
            <div style={{
              display: "grid",
              gridTemplateColumns: `repeat(${grid[0].length}, 20px)`,
              gap: "2px",
              justifyContent: "center"
            }}>
              {grid.map((row, rowIndex) =>
                row.map((cell, colIndex) => {
                  const isStart = rowIndex === startNode.row && colIndex === startNode.col;
                  const isGoal = rowIndex === endNode.row && colIndex === endNode.col;
                  const isCurrent = currentNode && currentNode.row === rowIndex && currentNode.col === colIndex;
                  const isOpen = openSet.some(n => n.row === rowIndex && n.col === colIndex);
                  const isClosed = closedSet.some(n => n.row === rowIndex && n.col === colIndex);
                  const isPath = path.some(n => n.row === rowIndex && n.col === colIndex);
                  
                  let bgColor = "#6b7280";
                  if (isStart) bgColor = "#38bdf8";
                  else if (isGoal) bgColor = "#ef4444";
                  else if (isCurrent) bgColor = "#f59e0b";
                  else if (isPath) bgColor = "#06b6d4";
                  else if (isClosed) bgColor = "#10b981";
                  else if (isOpen) bgColor = "#a855f7";
                  else if (cell.isObstacle) bgColor = "#374151";
                  
                  return (
                    <div
                      key={`${rowIndex}-${colIndex}`}
                      onClick={() => toggleObstacle(rowIndex, colIndex)}
                      style={{
                        width: "30px",
                        height: "30px",
                        background: bgColor,
                        border: isCurrent ? "2px solid #f59e0b" : "1px solid #1e3a5f",
                        borderRadius: "4px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "10px",
                        color: "white",
                        fontWeight: "bold",
                        cursor: "pointer"
                      }}
                    >
                      {isStart && "S"}
                      {isGoal && "G"}
                    </div>
                  );
                })
              )}
            </div>

            {done && (
              <div style={{
                position: "absolute", top: "20px", right: "20px",
                background: "rgba(3,7,18,0.9)", border: "1px solid #06b6d4",
                padding: "12px 24px", borderRadius: "8px",
                color: "#06b6d4", fontSize: "16px", letterSpacing: "2px",
                boxShadow: "0 0 30px rgba(6,182,212,0.3)"
              }}>
                ✓ PATH FOUND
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
