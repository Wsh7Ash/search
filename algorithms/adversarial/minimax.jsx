import { useState, useEffect, useRef, useCallback } from "react";

function generateGameTree() {
  // Create a simple tic-tac-toe game tree
  const tree = {
    value: 0,
    isMax: true,
    children: [],
    alpha: -Infinity,
    beta: Infinity,
    isTerminal: false
  };
  
  // Build a simple game tree with scores
  const buildTree = (node, depth, isMax) => {
    if (depth === 0) {
      node.isTerminal = true;
      node.value = Math.floor(Math.random() * 21) - 10; // -10 to 10
      return;
    }
    
    const numChildren = Math.floor(Math.random() * 3) + 2; // 2-4 children
    for (let i = 0; i < numChildren; i++) {
      const child = {
        value: 0,
        isMax: !isMax,
        children: [],
        alpha: -Infinity,
        beta: Infinity,
        isTerminal: false,
        parent: node
      };
      node.children.push(child);
      buildTree(child, depth - 1, !isMax);
    }
  };
  
  buildTree(tree, 4, true);
  return tree;
}

function sleep(ms) {
  return new Promise((res) => setTimeout(res, ms));
}

export default function MinimaxVisualizer() {
  const [gameTree, setGameTree] = useState(() => generateGameTree());
  const [speed, setSpeed] = useState(50);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [currentNode, setCurrentNode] = useState(null);
  const [stats, setStats] = useState({ nodesVisited: 0, pruned: 0, finalValue: 0 });
  const [logLines, setLogLines] = useState([]);
  const [visitedNodes, setVisitedNodes] = useState([]);
  const [prunedNodes, setPrunedNodes] = useState([]);
  const [useAlphaBeta, setUseAlphaBeta] = useState(true);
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
      const newTree = generateGameTree();
      setGameTree(newTree);
      setRunning(false);
      setDone(false);
      setCurrentNode(null);
      setStats({ nodesVisited: 0, pruned: 0, finalValue: 0 });
      setLogLines([{ msg: "> Game tree regenerated", type: "system", id: Date.now() }]);
      setVisitedNodes([]);
      setPrunedNodes([]);
      stopRef.current = false;
    }, 100);
  }, []);

  const delay = useCallback(() => sleep(Math.max(10, 600 - speed * 5.9)), [speed]);

  const updateTree = (node, visited, pruned) => {
    // Update visual state of nodes
    const updateNode = (n) => {
      if (visited.some(v => v === n)) {
        n.visited = true;
      }
      if (pruned.some(p => p === n)) {
        n.pruned = true;
      }
      if (n.children) {
        n.children.forEach(updateNode);
      }
    };
    updateNode(node);
    setGameTree({ ...node });
  };

  async function minimax(node, depth, isMax, alpha, beta) {
    if (stopRef.current) return 0;
    
    setCurrentNode(node);
    setVisitedNodes(prev => [...prev, node]);
    setStats(prev => ({ ...prev, nodesVisited: prev.nodesVisited + 1 }));
    
    addLog(`Evaluating node at depth ${depth}, ${isMax ? "MAX" : "MIN"} player`, "info");
    addLog(`Alpha: ${alpha.toFixed(2)}, Beta: ${beta.toFixed(2)}`, "info");
    await delay();
    
    if (depth === 0 || node.isTerminal) {
      addLog(`Terminal node reached! Value: ${node.value}`, "found");
      updateTree(gameTree, visitedNodes, prunedNodes);
      return node.value;
    }
    
    if (isMax) {
      let maxEval = -Infinity;
      
      for (const child of node.children) {
        if (stopRef.current) break;
        
        const eval_ = await minimax(child, depth - 1, false, alpha, beta);
        
        if (eval_ > maxEval) {
          maxEval = eval_;
        }
        
        // Alpha-beta pruning
        if (useAlphaBeta) {
          alpha = Math.max(alpha, eval_);
          if (beta <= alpha) {
            addLog(`α-β pruning! β(${beta.toFixed(2)}) ≤ α(${alpha.toFixed(2)})`, "system");
            setPrunedNodes(prev => [...prev, child]);
            setStats(prev => ({ ...prev, pruned: prev.pruned + 1 }));
            updateTree(gameTree, visitedNodes, prunedNodes);
            return alpha; // Prune remaining children
          }
        }
        
        node.value = maxEval;
        updateTree(gameTree, visitedNodes, prunedNodes);
      }
      
      return maxEval;
    } else {
      let minEval = Infinity;
      
      for (const child of node.children) {
        if (stopRef.current) break;
        
        const eval_ = await minimax(child, depth - 1, true, alpha, beta);
        
        if (eval_ < minEval) {
          minEval = eval_;
        }
        
        // Alpha-beta pruning
        if (useAlphaBeta) {
          beta = Math.min(beta, eval_);
          if (beta <= alpha) {
            addLog(`α-β pruning! β(${beta.toFixed(2)}) ≤ α(${alpha.toFixed(2)})`, "system");
            setPrunedNodes(prev => [...prev, child]);
            setStats(prev => ({ ...prev, pruned: prev.pruned + 1 }));
            updateTree(gameTree, visitedNodes, prunedNodes);
            return beta; // Prune remaining children
          }
        }
        
        node.value = minEval;
        updateTree(gameTree, visitedNodes, prunedNodes);
      }
      
      return minEval;
    }
  }

  const run = async () => {
    if (running) return;
    setRunning(true);
    setDone(false);
    stopRef.current = false;
    setLogLines([{ msg: `> Starting Minimax${useAlphaBeta ? " with α-β pruning" : ""}...`, type: "system", id: Date.now() }]);
    setVisitedNodes([]);
    setPrunedNodes([]);
    
    const result = await minimax(gameTree, 4, true, -Infinity, Infinity);
    
    if (!stopRef.current) {
      setStats(prev => ({ ...prev, finalValue: result }));
      addLog(`✓ Final decision value: ${result}`, "found");
      setDone(true);
    }
    setRunning(false);
  };

  // Count total nodes in tree
  const countNodes = (node) => {
    if (!node.children || node.children.length === 0) return 1;
    return 1 + node.children.reduce((sum, child) => sum + countNodes(child), 0);
  };

  const totalNodes = countNodes(gameTree);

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
          ◈ MINIMAX ALGORITHM ◈
        </h1>
        <p style={{ color: "#64748b", fontSize: "14px", margin: "8px 0 0 0", textAlign: "center" }}>
          Time: O(b^d) | Space: O(bd) | Game AI decision making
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
              Alpha-Beta Pruning
            </label>
            <select
              value={useAlphaBeta ? "enabled" : "disabled"}
              onChange={(e) => setUseAlphaBeta(e.target.value === "enabled")}
              disabled={running}
              style={{
                width: "100%", padding: "8px", background: "#0f172a", border: "1px solid #1e3a5f",
                color: "#e2e8f0", fontSize: "12px", borderRadius: "4px"
              }}
            >
              <option value="enabled">Enabled</option>
              <option value="disabled">Disabled</option>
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
              {running ? "● THINKING..." : "▶ START MINIMAX"}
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
              <div><span style={{ color: "#475569" }}>Nodes Visited: </span><span style={{ color: "#f59e0b" }}>{stats.nodesVisited}</span></div>
              <div><span style={{ color: "#475569" }}>Nodes Pruned: </span><span style={{ color: "#ef4444" }}>{stats.pruned}</span></div>
              <div><span style={{ color: "#475569" }}>Total Nodes: </span><span style={{ color: "#06b6d4" }}>{totalNodes}</span></div>
              <div><span style={{ color: "#475569" }}>Final Value: </span><span style={{ color: "#a855f7" }}>{stats.finalValue}</span></div>
              <div><span style={{ color: "#475569" }}>Pruning: </span><span style={{ color: "#10b981" }}>{((stats.pruned / totalNodes) * 100).toFixed(1)}%</span></div>
            </div>
          </div>

          <div>
            <h3 style={{ color: "#64748b", fontSize: "12px", margin: "0 0 8px 0" }}>LEGEND</h3>
            {[
              ["#f59e0b", "Current"],
              ["#10b981", "Visited"],
              ["#ef4444", "Pruned"],
              ["#06b6d4", "Terminal"],
              ["#374151", "Unvisited"],
              ["#a855f7", "MAX Node"],
              ["#f87171", "MIN Node"]
            ].map(([c, l]) => (
              <div key={l} style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                <div style={{ width: 12, height: 12, background: c, borderRadius: "2px" }} />
                <span style={{ fontSize: "10px", color: "#475569" }}>{l}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Tree Visualization */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "20px" }}>
          <div style={{
            background: "#0d1117", border: "1px solid #1e3a5f", borderRadius: "8px",
            padding: "24px", flex: 1, position: "relative", minHeight: "400px", overflow: "auto"
          }}>
            <svg width="2000" height="800" style={{ minWidth: "2000px" }}>
              <TreeNode 
                node={gameTree} 
                x={1000} 
                y={50} 
                level={0}
                isMax={true}
                currentNode={currentNode}
                visitedNodes={visitedNodes}
                prunedNodes={prunedNodes}
              />
            </svg>

            {done && (
              <div style={{
                position: "absolute", top: "20px", right: "20px",
                background: "rgba(3,7,18,0.9)", border: "1px solid #06b6d4",
                padding: "12px 24px", borderRadius: "8px",
                color: "#06b6d4", fontSize: "16px", letterSpacing: "2px",
                boxShadow: "0 0 30px rgba(6,182,212,0.3)"
              }}>
                ✓ OPTIMAL MOVE
              </div>
            )}
          </div>

          {/* Log */}
          <div style={{
            background: "#0d1117", border: "1px solid #1e3a5f", borderRadius: "8px",
            padding: "16px", height: "150px", overflow: "hidden"
          }}>
            <h3 style={{ color: "#64748b", fontSize: "12px", margin: "0 0 8px 0" }}>DECISION LOG</h3>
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

// Tree node component for recursive rendering
function TreeNode({ node, x, y, level, isMax, currentNode, visitedNodes, prunedNodes }) {
  const isCurrent = currentNode === node;
  const isVisited = visitedNodes.includes(node);
  const isPruned = prunedNodes.includes(node);
  
  let nodeColor = "#374151";
  if (isCurrent) nodeColor = "#f59e0b";
  else if (isPruned) nodeColor = "#ef4444";
  else if (isVisited) nodeColor = "#10b981";
  else if (node.isTerminal) nodeColor = "#06b6d4";
  else if (isMax) nodeColor = "#a855f7";
  else nodeColor = "#f87171";
  
  const nodeRadius = 12;
  const horizontalSpacing = 80;
  const verticalSpacing = 60;
  
  return (
    <g>
      {/* Node circle */}
      <circle
        cx={x}
        cy={y}
        r={nodeRadius}
        fill={nodeColor}
        stroke={isCurrent ? "#f59e0b" : "none"}
        strokeWidth={isCurrent ? 3 : 0}
      />
      
      {/* Node value */}
      <text
        x={x}
        y={y}
        textAnchor="middle"
        dominantBaseline="middle"
        fill="white"
        fontSize="10"
        fontWeight="bold"
      >
        {node.isTerminal ? node.value : "?"}
      </text>
      
      {/* Player indicator */}
      {!node.isTerminal && (
        <text
          x={x}
          y={y - nodeRadius - 5}
          textAnchor="middle"
          fill={isMax ? "#a855f7" : "#f87171"}
          fontSize="8"
          fontWeight="bold"
        >
          {isMax ? "MAX" : "MIN"}
        </text>
      )}
      
      {/* Render children */}
      {node.children && node.children.length > 0 && !isPruned && (
        <g>
          {node.children.map((child, index) => {
            const childX = x + (index - (node.children.length - 1) / 2) * horizontalSpacing;
            const childY = y + verticalSpacing;
            
            return (
              <g key={`${node.x}-${node.y}-${child.x}-${child.y}`}>
                {/* Connection line from parent to child */}
                <line
                  x1={x}
                  y1={y}
                  x2={childX}
                  y2={childY}
                  stroke={prunedNodes.includes(child) ? "#ef4444" : "#1e3a5f"}
                  strokeWidth={prunedNodes.includes(child) ? 2 : 1}
                  strokeDasharray={prunedNodes.includes(child) ? "5,5" : "none"}
                />
                <TreeNode
                  node={child}
                  x={childX}
                  y={childY}
                  level={level + 1}
                  isMax={!isMax}
                  horizontalSpacing={horizontalSpacing}
                  verticalSpacing={verticalSpacing}
                  currentNode={currentNode}
                  visitedNodes={visitedNodes}
                  prunedNodes={prunedNodes}
                />
              </g>
            );
          })}
        </g>
      )}
    </g>
  );
}
