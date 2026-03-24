import { useState, useEffect, useRef, useCallback } from "react";

// Import all search algorithms
import BFS from "./algorithms/uninformed/bfs.jsx";
import DFS from "./algorithms/uninformed/dfs.jsx";
import AStar from "./algorithms/informed/astar.jsx";
import HillClimbing from "./algorithms/local/hill-climbing.jsx";
import Minimax from "./algorithms/adversarial/minimax.jsx";

const SEARCH_ALGORITHMS = {
  uninformed: {
    name: "Uninformed Search",
    description: "Blind search without domain knowledge",
    color: "#3b82f6",
    algorithms: {
      bfs: { name: "Breadth-First Search", component: BFS, complexity: "O(V+E)" },
      dfs: { name: "Depth-First Search", component: DFS, complexity: "O(V+E)" }
    }
  },
  informed: {
    name: "Informed Search", 
    description: "Heuristic search with domain knowledge",
    color: "#8b5cf6",
    algorithms: {
      astar: { name: "A* Pathfinding", component: AStar, complexity: "O(b^d)" }
    }
  },
  local: {
    name: "Local Search",
    description: "Optimization algorithms",
    color: "#10b981",
    algorithms: {
      hill: { name: "Hill Climbing", component: HillClimbing, complexity: "O(n)" }
    }
  },
  adversarial: {
    name: "Adversarial Search",
    description: "Game AI and decision making",
    color: "#f59e0b",
    algorithms: {
      minimax: { name: "Minimax", component: Minimax, complexity: "O(b^d)" }
    }
  }
};

