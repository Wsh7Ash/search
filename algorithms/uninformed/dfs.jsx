import { useState, useEffect, useRef, useCallback } from "react";

function generateGraph() {
  const nodes = [];
  const edges = [];
  const nodeCount = 100; // Support up to 1000 nodes
  
  // Create a grid-like graph
  for (let i = 0; i < nodeCount; i++) {
    nodes.push({
      id: i,
      x: (i % 20) * 50 + 50,
      y: Math.floor(i / 20) * 50 + 50,
      visited: false,
      distance: Infinity,
      parent: null
    });
  }
  
  // Add edges (simplified grid connections)
  for (let i = 0; i < nodeCount; i++) {
    const row = Math.floor(i / 20);
    const col = i % 20;
    
    // Right neighbor
    if (col < 19) {
      edges.push({ from: i, to: i + 1, weight: Math.floor(Math.random() * 5) + 1 });
    }
    
    // Bottom neighbor
    if (row < 4) {
      edges.push({ from: i, to: i + 20, weight: Math.floor(Math.random() * 5) + 1 });
    }
    
    // Diagonal connections
    if (col < 19 && row < 4) {
      edges.push({ from: i, to: i + 21, weight: Math.floor(Math.random() * 7) + 2 });
    }
  }
  
  return { nodes, edges };
}

function sleep(ms) {
  return new Promise((res) => setTimeout(res, ms));
}

