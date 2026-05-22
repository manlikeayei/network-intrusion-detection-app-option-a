# 🏗️ Project Architecture — NIDS Dashboard

## Complete Architecture Documentation

---

## Table of Contents

- [System Overview](#system-overview)
- [Architecture Diagram](#architecture-diagram)
- [Frontend Architecture](#frontend-architecture)
- [Component Hierarchy](#component-hierarchy)
- [Data Flow](#data-flow)
- [State Management](#state-management)
- [ML Pipeline Architecture](#ml-pipeline-architecture)
- [Build Pipeline](#build-pipeline)
- [File Organization](#file-organization)
- [Key Design Decisions](#key-design-decisions)
- [Performance Considerations](#performance-considerations)
- [Security Considerations](#security-considerations)
- [Extensibility](#extensibility)

---

## System Overview

The NIDS project is a **single-page application (SPA)** that visualizes machine learning model performance for network intrusion detection. It consists of two main parts:

1. **React Web Application** — Interactive dashboard for visualization and analysis
2. **Python ML Pipeline** — Training scripts for KNN, Decision Tree, and SVM classifiers

```
┌─────────────────────────────────────────────────────────────┐
│                      User Browser                           │
│  ┌─────────────────────────────────────────────────────┐    │
│  │              React SPA (Single Page App)            │    │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────────────┐  │    │
│  │  │Dashboard │  │Dataset   │  │ML Models         │  │    │
│  │  │          │  │Explorer  │  │Comparison        │  │    │
│  │  └──────────┘  └──────────┘  └──────────────────┘  │    │
│  │  ┌──────────┐  ┌──────────┐                        │    │
│  │  │Live      │  │Python    │                        │    │
│  │  │Detection │  │Code View │                        │    │
│  │  └──────────┘  └──────────┘                        │    │
│  └─────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
         │
         │ (Reference / Copy Code)
         ▼
┌─────────────────────────────────────────────────────────────┐
│                  Python ML Pipeline                         │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │Data Load │→ │Preprocess│→ │Train     │→ │Evaluate  │   │
│  │CIC IoT   │  │Scale     │  │KNN/DT/SVM│  │Metrics   │   │
│  │2023      │  │Encode    │  │          │  │Charts    │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└─────────────────────────────────────────────────────────────┘
```

---

## Architecture Diagram

```
                    ┌─────────────────┐
                    │   index.html    │
                    │  (Entry HTML)   │
                    └────────┬────────┘
                             │
                    ┌────────▼────────┐
                    │   main.tsx      │
                    │ (React Mount)   │
                    └────────┬────────┘
                             │
                    ┌────────▼────────┐
                    │    App.tsx      │
                    │ (Root Component)│
                    │   + Tab State   │
                    └────────┬────────┘
                             │
          ┌──────────┬───────┼───────┬──────────┐
          │          │       │       │          │
  ┌───────▼──┐ ┌────▼────┐ ┌▼─────┐ ┌▼───────┐ ┌▼───────┐
  │Dashboard │ │Dataset  │ │Models│ │Simul-  │ │Code    │
  │          │ │Explorer │ │View  │ │ator    │ │View    │
  └───────┬──┘ └────┬────┘ └──┬───┘ └───┬────┘ └───┬────┘
          │         │         │         │           │
          └─────────┴────┬────┴─────────┴───────────┘
                         │
                ┌────────▼────────┐
                │   mockData.ts   │
                │ (Pre-computed   │
                │  Model Metrics) │
                └─────────────────┘
```

---

## Frontend Architecture

### Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **UI Framework** | React 18 | Component-based UI |
| **Build Tool** | Vite 5 | Fast dev server, HMR, optimized builds |
| **Language** | TypeScript 5 | Type safety, IDE support |
| **Styling** | Tailwind CSS 3 | Utility-first CSS framework |
| **Charts** | Recharts 2 | Declarative charting for React |
| **Icons** | Lucide React | Consistent icon set |
| **State** | React Hooks | Local component state |

### Rendering Strategy

- **Single-Page Application (SPA):** All views rendered client-side
- **No routing library:** Tab-based navigation using React state
- **Lazy rendering:** Only active tab content is rendered
- **Static data:** Pre-computed metrics embedded in the bundle

---

## Component Hierarchy

```
App (Root)
├── Sidebar
│   ├── Logo / Brand
│   ├── Navigation Tabs
│   │   ├── Dashboard (Activity icon)
│   │   ├── Dataset Explorer (Database icon)
│   │   ├── ML Models (Cpu icon)
│   │   ├── Live Detection (Zap icon)
│   │   └── Python Code (Code2 icon)
│   └── Collapse Toggle
│
├── Dashboard
│   ├── Header + Status Badge
│   ├── StatCard × 4
│   ├── Model Comparison BarChart
│   ├── RadarChart (Multi-dimensional)
│   ├── Attack Categories PieChart
│   ├── Training Time Bars
│   ├── Key Findings List
│   └── Traffic AreaChart
│
├── DatasetExplorer
│   ├── Header
│   ├── File Upload Zone (drag-and-drop)
│   │   ├── File Input (hidden)
│   │   ├── Drop Handler
│   │   └── Status Display
│   ├── Error Banner (conditional)
│   │
│   ├── [When dataset imported]
│   │   ├── Sub-Tab Navigation
│   │   │   ├── Overview
│   │   │   ├── Data Preview
│   │   │   ├── Columns
│   │   │   └── Class Distribution
│   │   │
│   │   ├── Overview Tab
│   │   │   ├── Stats Cards (rows, cols, types)
│   │   │   ├── File Info Box
│   │   │   └── Column Summary Table
│   │   │
│   │   ├── Data Preview Tab
│   │   │   ├── Search Input
│   │   │   ├── Paginated Table
│   │   │   └── Pagination Controls
│   │   │
│   │   ├── Columns Tab
│   │   │   ├── Column Selector Pills
│   │   │   └── Column Detail Panel
│   │   │       ├── Stats Grid
│   │   │       ├── Numeric Histogram
│   │   │       └── Categorical Bar Chart
│   │   │
│   │   └── Distribution Tab
│   │       ├── BarChart (horizontal)
│   │       ├── PieChart
│   │       └── Class Breakdown Table
│   │
│   └── [When no import] Built-in Dataset
│       ├── Dataset Info Card
│       ├── Statistics Cards
│       ├── Attack Categories Grid
│       ├── Features Grid
│       └── Traffic Distribution BarChart
│
├── ModelsView
│   ├── Header
│   ├── Model Selector (KNN / DT / SVM)
│   ├── Model Details Panel
│   │   ├── Description
│   │   ├── Metric Bars
│   │   └── Timing Info
│   ├── Per-Class Accuracy BarChart
│   ├── Confusion Matrix Grid
│   ├── Training Curve LineChart
│   ├── Pros & Cons Lists
│   └── Feature Importance (DT only)
│
├── DetectionSimulator
│   ├── Header + Controls
│   ├── Stats Cards (4)
│   ├── Live Traffic Table
│   │   ├── Scrollable Table
│   │   └── Severity Badges
│   └── Model Agreement Cards
│
└── CodeView
    ├── Header + Copy Button
    ├── Code Tab Selector
    ├── Setup Instructions
    └── Code Block (syntax display)
```

---

## Data Flow

### 1. Application Startup

```
User opens app
    │
    ▼
index.html loads
    │
    ▼
main.tsx mounts React
    │
    ▼
App.tsx initializes
    │
    ├── activeTab = 'dashboard'
    └── sidebarOpen = true
    │
    ▼
Dashboard renders with mockData
```

### 2. Tab Navigation

```
User clicks tab
    │
    ▼
setActiveTab(newTab)
    │
    ▼
React re-renders
    │
    ▼
Only active tab content renders
    │
    ▼
Component state preserved across switches
```

### 3. Dataset Import Flow

```
User drops CSV file
    │
    ▼
handleDrop(e) → extract file
    │
    ▼
handleFile(file)
    │
    ├── setIsParsing(true)
    │
    ▼
FileReader.readAsText(file)
    │
    ▼
parseCSV(text)
    │
    ├── Split lines
    ├── Parse header (handle quoted fields)
    ├── Parse rows (max 5000)
    └── Return { headers, rows }
    │
    ▼
analyzeDataset(headers, rows, ...)
    │
    ├── Detect column types (numeric vs categorical)
    ├── Compute statistics per column
    ├── Auto-detect target column
    └── Build class distribution
    │
    ▼
setImportedData(dataset)
    │
    ▼
UI updates → show sub-tabs with data
```

### 4. Live Detection Simulator Flow

```
User clicks "Start"
    │
    ▼
setIsRunning(true)
    │
    ▼
useEffect starts setInterval(1500ms)
    │
    ▼
Every 1.5 seconds:
    │
    ├── processNext()
    │   ├── Get next sample from sampleTraffic
    │   ├── Append to logs
    │   ├── Update stats (total, attacks, benign)
    │   └── Increment index (loop back to 0 at end)
    │
    ▼
Table re-renders with new row
    │
    ▼
User clicks "Stop"
    │
    ▼
clearInterval + setIsRunning(false)
```

---

## State Management

### State Architecture

The application uses **local React state** (useState) without any global state management library. This is appropriate because:

1. **No shared state across tabs** — Each tab manages its own state
2. **Static data** — Model metrics are pre-computed and imported
3. **Simple navigation** — Single `activeTab` state variable
4. **No server communication** — All data is client-side

### State Variables by Component

| Component | State | Type | Purpose |
|-----------|-------|------|---------|
| **App** | `activeTab` | `Tab` | Current active tab |
| **App** | `sidebarOpen` | `boolean` | Sidebar visibility |
| **DatasetExplorer** | `importedData` | `ImportedDataset \| null` | Parsed CSV data |
| **DatasetExplorer** | `isDragging` | `boolean` | Drag-over visual |
| **DatasetExplorer** | `isParsing` | `boolean` | Loading state |
| **DatasetExplorer** | `parseError` | `string \| null` | Error message |
| **DatasetExplorer** | `previewPage` | `number` | Current page |
| **DatasetExplorer** | `selectedColumn` | `string \| null` | Column detail view |
| **DatasetExplorer** | `searchQuery` | `string` | Table search filter |
| **DatasetExplorer** | `activeSubTab` | `SubTab` | Active sub-tab |
| **ModelsView** | `selectedModel` | `'knn' \| 'dt' \| 'svm'` | Selected model |
| **DetectionSimulator** | `isRunning` | `boolean` | Simulation active |
| **DetectionSimulator** | `currentIndex` | `number` | Current packet index |
| **DetectionSimulator** | `logs` | `TrafficEntry[]` | Displayed packets |
| **DetectionSimulator** | `stats` | `Stats` | Running statistics |
| **CodeView** | `activeCode` | `'main' \| 'preprocessing'` | Code tab |
| **CodeView** | `copied` | `boolean` | Copy feedback |

---

## ML Pipeline Architecture

### Pipeline Stages

```
┌──────────────────────────────────────────────────────────────┐
│                    DATA LOADING                               │
│  ┌──────────────────────────────────────────────────────┐    │
│  │  cic_iot_2023.csv (13.5 GB)                          │    │
│  │  4,665,394 samples × 33 features + target            │    │
│  └──────────────────────────────────────────────────────┘    │
└──────────────────────────┬───────────────────────────────────┘
                           │
┌──────────────────────────▼───────────────────────────────────┐
│                    PREPROCESSING                              │
│  ┌────────────┐  ┌────────────┐  ┌──────────────────────┐   │
│  │ Drop NaN   │  │ Replace    │  │ Encode categorical   │   │
│  │ rows       │→ │ inf values │→ │ features (LabelEnc)  │   │
│  └────────────┘  └────────────┘  └──────────┬───────────┘   │
│                                              │                │
│  ┌────────────┐  ┌────────────┐  ┌──────────▼───────────┐   │
│  │ Feature    │  │ Standard   │  │ Train/Test Split     │   │
│  │ Selection  │← │ Scaling    │← │ (80/20, stratified)  │   │
│  └────────────┘  └────────────┘  └──────────────────────┘   │
└──────────────────────────┬───────────────────────────────────┘
                           │
┌──────────────────────────▼───────────────────────────────────┐
│                    MODEL TRAINING                             │
│                                                               │
│  ┌─────────────┐  ┌─────────────┐  ┌────────────────────┐   │
│  │    KNN      │  │ Decision    │  │       SVM          │   │
│  │             │  │ Tree        │  │                    │   │
│  │ K search    │  │ max_depth   │  │ RBF kernel         │   │
│  │ CV(5-fold)  │  │ =15         │  │ C=10, gamma=0.1   │   │
│  │ Best K=5    │  │ Gini split  │  │ One-vs-Rest        │   │
│  └──────┬──────┘  └──────┬──────┘  └─────────┬──────────┘   │
└─────────┼────────────────┼────────────────────┼──────────────┘
          │                │                    │
┌─────────▼────────────────▼────────────────────▼──────────────┐
│                    EVALUATION                                 │
│  ┌──────────────────────────────────────────────────────┐    │
│  │  Metrics: Accuracy, Precision, Recall, F1-Score      │    │
│  │  Tools: Confusion Matrix, Classification Report      │    │
│  │  Visualization: Heatmaps, Bar charts, ROC curves     │    │
│  └──────────────────────────────────────────────────────┘    │
└──────────────────────────────────────────────────────────────┘
```

### Feature Engineering

| Step | Description |
|------|-------------|
| **Missing Values** | Drop rows with NaN, replace infinities |
| **Encoding** | LabelEncoder for categorical features (Protocol_type) |
| **Scaling** | StandardScaler (zero mean, unit variance) — critical for KNN & SVM |
| **Selection** | SelectKBest with f_classif (top 20 features) |

### Model Hyperparameters

| Model | Parameter | Value | Rationale |
|-------|-----------|-------|-----------|
| **KNN** | n_neighbors | 5 | Found via 5-fold CV search (1-20) |
| **KNN** | metric | euclidean | Default, works well with scaled data |
| **DT** | max_depth | 15 | Prevents overfitting while maintaining accuracy |
| **DT** | min_samples_split | 20 | Minimum samples to split a node |
| **DT** | min_samples_leaf | 10 | Minimum samples at leaf node |
| **DT** | criterion | gini | Gini impurity for split quality |
| **SVM** | kernel | rbf | Handles non-linear boundaries |
| **SVM** | C | 10.0 | Regularization strength |
| **SVM** | gamma | 0.1 | Kernel coefficient |

---

## Build Pipeline

### Development

```
Source Files (src/)
    │
    ▼
Vite Dev Server
    │
    ├── TypeScript → JavaScript (esbuild)
    ├── CSS → Tailwind compilation
    ├── Hot Module Replacement (HMR)
    └── Source maps
    │
    ▼
localhost:5173
```

### Production Build

```
Source Files (src/)
    │
    ▼
vite build
    │
    ├── TypeScript → JavaScript (esbuild, minified)
    ├── Tailwind CSS → Purged & minified CSS
    ├── Tree shaking (dead code elimination)
    ├── Code splitting (if dynamic imports)
    ├── Asset optimization
    └── Hash-based filenames
    │
    ▼
dist/
    ├── index.html (with inlined JS/CSS via vite-plugin-singlefile)
    └── (all assets inlined)
```

### Build Configuration

| Setting | Value | Purpose |
|---------|-------|---------|
| **Bundler** | Vite (Rollup for production) | Fast builds, optimized output |
| **Transpiler** | esbuild | Fast TypeScript compilation |
| **CSS** | Tailwind CSS (JIT) | Only used utilities included |
| **Output** | Single HTML file | Easy deployment, no CDN needed |
| **Target** | Modern browsers | ES2020+ |

---

## File Organization

### Principle: Feature-based with shared utilities

```
src/
├── main.tsx              # React entry point
│   └── Mounts <App /> to #root
│
├── index.css             # Global styles
│   └── Tailwind directives
│
├── App.tsx               # Root component (1800+ lines)
│   ├── All view components
│   ├── Helper components
│   ├── CSV parser functions
│   └── Dataset analyzer functions
│
├── data/
│   └── mockData.ts       # Static data layer
│       ├── datasetInfo
│       ├── modelMetrics (KNN, DT, SVM)
│       ├── realtimeData
│       ├── sampleTraffic
│       ├── pythonCode
│       └── preprocessingCode
│
└── utils/
    └── cn.ts             # Tailwind class merge utility
```

### Why Single-File Components?

The application uses a single `App.tsx` file for all components because:

1. **Tight coupling:** All components share the same data model
2. **No reuse:** Components are specific to this application
3. **Simplicity:** Easier to understand the full picture
4. **Build speed:** Fewer module resolutions

For larger projects, consider splitting into:
```
src/components/
├── Dashboard.tsx
├── DatasetExplorer.tsx
├── ModelsView.tsx
├── DetectionSimulator.tsx
├── CodeView.tsx
└── shared/
    ├── StatCard.tsx
    ├── MetricBar.tsx
    └── InfoBox.tsx
```

---

## Key Design Decisions

### 1. Pre-computed Metrics vs Live Computation

**Decision:** Pre-compute all ML metrics and embed as static data.

**Rationale:**
- ML training takes minutes/hours — not feasible in browser
- Results are deterministic for fixed dataset and hyperparameters
- Reduces complexity — no Python backend needed
- Enables fully static deployment

### 2. CSV Import with Client-Side Parsing

**Decision:** Parse CSV files entirely in the browser.

**Rationale:**
- No server needed — maintains static deployment
- Works offline
- Privacy — data never leaves the user's machine
- 5000-row cap prevents memory issues

### 3. No Routing Library

**Decision:** Use simple state-based tab navigation.

**Rationale:**
- Only 5 views — no need for React Router
- Simpler code, smaller bundle
- State preservation across tabs is trivial

### 4. Recharts for Visualization

**Decision:** Use Recharts instead of D3.js or Chart.js.

**Rationale:**
- Declarative React API — fits component model
- Good TypeScript support
- Sufficient chart types (bar, line, pie, radar, area)
- Smaller learning curve

### 5. Tailwind CSS for Styling

**Decision:** Use Tailwind CSS instead of CSS modules or styled-components.

**Rationale:**
- Utility-first approach — rapid development
- No CSS file management
- Automatic purging — minimal CSS in production
- Consistent design system via config

---

## Performance Considerations

### Bundle Size

| Metric | Value |
|--------|-------|
| Total bundle | ~747 KB |
| Gzipped | ~212 KB |
| React + ReactDOM | ~130 KB |
| Recharts | ~200 KB |
| Application code | ~100 KB |
| Data (mockData.ts) | ~15 KB |

### Optimization Strategies

| Strategy | Implementation |
|----------|---------------|
| **Tree shaking** | Vite/Rollup eliminates unused exports |
| **Tailwind purging** | Only used utility classes included |
| **Single file output** | vite-plugin-singlefile inlines all assets |
| **Row cap on import** | Max 5000 rows parsed from CSV |
| **Pagination** | Data preview shows 25 rows per page |
| **Lazy rendering** | Only active tab content rendered |

### Memory Considerations

| Scenario | Memory Impact | Mitigation |
|----------|--------------|------------|
| Large CSV upload | High (5000 rows × N cols) | Row cap at 5000 |
| Chart rendering | Medium (SVG elements) | Recharts virtualization |
| State updates | Low (local state only) | React batched updates |

---

## Security Considerations

### Client-Side Only

Since this is a fully static application:

| Concern | Status | Notes |
|---------|--------|-------|
| **XSS** | Low risk | No eval(), React auto-escapes |
| **CSRF** | Not applicable | No server, no cookies |
| **Data privacy** | High | CSV data stays in browser |
| **Supply chain** | Standard | npm dependencies, review regularly |
| **CSP** | Recommended | Add Content-Security-Policy header |

### Recommendations for Production

1. Add Content-Security-Policy headers
2. Use HTTPS for all deployments
3. Regularly audit npm dependencies (`npm audit`)
4. Keep Python dependencies updated
5. Never commit sensitive data to the repository

---

## Extensibility

### Adding a New ML Model

1. Train the model in Python and compute metrics
2. Add metrics to `mockData.ts` under `modelMetrics`
3. Add a new entry to the model selector in `ModelsView`
4. Add model-specific visualizations if needed

### Adding a New View/Tab

1. Add a new tab entry in the `App` component's `tabs` array
2. Create the view component
3. Add a conditional render in the main content area

### Adding Real-Time Data

1. Replace `sampleTraffic` with a WebSocket connection
2. Add a data fetching layer (e.g., `useTrafficData` hook)
3. Update the `DetectionSimulator` to use real data

### Adding Backend Support

1. Create a Python Flask/FastAPI backend
2. Move CSV parsing server-side for large files
3. Add API endpoints for model training
4. Replace static data with API calls

---

## Summary

| Aspect | Choice | Reason |
|--------|--------|--------|
| Architecture | SPA, no backend | Simple deployment, offline-capable |
| Framework | React 18 + TypeScript | Type safety, component model |
| Build | Vite 5 | Fast development, optimized builds |
| Styling | Tailwind CSS 3 | Rapid development, small output |
| Charts | Recharts 2 | React-native, declarative |
| State | React hooks | Simple, no external dependencies |
| Data | Pre-computed static | No server needed, instant loading |
| ML | scikit-learn (Python) | Industry standard, well-documented |
| Deployment | Static files | Any web server, CDN, or LAN |
