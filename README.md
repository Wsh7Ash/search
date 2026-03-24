# 🔍 Search Algorithms Visualizer

A comprehensive interactive visualization tool for 10+ search algorithms across multiple categories with real-time animation, performance metrics, and educational insights.

## 🚀 Features

### 📊 Algorithm Categories

#### 🔍 Uninformed Search (Blind Search)
- **Breadth-First Search (BFS)** - Level-by-level graph traversal
- **Depth-First Search (DFS)** - Deep exploration with backtracking

#### 🎯 Informed Search (Heuristic Search)
- **A* Pathfinding** - Optimal pathfinding with f = g + h heuristic

#### ⛰️ Local Search (Optimization)
- **Hill Climbing** - Gradient ascent with multiple variants
  - Steepest Ascent
  - Stochastic Hill Climbing
  - Random-Restart Hill Climbing

#### 🎮 Adversarial Search (Game AI)
- **Minimax** - Game tree decision making with Alpha-Beta Pruning

#### 🔢 Array-Based Search
- **Linear Search** - Sequential array traversal
- **Binary Search** - Divide and conquer on sorted arrays
- **Jump Search** - Block-based array searching
- **Interpolation Search** - Position-based estimation

### 🎮 Interactive Controls
- ⚡ **Speed Control**: Adjust visualization speed (1-100%)
- 🎯 **Data Size**: Dynamic graph/array sizing (up to 1000+ items)
- 🎨 **Data Patterns**: Random, sorted, custom configurations
- ⏸ **Stop/Reset**: Full control over algorithm execution
- 📈 **Real-time Stats**: Nodes visited, path length, time complexity

### 🎨 Visual Features
- 🌈 **Color-coded Operations**: Different colors for visited, current, goal nodes
- 📊 **Performance Metrics**: Live statistics and complexity analysis
- 📝 **Step-by-step Logs**: Detailed execution trace
- 🎯 **Dark Theme**: Professional dark interface
- 📱 **Responsive Design**: Works on all screen sizes
- 🔄 **Multiple View Modes**: Single, Grid, Compare views

## 🛠️ Technologies

### Frontend
- **React 18** - Component-based UI framework
- **Vite** - Fast development server and build tool
- **JavaScript/JSX** - Modern ES6+ features
- **SVG Graphics** - Scalable vector visualizations
- **CSS3** - Responsive styling with animations

## 📁 Project Structure

```
Search/
├── README.md                 # This file
├── package.json             # Node.js dependencies
├── vite.config.js           # Vite configuration
├── index.html              # Entry HTML file
├── src/
│   └── main.jsx           # React application entry
├── algorithms/            # Search algorithm visualizers
│   ├── uninformed/        # Blind search algorithms
│   │   ├── bfs.jsx       # Breadth-First Search
│   │   └── dfs.jsx       # Depth-First Search
│   ├── informed/         # Heuristic search algorithms
│   │   └── astar.jsx     # A* Pathfinding
│   ├── local/            # Optimization algorithms
│   │   └── hill-climbing.jsx # Hill Climbing
│   └── adversarial/      # Game AI algorithms
│       └── minimax.jsx   # Minimax with Alpha-Beta Pruning
├── all-search-visualizer.jsx # Comprehensive search viewer
├── linear-search.jsx     # Linear array search
├── binary-search.jsx     # Binary array search
├── jump-search.jsx       # Jump array search
└── interpolation-search.jsx # Interpolation array search
```

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ 
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Sort&Search/Search
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Open in browser**
   Navigate to `http://localhost:3000`

### Build for Production

```bash
npm run build
```

## 🎯 Usage Guide

### Individual Algorithm View
1. Select any search algorithm from the sidebar
2. Choose algorithm category (Uninformed, Informed, Local, Adversarial)
3. Adjust data size and configuration
4. Click "START" to begin visualization
5. Use "STOP" to pause execution
6. Click "RESET" to generate new data

### Multiple View Modes
- **Single View**: Focus on one algorithm with detailed controls
- **Grid View**: See all algorithms simultaneously
- **Compare Mode**: Side-by-side performance comparison

### Controls
- **Speed Slider**: Control animation speed (1-100%)
- **Data Size**: Set number of nodes/elements (up to 1000+)
- **Algorithm Selection**: Choose specific algorithm
- **Category Filter**: Browse by search type
- **START**: Begin search animation
- **STOP**: Pause current algorithm
- **RESET**: Generate new data

## 📊 Algorithm Complexity