export default function DFSVisualizer() {
  const [graph, setGraph] = useState(() => generateGraph());
  const [startNode, setStartNode] = useState(0);
  const [endNode, setEndNode] = useState(99);
  const [speed, setSpeed] = useState(50);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [currentNode, setCurrentNode] = useState(-1);
  const [stack, setStack] = useState([]);
  const [stats, setStats] = useState({ visited: 0, maxDepth: 0 });
  const [logLines, setLogLines] = useState([]);
  const [path, setPath] = useState([]);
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
      const newGraph = generateGraph();
      setGraph(newGraph);
      setRunning(false);
      setDone(false);
      setCurrentNode(-1);
      setStack([]);
      setStats({ visited: 0, maxDepth: 0 });
      setLogLines([{ msg: "> Graph regenerated", type: "system", id: Date.now() }]);
      setPath([]);
      stopRef.current = false;
    }, 100);
  }, []);

  const delay = useCallback(() => sleep(Math.max(10, 600 - speed * 5.9)), [speed]);

  const updateGraph = (newNodes) => {
    setGraph(prev => ({ ...prev, nodes: newNodes }));
  };

  async function dfs() {
    const { nodes, edges } = graph;
    const visited = new Array(nodes.length).fill(false);
    const parent = new Array(nodes.length).fill(null);
    
    const stack = [startNode];
    let maxDepth = 0;
    
    setStack([startNode]);
    addLog(`> DFS starting from node ${startNode}`, "system");
    addLog(`> Target: node ${endNode}`, "system");
    
    let visitedCount = 0;
    
    while (stack.length > 0 && !stopRef.current) {
      const current = stack.pop();
      setCurrentNode(current);
      setStack([...stack]);
      
      if (visited[current]) {
        addLog(`Node ${current} already visited, skipping`, "info");
        await delay();
        continue;
      }
      
      visited[current] = true;
      visitedCount++;
      const currentDepth = parent[current] !== null ? (parent[parent[current]] !== null ? 2 : 1) : 0;
      maxDepth = Math.max(maxDepth, currentDepth);
      
      addLog(`Visit node ${current} (depth: ${currentDepth})`, "info");
      await delay();
      
      if (current === endNode) {
        // Found target
        const pathNodes = [];
        let node = current;
        while (node !== null) {
          pathNodes.unshift(node);
          node = parent[node];
        }
        
        setPath(pathNodes);
        setStats({ visited: visitedCount, maxDepth });
        addLog(`✓ Found target! Max depth: ${maxDepth}`, "found");
        return;
      }
      
      // Update node state
      const newNodes = nodes.map((node, idx) => ({
        ...node,
        visited: visited[idx],
        parent: parent[idx],
        depth: parent[idx] !== null ? (parent[parent[idx]] !== null ? 2 : 1) : 0
      }));
      newNodes[current].visited = true;
      updateGraph(newNodes);
      
      // Get neighbors
      const neighbors = edges
        .filter(edge => edge.from === current || edge.to === current)
        .map(edge => edge.from === current ? edge.to : edge.from)
        .filter(neighbor => !visited[neighbor])
        .reverse(); // Reverse for proper stack order
      
      addLog(`Found ${neighbors.length} unvisited neighbors`, "info");
      
      // Add neighbors to stack
      for (const neighbor of neighbors) {
        if (!visited[neighbor]) {
          parent[neighbor] = current;
          stack.push(neighbor);
          addLog(`Push neighbor ${neighbor} to stack`, "info");
        }
      }
      
      setStack([...stack]);
      await delay();
    }
    
    if (!stopRef.current) {
      addLog(`✗ Target not reachable`, "error");
    }
  }

  const run = async () => {
    if (running) return;
    setRunning(true);
    setDone(false);
    stopRef.current = false;
    setLogLines([{ msg: "> Starting DFS...", type: "system", id: Date.now() }]);
    setPath([]);
    
    await dfs();
    
    if (!stopRef.current) {
      setDone(true);
    }
    setRunning(false);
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
          ◈ DEPTH-FIRST SEARCH (DFS) ◈
        </h1>
        <p style={{ color: "#64748b", fontSize: "14px", margin: "8px 0 0 0", textAlign: "center" }}>
          Time: O(V+E) | Space: O(V) | Deep exploration using Stack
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
              Start Node: {startNode}
            </label>
            <input type="range" min="0" max="99" value={startNode} disabled={running}
              onChange={(e) => setStartNode(+e.target.value)}
              style={{ width: "100%", accentColor: "#38bdf8" }} />
          </div>

          <div>
            <label style={{ color: "#64748b", fontSize: "12px", display: "block", marginBottom: "8px" }}>
              End Node: {endNode}
            </label>
            <input type="range" min="0" max="99" value={endNode} disabled={running}
              onChange={(e) => setEndNode(+e.target.value)}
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
              {running ? "● SEARCHING..." : "▶ START DFS"}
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
              <div><span style={{ color: "#475569" }}>Nodes Visited: </span><span style={{ color: "#f59e0b" }}>{stats.visited}</span></div>
              <div><span style={{ color: "#475569" }}>Max Depth: </span><span style={{ color: "#a855f7" }}>{stats.maxDepth}</span></div>
              <div><span style={{ color: "#475569" }}>Stack Size: </span><span style={{ color: "#06b6d4" }}>{stack.length}</span></div>
            </div>
          </div>

          <div>
            <h3 style={{ color: "#64748b", fontSize: "12px", margin: "0 0 8px 0" }}>STACK</h3>
            <div style={{
              background: "#0f172a", border: "1px solid #1e3a5f", borderRadius: "4px",
              padding: "8px", minHeight: "60px", fontSize: "11px", color: "#a855f7"
            }}>
              {stack.length > 0 ? `[${stack.join(", ")}]` : "Empty"}
            </div>
          </div>

          <div>
            <h3 style={{ color: "#64748b", fontSize: "12px", margin: "0 0 8px 0" }}>LEGEND</h3>
            {[
              ["#38bdf8", "Start"],
              ["#ef4444", "End"],
              ["#f59e0b", "Current"],
              ["#10b981", "Visited"],
              ["#06b6d4", "Path"],
              ["#374151", "Unvisited"]
            ].map(([c, l]) => (
              <div key={l} style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                <div style={{ width: 12, height: 12, background: c, borderRadius: "50%" }} />
                <span style={{ fontSize: "10px", color: "#475569" }}>{l}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Graph Visualization */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "20px" }}>
          <div style={{
            background: "#0d1117", border: "1px solid #1e3a5f", borderRadius: "8px",
            padding: "24px", flex: 1, position: "relative", minHeight: "400px"
          }}>
            <svg width="1200" height="600" style={{ minWidth: "1200px" }}>
              {/* Draw edges */}
              {graph.edges.map((edge, idx) => {
                const fromNode = graph.nodes[edge.from];
                const toNode = graph.nodes[edge.to];
                const isInPath = path.includes(edge.from) && path.includes(edge.to);
                
                return (
                  <line
                    key={idx}
                    x1={fromNode.x}
                    y1={fromNode.y}
                    x2={toNode.x}
                    y2={toNode.y}
                    stroke={isInPath ? "#06b6d4" : "#374151"}
                    strokeWidth={isInPath ? 3 : 1}
                    strokeDasharray={isInPath ? "0" : "5,5"}
                  />
                );
              })}
              
              {/* Draw nodes */}
              {graph.nodes.map((node, idx) => {
                const isStart = idx === startNode;
                const isEnd = idx === endNode;
                const isCurrent = idx === currentNode;
                const isVisited = node.visited;
                const isInPath = path.includes(idx);
                
                let color = "#374151";
                if (isStart) color = "#38bdf8";
                else if (isEnd) color = "#ef4444";
                else if (isCurrent) color = "#f59e0b";
                else if (isInPath) color = "#06b6d4";
                else if (isVisited) color = "#10b981";
                
                return (
                  <g key={idx}>
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r="20"
                      fill={color}
                      stroke={isCurrent ? "#f59e0b" : "none"}
                      strokeWidth={isCurrent ? 3 : 0}
                      style={{ cursor: "pointer" }}
                    />
                    <text
                      x={node.x}
                      y={node.y}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fill="white"
                      fontSize="12"
                      fontWeight="bold"
                    >
                      {idx}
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