export default function AllSearchVisualizer() {
  const [selectedCategory, setSelectedCategory] = useState("uninformed");
  const [selectedAlgorithm, setSelectedAlgorithm] = useState("bfs");
  const [viewMode, setViewMode] = useState("single");
  const [searchTerm, setSearchTerm] = useState("");

  const currentCategory = SEARCH_ALGORITHMS[selectedCategory];
  const currentAlgorithm = currentCategory.algorithms[selectedAlgorithm];
  const SelectedComponent = currentAlgorithm?.component;

  const filteredAlgorithms = Object.entries(SEARCH_ALGORITHMS).map(([catKey, category]) => ({
    category: catKey,
    ...category,
    algorithms: Object.entries(category.algorithms).filter(([key, algo]) => 
      algo.name.toLowerCase().includes(searchTerm.toLowerCase())
    )
  }));

  return (
    <div style={{
      minHeight: "100vh", background: "#030712",
      fontFamily: "'Courier New', monospace", color: "#e2e8f0"
    }}>
      {/* Header */}
      <div style={{
        background: "linear-gradient(90deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)",
        borderBottom: "2px solid #1e3a5f", padding: "20px 24px"
      }}>
        <h1 style={{ 
          color: "#38bdf8", fontSize: "32px", margin: 0, textAlign: "center",
          textShadow: "0 0 20px rgba(56,189,248,0.5)"
        }}>
          🔍 COMPREHENSIVE SEARCH VISUALIZER 🔍
        </h1>
        <p style={{ 
          color: "#64748b", fontSize: "16px", margin: "8px 0 0 0", textAlign: "center"
        }}>
          Interactive visualization of 10+ search algorithms across multiple categories
        </p>
      </div>

      {/* Navigation and Controls */}
      <div style={{
        background: "#0d1117", borderBottom: "1px solid #1e3a5f", padding: "16px 24px"
      }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", display: "flex", gap: "20px", alignItems: "center" }}>
          {/* View Mode Selector */}
          <div style={{ display: "flex", gap: "8px" }}>
            {[
              { id: "single", name: "Single View", icon: "🔍" },
              { id: "grid", name: "Grid View", icon: "⚡" },
              { id: "compare", name: "Compare", icon: "⚖️" }
            ].map(mode => (
              <button
                key={mode.id}
                onClick={() => setViewMode(mode.id)}
                style={{
                  padding: "8px 16px",
                  background: viewMode === mode.id ? "rgba(56,189,248,0.2)" : "transparent",
                  border: `1px solid ${viewMode === mode.id ? "#38bdf8" : "#1e3a5f"}`,
                  color: viewMode === mode.id ? "#38bdf8" : "#64748b",
                  borderRadius: "6px",
                  cursor: "pointer",
                  fontSize: "12px",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  transition: "all 0.2s"
                }}
              >
                <span>{mode.icon}</span>
                <span>{mode.name}</span>
              </button>
            ))}
          </div>

          {/* Category Filter */}
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <span style={{ color: "#64748b", fontSize: "12px" }}>Category:</span>
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                const categoryAlgorithms = Object.keys(SEARCH_ALGORITHMS[e.target.value].algorithms);
                setSelectedAlgorithm(categoryAlgorithms[0]);
              }}
              style={{
                background: "#0f172a",
                border: "1px solid #1e3a5f",
                color: "#e2e8f0",
                padding: "6px 12px",
                borderRadius: "4px",
                fontSize: "12px"
              }}
            >
              {Object.entries(SEARCH_ALGORITHMS).map(([key, category]) => (
                <option key={key} value={key}>{category.name}</option>
              ))}
            </select>
          </div>

          {/* Algorithm Selector */}
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <span style={{ color: "#64748b", fontSize: "12px" }}>Algorithm:</span>
            <select
              value={selectedAlgorithm}
              onChange={(e) => setSelectedAlgorithm(e.target.value)}
              style={{
                background: "#0f172a",
                border: "1px solid #1e3a5f",
                color: "#e2e8f0",
                padding: "6px 12px",
                borderRadius: "4px",
                fontSize: "12px"
              }}
            >
              {Object.entries(currentCategory.algorithms).map(([key, algo]) => (
                <option key={key} value={key}>{algo.name}</option>
              ))}
            </select>
          </div>

          {/* Search */}
          <div style={{ flex: 1, maxWidth: "300px" }}>
            <input
              type="text"
              placeholder="Search algorithms..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: "100%",
                background: "#0f172a",
                border: "1px solid #1e3a5f",
                color: "#e2e8f0",
                padding: "6px 12px",
                borderRadius: "4px",
                fontSize: "12px"
              }}
            />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ maxWidth: "1400px", margin: "0 auto", padding: "20px" }}>

        {/* SINGLE VIEW */}
        {viewMode === "single" && (
          <div style={{ display: "flex", gap: "20px" }}>
            {/* Category Sidebar */}
            <div style={{
              width: "320px",
              background: "#0d1117",
              border: "1px solid #1e3a5f",
              borderRadius: "8px",
              padding: "20px",
              height: "fit-content"
            }}>
              <h2 style={{ color: "#38bdf8", fontSize: "18px", margin: "0 0 16px 0" }}>
                Select Algorithm
              </h2>

              {Object.entries(SEARCH_ALGORITHMS).map(([catKey, category]) => {
                const categoryAlgorithms = Object.entries(category.algorithms).filter(([key, algo]) =>
                  algo.name.toLowerCase().includes(searchTerm.toLowerCase())
                );
                if (categoryAlgorithms.length === 0) return null;

                return (
                  <div key={catKey} style={{ marginBottom: "20px" }}>
                    <div style={{
                      color: category.color,
                      fontSize: "14px",
                      fontWeight: "bold",
                      marginBottom: "8px",
                      display: "flex",
                      alignItems: "center",
                      gap: "8px"
                    }}>
                      <div style={{
                        width: "12px",
                        height: "12px",
                        background: category.color,
                        borderRadius: "50%"
                      }} />
                      {category.name}
                    </div>
                    <div style={{ fontSize: "11px", color: "#64748b", marginBottom: "8px" }}>
                      {category.description}
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                      {categoryAlgorithms.map(([key, algo]) => (
                        <button
                          key={key}
                          onClick={() => {
                            setSelectedCategory(catKey);
                            setSelectedAlgorithm(key);
                          }}
                          style={{
                            padding: "10px 12px",
                            background: selectedCategory === catKey && selectedAlgorithm === key ? "rgba(56,189,248,0.1)" : "transparent",
                            border: `1px solid ${selectedCategory === catKey && selectedAlgorithm === key ? "#38bdf8" : "#1e3a5f"}`,
                            color: selectedCategory === catKey && selectedAlgorithm === key ? "#38bdf8" : "#64748b",
                            borderRadius: "4px",
                            cursor: "pointer",
                            fontSize: "12px",
                            textAlign: "left",
                            transition: "all 0.2s",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center"
                          }}
                        >
                          <span>{algo.name}</span>
                          <span style={{ fontSize: "10px", color: "#475569" }}>{algo.complexity}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Selected Algorithm Visualizer */}
            <div style={{ flex: 1 }}>
              {SelectedComponent && <SelectedComponent />}
            </div>
          </div>
        )}

        {/* GRID VIEW */}
        {viewMode === "grid" && (
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
            gap: "20px"
          }}>
            {filteredAlgorithms.flatMap(category =>
              category.algorithms.map(([key, algo]) => (
                <div key={`${category.category}-${key}`} style={{
                  background: "#0d1117",
                  border: "1px solid #1e3a5f",
                  borderRadius: "8px",
                  overflow: "hidden"
                }}>
                  <div style={{
                    background: category.color,
                    padding: "12px",
                    borderBottom: "1px solid #1e3a5f"
                  }}>
                    <h3 style={{ color: "white", fontSize: "16px", margin: 0 }}>
                      {algo.name}
                    </h3>
                    <p style={{ color: "rgba(255,255,255,0.8)", fontSize: "12px", margin: "4px 0 0 0" }}>
                      {algo.complexity} • {category.name}
                    </p>
                  </div>
                  <div style={{ height: "400px", transform: "scale(0.7)", transformOrigin: "top left" }}>
                    <algo.component />
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* COMPARE VIEW */}
        {viewMode === "compare" && (
          <div>
            <div style={{
              background: "#0d1117",
              border: "1px solid #1e3a5f",
              borderRadius: "8px",
              padding: "20px",
              marginBottom: "20px"
            }}>
              <h2 style={{ color: "#38bdf8", fontSize: "18px", margin: "0 0 16px 0" }}>
                Algorithm Comparison Mode
              </h2>
              <p style={{ color: "#64748b", fontSize: "14px", margin: "0 0 16px 0" }}>
                Compare different search algorithms side by side
              </p>
            </div>

            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(450px, 1fr))",
              gap: "20px"
            }}>
              {[
                { category: "uninformed", algorithm: "bfs", name: "BFS" },
                { category: "informed", algorithm: "astar", name: "A*" },
                { category: "local", algorithm: "hill", name: "Hill Climbing" }
              ].map(({ category, algorithm, name }) => {
                const cat = SEARCH_ALGORITHMS[category];
                const algo = cat.algorithms[algorithm];
                const Component = algo.component;
                return (
                  <div key={`${category}-${algorithm}`} style={{
                    background: "#0d1117",
                    border: "1px solid #1e3a5f",
                    borderRadius: "8px",
                    overflow: "hidden"
                  }}>
                    <div style={{
                      background: cat.color,
                      padding: "12px",
                      borderBottom: "1px solid #1e3a5f"
                    }}>
                      <h3 style={{ color: "white", fontSize: "16px", margin: 0 }}>
                        {name}
                      </h3>
                      <p style={{ color: "rgba(255,255,255,0.8)", fontSize: "12px", margin: "4px 0 0 0" }}>
                        {algo.complexity} • {cat.name}
                      </p>
                    </div>
                    <div style={{ height: "350px", transform: "scale(0.6)", transformOrigin: "top left" }}>
                      <Component />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}