| Algorithm | Type | Best | Average | Worst | Space |
|------------|------|-------|----------|--------|-------|
| **Linear Search** | Array | O(1) | O(n) | O(n) | O(1) |
| **Binary Search** | Array | O(1) | O(log n) | O(log n) | O(1) |
| **Jump Search** | Array | O(1) | O(√n) | O(√n) | O(1) |
| **Interpolation Search** | Array | O(1) | O(log log n) | O(n) | O(1) |
| **BFS** | Graph | O(1) | O(V+E) | O(V+E) | O(V) |
| **DFS** | Graph | O(1) | O(V+E) | O(V+E) | O(V) |
| **A* Search** | Graph | O(b^d) | O(b^d) | O(b^d) | O(b^d) |
| **Hill Climbing** | Local | O(1) | O(n) | O(n) | O(1) |
| **Minimax** | Game | O(b^d) | O(b^d) | O(b^d) | O(b^d) |

**Legend**: V=Vertices, E=Edges, b=branching factor, d=depth, n=elements

## 🎨 Color Legend

| Color | Meaning |
|-------|---------|
| 🔵 Blue | Default/Unvisited node |
| 🔴 Red | Current node being processed |
| 🟢 Green | Visited node |
| 🟡 Yellow | Goal/Target node |
| 🟣 Purple | Path found |
| ⚪ White | Start node |
| 🟠 Orange | Pruned node (Minimax) |
| 🔷 Cyan | Open set (A*) |
| 🔸 Pink | Closed set (A*) |

## 🔍 Algorithm Categories Explained

### Uninformed Search (Blind Search)
Algorithms that explore without using domain-specific knowledge:
- **BFS**: Explores level by level, guarantees shortest path
- **DFS**: Explores deeply before backtracking, uses less memory

### Informed Search (Heuristic Search)
Algorithms that use problem-specific knowledge to guide search:
- **A***: Combines path cost and heuristic, optimal and complete

### Local Search (Optimization)
Algorithms that find optimal solutions in large search spaces:
- **Hill Climbing**: Iteratively improves solution, may get stuck in local optima

### Adversarial Search (Game AI)
Algorithms for competitive environments with opponents:
- **Minimax**: Optimal decision-making in zero-sum games
- **Alpha-Beta Pruning**: Optimizes Minimax by eliminating branches

## 🎯 Learning Outcomes

After using this visualizer, you'll understand:
- How different search algorithms work step-by-step
- When to use each search strategy
- The trade-offs between time and space complexity
- How heuristics improve search efficiency
- Game tree evaluation and pruning techniques
- Local optimization challenges

## 🎮 Interactive Features

### Graph Algorithms (BFS, DFS, A*)
- **Dynamic Graph Generation**: Random connected graphs
- **Start/Goal Selection**: Choose any nodes
- **Real-time Visualization**: See frontier expansion
- **Path Reconstruction**: Final path highlighting

### Array Algorithms (Linear, Binary, Jump, Interpolation)
- **Sorted/Unsorted Data**: Different array configurations
- **Target Selection**: Choose search target
- **Step-by-step Comparison**: See search progress
- **Performance Comparison**: Compare different strategies

### Game AI (Minimax)
- **Interactive Game Tree**: Expandable tree visualization
- **Alpha-Beta Pruning**: See pruning in action
- **Move Evaluation**: Understand minimax decisions
- **Tree Size Control**: Adjust complexity

### Local Search (Hill Climbing)
- **Landscape Visualization**: See optimization surface
- **Multiple Variants**: Compare different strategies
- **Local Optima Detection**: Understand algorithm limitations
- **Restart Strategies**: See random-restart benefits

## 📈 Performance Metrics

Each algorithm provides real-time statistics:
- **Nodes/Elements Visited**: Track exploration progress
- **Path Length**: Measure solution quality
- **Time Complexity**: Visualize algorithm efficiency
- **Space Usage**: Monitor memory consumption
- **Comparisons Made**: Count algorithm operations

### Adding New Algorithms
1. Create new JSX file in appropriate `algorithms/` subdirectory
2. Follow the existing component structure
3. Add to `all-search-visualizer.jsx`
4. Update README.md with algorithm details
5. Test thoroughly with different data sizes

## 📝 Educational Value

This visualizer helps students and developers:
- **Understand** algorithm behavior visually
- **Compare** different search strategies
- **Learn** time and space complexity
- **Identify** best use cases for each algorithm
- **Practice** algorithm implementation
- **Explore** advanced AI techniques

## 🎯 Use Cases

Perfect for:
- **Computer Science Courses**: Algorithm visualization
- **Interview Preparation**: Understanding search algorithms
- **AI/ML Education**: Pathfinding and optimization
- **Game Development**: AI decision-making
- **Algorithm Research**: Performance comparison
- **Self-Learning**: Interactive algorithm study

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- **React Team** - For the amazing UI framework
- **Vite Team** - For the fast build tool
- **Algorithm Community** - For the search algorithm implementations
- **Educational Resources** - That made this project possible
- **AI Researchers** - For pathfinding and game AI algorithms
