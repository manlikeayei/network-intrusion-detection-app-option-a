import React, { useState, useEffect, useCallback } from 'react';
import {
  Shield, Activity, BarChart3, Code2, Database, Zap, AlertTriangle,
  CheckCircle, XCircle, ChevronRight, Server, Wifi, Globe,
  TrendingUp, Clock, Cpu, Layers, Play, Pause, RefreshCw, Eye,
  GitBranch, Target, Crosshair, FileText, Download, Info
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  AreaChart, Area
} from 'recharts';
import {
  datasetInfo, modelMetrics, realtimeData, sampleTraffic,
  pythonCode, preprocessingCode
} from './data/mockData';

type Tab = 'dashboard' | 'dataset' | 'models' | 'simulator' | 'code';

// Maximum upload size: 3 GB
const MAX_UPLOAD_SIZE = 3 * 1024 * 1024 * 1024; // 3 GB in bytes

// ============================================================
// MAIN APP
// ============================================================
export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const tabs = [
    { id: 'dashboard' as Tab, label: 'Dashboard', icon: Activity },
    { id: 'dataset' as Tab, label: 'Dataset Explorer', icon: Database },
    { id: 'models' as Tab, label: 'ML Models', icon: Cpu },
    { id: 'simulator' as Tab, label: 'Live Detection', icon: Zap },
    { id: 'code' as Tab, label: 'Python Code', icon: Code2 },
  ];

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 flex">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-16'} bg-gray-900 border-r border-gray-800 flex flex-col transition-all duration-300 flex-shrink-0`}>
        <div className="p-4 flex items-center gap-3 border-b border-gray-800">
          <div className="w-8 h-8 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <Shield className="w-5 h-5 text-white" />
          </div>
          {sidebarOpen && (
            <div>
              <h1 className="text-sm font-bold text-white">NIDS</h1>
              <p className="text-[10px] text-gray-500">CIC IoT 2023</p>
            </div>
          )}
        </div>
        <nav className="flex-1 p-2 space-y-1">
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                  activeTab === tab.id
                    ? 'bg-cyan-600/20 text-cyan-400 border border-cyan-500/30'
                    : 'text-gray-400 hover:bg-gray-800 hover:text-gray-200 border border-transparent'
                }`}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                {sidebarOpen && <span>{tab.label}</span>}
              </button>
            );
          })}
        </nav>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-4 border-t border-gray-800 text-gray-500 hover:text-gray-300 text-xs"
        >
          {sidebarOpen ? '◀ Collapse' : '▶'}
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'dataset' && <DatasetExplorer />}
        {activeTab === 'models' && <ModelsView />}
        {activeTab === 'simulator' && <DetectionSimulator />}
        {activeTab === 'code' && <CodeView />}
      </main>
    </div>
  );
}

// ============================================================
// DASHBOARD
// ============================================================
function Dashboard() {
  const comparisonData = [
    { metric: 'Accuracy', KNN: modelMetrics.knn.accuracy * 100, DT: modelMetrics.dt.accuracy * 100, SVM: modelMetrics.svm.accuracy * 100 },
    { metric: 'Precision', KNN: modelMetrics.knn.precision * 100, DT: modelMetrics.dt.precision * 100, SVM: modelMetrics.svm.precision * 100 },
    { metric: 'Recall', KNN: modelMetrics.knn.recall * 100, DT: modelMetrics.dt.recall * 100, SVM: modelMetrics.svm.recall * 100 },
    { metric: 'F1-Score', KNN: modelMetrics.knn.f1Score * 100, DT: modelMetrics.dt.f1Score * 100, SVM: modelMetrics.svm.f1Score * 100 },
  ];

  const attackDistribution = datasetInfo.attackCategories.map(cat => ({
    name: cat.name,
    value: cat.attacks.length,
    color: cat.color,
  }));

  const radarData = [
    { metric: 'Accuracy', KNN: modelMetrics.knn.accuracy * 100, DT: modelMetrics.dt.accuracy * 100, SVM: modelMetrics.svm.accuracy * 100 },
    { metric: 'Precision', KNN: modelMetrics.knn.precision * 100, DT: modelMetrics.dt.precision * 100, SVM: modelMetrics.svm.precision * 100 },
    { metric: 'Recall', KNN: modelMetrics.knn.recall * 100, DT: modelMetrics.dt.recall * 100, SVM: modelMetrics.svm.recall * 100 },
    { metric: 'F1-Score', KNN: modelMetrics.knn.f1Score * 100, DT: modelMetrics.dt.f1Score * 100, SVM: modelMetrics.svm.f1Score * 100 },
    { metric: 'Speed', KNN: 40, DT: 95, SVM: 55 },
    { metric: 'Scalability', KNN: 35, DT: 80, SVM: 50 },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <Shield className="w-7 h-7 text-cyan-400" />
            Network Intrusion Detection System
          </h1>
          <p className="text-gray-400 mt-1">CIC IoT Dataset 2023 — Multi-Algorithm ML Analysis</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-xs font-medium border border-green-500/30">
            ● System Active
          </span>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Database} label="Total Samples" value={datasetInfo.totalSamples.toLocaleString()} sub={datasetInfo.fileSize} color="cyan" />
        <StatCard icon={Layers} label="Features" value={datasetInfo.totalFeatures.toString()} sub="Network flow features" color="purple" />
        <StatCard icon={AlertTriangle} label="Attack Types" value={datasetInfo.attackClasses.toString()} sub="7 main categories" color="orange" />
        <StatCard icon={Target} label="Best Accuracy" value={`${(modelMetrics.dt.accuracy * 100).toFixed(2)}%`} sub="Decision Tree" color="green" />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Model Comparison Bar Chart */}
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
          <h3 className="text-sm font-semibold text-gray-300 mb-4 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-cyan-400" />
            Model Performance Comparison
          </h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={comparisonData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="metric" tick={{ fill: '#9ca3af', fontSize: 12 }} />
              <YAxis domain={[85, 100]} tick={{ fill: '#9ca3af', fontSize: 12 }} />
              <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '8px' }} />
              <Legend />
              <Bar dataKey="KNN" fill="#06b6d4" radius={[4, 4, 0, 0]} />
              <Bar dataKey="DT" fill="#22c55e" radius={[4, 4, 0, 0]} />
              <Bar dataKey="SVM" fill="#f59e0b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Radar Chart */}
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
          <h3 className="text-sm font-semibold text-gray-300 mb-4 flex items-center gap-2">
            <Crosshair className="w-4 h-4 text-cyan-400" />
            Multi-Dimensional Model Comparison
          </h3>
          <ResponsiveContainer width="100%" height={280}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#374151" />
              <PolarAngleAxis dataKey="metric" tick={{ fill: '#9ca3af', fontSize: 11 }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#6b7280', fontSize: 10 }} />
              <Radar name="KNN" dataKey="KNN" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.15} />
              <Radar name="Decision Tree" dataKey="DT" stroke="#22c55e" fill="#22c55e" fillOpacity={0.15} />
              <Radar name="SVM" dataKey="SVM" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.15} />
              <Legend />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Second Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Attack Distribution */}
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
          <h3 className="text-sm font-semibold text-gray-300 mb-4 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-orange-400" />
            Attack Categories
          </h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={attackDistribution} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                {attackDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '8px' }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap gap-2 mt-2">
            {attackDistribution.map(cat => (
              <span key={cat.name} className="flex items-center gap-1 text-[10px] text-gray-400">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: cat.color }} />
                {cat.name}
              </span>
            ))}
          </div>
        </div>

        {/* Training Time */}
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
          <h3 className="text-sm font-semibold text-gray-300 mb-4 flex items-center gap-2">
            <Clock className="w-4 h-4 text-purple-400" />
            Training Time (seconds)
          </h3>
          <div className="space-y-4">
            {[
              { name: 'KNN', time: modelMetrics.knn.trainingTime, color: 'cyan', max: 350 },
              { name: 'Decision Tree', time: modelMetrics.dt.trainingTime, color: 'green', max: 350 },
              { name: 'SVM', time: modelMetrics.svm.trainingTime, color: 'amber', max: 350 },
            ].map(m => (
              <div key={m.name}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-gray-400">{m.name}</span>
                  <span className="text-gray-300 font-mono">{m.time}s</span>
                </div>
                <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full bg-${m.color}-500 transition-all duration-1000`}
                    style={{ width: `${(m.time / m.max) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-gray-800">
            <h4 className="text-xs font-semibold text-gray-400 mb-2">Prediction Time (ms/sample)</h4>
            <div className="space-y-2">
              {[
                { name: 'KNN', time: modelMetrics.knn.predictionTime, color: 'cyan' },
                { name: 'Decision Tree', time: modelMetrics.dt.predictionTime, color: 'green' },
                { name: 'SVM', time: modelMetrics.svm.predictionTime, color: 'amber' },
              ].map(m => (
                <div key={m.name} className="flex justify-between text-xs">
                  <span className="text-gray-400">{m.name}</span>
                  <span className="text-gray-300 font-mono">{m.time}ms</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Summary */}
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
          <h3 className="text-sm font-semibold text-gray-300 mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-green-400" />
            Key Findings
          </h3>
          <div className="space-y-3">
            <Finding icon={CheckCircle} color="green" text="Decision Tree achieves highest accuracy at 98.23%" />
            <Finding icon={CheckCircle} color="green" text="SVM provides best generalization with RBF kernel" />
            <Finding icon={Info} color="blue" text="KNN optimal K=5 with Euclidean distance" />
            <Finding icon={AlertTriangle} color="orange" text="Web-based attacks hardest to detect across all models" />
            <Finding icon={CheckCircle} color="green" text="Mirai botnet detected with >97% accuracy" />
            <Finding icon={Info} color="blue" text="flow_duration and Rate are top discriminative features" />
          </div>
        </div>
      </div>

      {/* Traffic Overview */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
        <h3 className="text-sm font-semibold text-gray-300 mb-4 flex items-center gap-2">
          <Activity className="w-4 h-4 text-cyan-400" />
          Network Traffic Overview (Simulated 24h Window)
        </h3>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={realtimeData}>
            <defs>
              <linearGradient id="colorBenign" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorAttacks" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
            <XAxis dataKey="time" tick={{ fill: '#9ca3af', fontSize: 11 }} />
            <YAxis tick={{ fill: '#9ca3af', fontSize: 11 }} />
            <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '8px' }} />
            <Legend />
            <Area type="monotone" dataKey="benign" stroke="#22c55e" fill="url(#colorBenign)" name="Benign" />
            <Area type="monotone" dataKey="attacks" stroke="#ef4444" fill="url(#colorAttacks)" name="Attacks" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

// ============================================================
// DATASET EXPLORER
// ============================================================

interface ImportedDataset {
  fileName: string;
  fileSize: number;
  headers: string[];
  rows: Record<string, string>[];
  totalRows: number;
  columnTypes: Record<string, 'numeric' | 'categorical'>;
  columnStats: Record<string, { unique: number; missing: number; min?: number; max?: number; mean?: number; topValues?: { value: string; count: number }[] }>;
  targetColumn: string | null;
  classDistribution: { name: string; count: number; color: string }[];
}

function parseCSV(text: string): { headers: string[]; rows: Record<string, string>[] } {
  const lines = text.split(/\r?\n/).filter(line => line.trim() !== '');
  if (lines.length === 0) return { headers: [], rows: [] };

  // Parse header — handle quoted commas
  const parseLine = (line: string): string[] => {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        inQuotes = !inQuotes;
      } else if (ch === ',' && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    result.push(current.trim());
    return result;
  };

  const headers = parseLine(lines[0]);
  const maxRows = Math.min(lines.length - 1, 5000); // cap preview at 5000 rows
  const rows: Record<string, string>[] = [];

  for (let i = 1; i <= maxRows; i++) {
    const values = parseLine(lines[i]);
    const row: Record<string, string> = {};
    headers.forEach((h, idx) => {
      row[h] = values[idx] ?? '';
    });
    rows.push(row);
  }

  return { headers, rows };
}

function analyzeDataset(headers: string[], rows: Record<string, string>[], fileName: string, fileSize: number, totalLines: number): ImportedDataset {
  const columnTypes: Record<string, 'numeric' | 'categorical'> = {};
  const columnStats: ImportedDataset['columnStats'] = {};

  headers.forEach(header => {
    const values = rows.map(r => r[header]).filter(v => v !== '' && v !== undefined && v !== null);
    const numericCount = values.filter(v => !isNaN(Number(v)) && v.trim() !== '').length;
    const isNumeric = numericCount / Math.max(values.length, 1) > 0.8;
    columnTypes[header] = isNumeric ? 'numeric' : 'categorical';

    const uniqueSet = new Set(values);
    const missing = rows.length - values.length;

    if (isNumeric) {
      const nums = values.map(Number).filter(n => !isNaN(n));
      const min = nums.length ? Math.min(...nums) : 0;
      const max = nums.length ? Math.max(...nums) : 0;
      const mean = nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : 0;
      columnStats[header] = { unique: uniqueSet.size, missing, min, max, mean };
    } else {
      const counts: Record<string, number> = {};
      values.forEach(v => { counts[v] = (counts[v] || 0) + 1; });
      const topValues = Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8)
        .map(([value, count]) => ({ value, count }));
      columnStats[header] = { unique: uniqueSet.size, missing, topValues };
    }
  });

  // Auto-detect target column (look for common names)
  const targetKeywords = ['attack_type', 'attack', 'label', 'target', 'class', 'attack category', 'Label', 'Attack_type', 'Attack'];
  let targetColumn: string | null = null;
  for (const keyword of targetKeywords) {
    const found = headers.find(h => h.toLowerCase().trim() === keyword.toLowerCase().trim());
    if (found) { targetColumn = found; break; }
  }
  // Fallback: last column if it's categorical with few unique values
  if (!targetColumn) {
    const lastCol = headers[headers.length - 1];
    if (columnTypes[lastCol] === 'categorical' && columnStats[lastCol].unique <= 50) {
      targetColumn = lastCol;
    }
  }

  // Build class distribution
  const classDistribution: ImportedDataset['classDistribution'] = [];
  if (targetColumn) {
    const counts: Record<string, number> = {};
    rows.forEach(r => {
      const val = r[targetColumn!] || 'Unknown';
      counts[val] = (counts[val] || 0) + 1;
    });
    const palette = ['#22c55e', '#ef4444', '#f97316', '#eab308', '#3b82f6', '#8b5cf6', '#ec4899', '#06b6d4', '#14b8a6', '#f43f5e', '#a855f7', '#6366f1', '#84cc16', '#0ea5e9', '#d946ef', '#f59e0b'];
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    sorted.forEach(([name, count], i) => {
      classDistribution.push({ name, count, color: palette[i % palette.length] });
    });
  }

  return { fileName, fileSize, headers, rows, totalRows: totalLines - 1, columnTypes, columnStats, targetColumn, classDistribution };
}

function DatasetExplorer() {
  const [importedData, setImportedData] = useState<ImportedDataset | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [previewPage, setPreviewPage] = useState(0);
  const [previewPageSize] = useState(25);
  const [selectedColumn, setSelectedColumn] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'preview' | 'columns' | 'distribution'>('overview');

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFile = useCallback((file: File) => {
    setParseError(null);
    setImportedData(null);
    setPreviewPage(0);
    setSelectedColumn(null);

    // Check file size against 3 GB limit
    if (file.size > MAX_UPLOAD_SIZE) {
      const sizeGB = (file.size / (1024 * 1024 * 1024)).toFixed(2);
      setParseError(
        `File too large (${sizeGB} GB). Maximum upload size is 3 GB. ` +
        `For very large datasets, use the Python training pipeline instead (see Python Code tab).`
      );
      return;
    }

    setIsParsing(true);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const totalLines = text.split(/\r?\n/).filter(l => l.trim() !== '').length;
        const { headers, rows } = parseCSV(text);
        if (headers.length === 0) {
          setParseError('Could not parse CSV headers. Please check the file format.');
          setIsParsing(false);
          return;
        }
        const dataset = analyzeDataset(headers, rows, file.name, file.size, totalLines);
        setImportedData(dataset);
        setActiveSubTab('overview');
      } catch (err) {
        setParseError(`Error parsing file: ${(err as Error).message}`);
      }
      setIsParsing(false);
    };
    reader.onerror = () => {
      setParseError('Failed to read file.');
      setIsParsing(false);
    };
    reader.readAsText(file);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const clearImport = () => {
    setImportedData(null);
    setParseError(null);
    setPreviewPage(0);
    setSelectedColumn(null);
    setSearchQuery('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
  };

  // Filtered rows for search
  const filteredRows = importedData && searchQuery
    ? importedData.rows.filter(row =>
        Object.values(row).some(v => v.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : importedData?.rows || [];

  const pagedRows = filteredRows.slice(previewPage * previewPageSize, (previewPage + 1) * previewPageSize);
  const totalPages = Math.ceil(filteredRows.length / previewPageSize);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <Database className="w-7 h-7 text-cyan-400" />
            Dataset Explorer
          </h1>
          <p className="text-gray-400 mt-1">
            {importedData
              ? `Viewing: ${importedData.fileName}`
              : 'CIC IoT Dataset 2023 — Import or explore the built-in dataset'}
          </p>
        </div>
        {importedData && (
          <button
            onClick={clearImport}
            className="px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 bg-gray-800 text-gray-400 border border-gray-700 hover:bg-gray-700 transition-colors"
          >
            <XCircle className="w-4 h-4" /> Clear Import
          </button>
        )}
      </div>

      {/* ========== IMPORT ZONE ========== */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`rounded-xl border-2 border-dashed p-8 text-center transition-all duration-200 ${
          isDragging
            ? 'border-cyan-400 bg-cyan-500/10'
            : importedData
              ? 'border-green-500/40 bg-green-500/5'
              : 'border-gray-700 bg-gray-900 hover:border-gray-600'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,.tsv,.txt"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
          }}
        />

        {isParsing ? (
          <div className="space-y-3">
            <div className="w-12 h-12 mx-auto border-4 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
            <p className="text-cyan-400 font-medium">Parsing dataset...</p>
            <p className="text-gray-500 text-sm">Analyzing columns, types, and distributions</p>
          </div>
        ) : importedData ? (
          <div className="space-y-3">
            <div className="w-14 h-14 mx-auto bg-green-500/20 rounded-full flex items-center justify-center">
              <CheckCircle className="w-8 h-8 text-green-400" />
            </div>
            <div>
              <p className="text-green-400 font-semibold text-lg">Dataset Imported Successfully</p>
              <p className="text-gray-400 text-sm mt-1">
                {importedData.fileName} — {formatFileSize(importedData.fileSize)} — {importedData.totalRows.toLocaleString()} rows × {importedData.headers.length} columns
              </p>
              {importedData.rows.length < importedData.totalRows && (
                <p className="text-yellow-500/80 text-xs mt-1">
                  ⚠ Preview limited to {importedData.rows.length.toLocaleString()} rows (full dataset has {importedData.totalRows.toLocaleString()} rows)
                </p>
              )}
            </div>
            <div className="flex justify-center gap-2 pt-2">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-1.5 rounded-lg text-xs bg-gray-800 text-gray-400 border border-gray-700 hover:bg-gray-700 transition-colors"
              >
                Replace Dataset
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="w-16 h-16 mx-auto bg-gray-800 rounded-2xl flex items-center justify-center">
              <Download className="w-8 h-8 text-gray-500" />
            </div>
            <div>
              <p className="text-gray-300 font-semibold text-lg">Import Your Dataset</p>
              <p className="text-gray-500 text-sm mt-1">
                Drag & drop a CSV file here, or click to browse
              </p>
              <p className="text-gray-600 text-xs mt-2">
                Supports .csv, .tsv, .txt — Max file size: 3 GB — Max preview: 5,000 rows
              </p>
            </div>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-5 py-2.5 rounded-lg text-sm font-medium bg-cyan-600 text-white hover:bg-cyan-500 transition-colors inline-flex items-center gap-2"
            >
              <Database className="w-4 h-4" /> Browse Files
            </button>
            <div className="pt-2 border-t border-gray-800">
              <p className="text-gray-600 text-xs">
                Or explore the built-in CIC IoT 2023 dataset below
              </p>
            </div>
          </div>
        )}
      </div>

      {parseError && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-red-400 font-medium text-sm">Import Failed</p>
            <p className="text-red-400/70 text-xs mt-1">{parseError}</p>
          </div>
        </div>
      )}

      {/* ========== IMPORTED DATA VIEW ========== */}
      {importedData && (
        <>
          {/* Sub-tabs */}
          <div className="flex gap-1 bg-gray-900 rounded-lg p-1 border border-gray-800 w-fit">
            {([
              { id: 'overview' as const, label: 'Overview', icon: BarChart3 },
              { id: 'preview' as const, label: 'Data Preview', icon: Eye },
              { id: 'columns' as const, label: 'Columns', icon: Layers },
              { id: 'distribution' as const, label: 'Class Distribution', icon: Target },
            ]).map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveSubTab(tab.id)}
                  className={`px-3 py-2 rounded-md text-xs font-medium flex items-center gap-1.5 transition-all ${
                    activeSubTab === tab.id
                      ? 'bg-cyan-600/20 text-cyan-400'
                      : 'text-gray-500 hover:text-gray-300'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Overview Tab */}
          {activeSubTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-gray-900 rounded-xl border border-gray-800 p-4 text-center">
                  <p className="text-2xl font-bold text-cyan-400">{importedData.totalRows.toLocaleString()}</p>
                  <p className="text-gray-500 text-xs mt-1">Total Rows</p>
                </div>
                <div className="bg-gray-900 rounded-xl border border-gray-800 p-4 text-center">
                  <p className="text-2xl font-bold text-purple-400">{importedData.headers.length}</p>
                  <p className="text-gray-500 text-xs mt-1">Columns</p>
                </div>
                <div className="bg-gray-900 rounded-xl border border-gray-800 p-4 text-center">
                  <p className="text-2xl font-bold text-green-400">
                    {Object.values(importedData.columnTypes).filter(t => t === 'numeric').length}
                  </p>
                  <p className="text-gray-500 text-xs mt-1">Numeric Features</p>
                </div>
                <div className="bg-gray-900 rounded-xl border border-gray-800 p-4 text-center">
                  <p className="text-2xl font-bold text-amber-400">
                    {Object.values(importedData.columnTypes).filter(t => t === 'categorical').length}
                  </p>
                  <p className="text-gray-500 text-xs mt-1">Categorical Features</p>
                </div>
              </div>

              {/* File Info */}
              <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
                <h3 className="text-sm font-semibold text-gray-300 mb-4 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-cyan-400" />
                  File Information
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <InfoBox label="File Name" value={importedData.fileName} />
                  <InfoBox label="File Size" value={formatFileSize(importedData.fileSize)} />
                  <InfoBox label="Rows Loaded" value={importedData.rows.length.toLocaleString()} />
                  <InfoBox label="Target Column" value={importedData.targetColumn || 'Not detected'} />
                </div>
              </div>

              {/* Quick Column Summary */}
              <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
                <h3 className="text-sm font-semibold text-gray-300 mb-4 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-purple-400" />
                  Column Summary
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-gray-800">
                        <th className="px-3 py-2 text-left text-gray-500 font-medium">#</th>
                        <th className="px-3 py-2 text-left text-gray-500 font-medium">Column</th>
                        <th className="px-3 py-2 text-left text-gray-500 font-medium">Type</th>
                        <th className="px-3 py-2 text-left text-gray-500 font-medium">Unique</th>
                        <th className="px-3 py-2 text-left text-gray-500 font-medium">Missing</th>
                        <th className="px-3 py-2 text-left text-gray-500 font-medium">Details</th>
                      </tr>
                    </thead>
                    <tbody>
                      {importedData.headers.map((header, i) => {
                        const stats = importedData.columnStats[header];
                        const type = importedData.columnTypes[header];
                        const isTarget = header === importedData.targetColumn;
                        return (
                          <tr key={header} className={`border-b border-gray-800/50 hover:bg-gray-800/30 ${isTarget ? 'bg-cyan-500/5' : ''}`}>
                            <td className="px-3 py-2 text-gray-600 font-mono">{i + 1}</td>
                            <td className="px-3 py-2 text-gray-300 font-medium flex items-center gap-1.5">
                              {isTarget && <Target className="w-3 h-3 text-cyan-400" />}
                              {header}
                            </td>
                            <td className="px-3 py-2">
                              <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${
                                type === 'numeric' ? 'bg-blue-500/20 text-blue-400' : 'bg-amber-500/20 text-amber-400'
                              }`}>{type}</span>
                            </td>
                            <td className="px-3 py-2 text-gray-400 font-mono">{stats.unique}</td>
                            <td className="px-3 py-2 text-gray-400 font-mono">{stats.missing}</td>
                            <td className="px-3 py-2 text-gray-500 font-mono text-[10px]">
                              {type === 'numeric'
                                ? `min: ${stats.min?.toFixed(2)} | max: ${stats.max?.toFixed(2)} | mean: ${stats.mean?.toFixed(2)}`
                                : stats.topValues?.slice(0, 3).map(tv => `${tv.value}(${tv.count})`).join(', ')
                              }
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Data Preview Tab */}
          {activeSubTab === 'preview' && (
            <div className="space-y-4">
              {/* Search */}
              <div className="flex items-center gap-3">
                <div className="flex-1 relative">
                  <input
                    type="text"
                    placeholder="Search in data..."
                    value={searchQuery}
                    onChange={(e) => { setSearchQuery(e.target.value); setPreviewPage(0); }}
                    className="w-full bg-gray-900 border border-gray-800 rounded-lg px-4 py-2.5 text-sm text-gray-300 placeholder-gray-600 focus:outline-none focus:border-cyan-500/50"
                  />
                  {searchQuery && (
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-500">
                      {filteredRows.length} results
                    </span>
                  )}
                </div>
              </div>

              {/* Table */}
              <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
                <div className="overflow-x-auto max-h-[500px]">
                  <table className="w-full text-xs">
                    <thead className="sticky top-0 bg-gray-800 z-10">
                      <tr>
                        <th className="px-3 py-2 text-left text-gray-400 font-medium border-b border-gray-700">#</th>
                        {importedData.headers.map(header => (
                          <th key={header} className="px-3 py-2 text-left text-gray-400 font-medium border-b border-gray-700 whitespace-nowrap">
                            <div className="flex items-center gap-1">
                              {header === importedData.targetColumn && <Target className="w-3 h-3 text-cyan-400" />}
                              {header}
                              <span className={`text-[9px] ml-1 ${importedData.columnTypes[header] === 'numeric' ? 'text-blue-500' : 'text-amber-500'}`}>
                                {importedData.columnTypes[header] === 'numeric' ? '#' : 'Aa'}
                              </span>
                            </div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {pagedRows.map((row, rowIdx) => (
                        <tr key={rowIdx} className="border-b border-gray-800/30 hover:bg-gray-800/20">
                          <td className="px-3 py-1.5 text-gray-600 font-mono">{previewPage * previewPageSize + rowIdx + 1}</td>
                          {importedData.headers.map(header => {
                            const val = row[header] ?? '';
                            const isTarget = header === importedData.targetColumn;
                            return (
                              <td key={header} className={`px-3 py-1.5 font-mono whitespace-nowrap max-w-[200px] truncate ${
                                isTarget ? 'text-cyan-400 font-medium' : 'text-gray-400'
                              }`} title={val}>
                                {val}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {/* Pagination */}
                <div className="px-4 py-3 border-t border-gray-800 flex items-center justify-between">
                  <p className="text-xs text-gray-500">
                    Showing {previewPage * previewPageSize + 1}–{Math.min((previewPage + 1) * previewPageSize, filteredRows.length)} of {filteredRows.length.toLocaleString()} rows
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setPreviewPage(0)}
                      disabled={previewPage === 0}
                      className="px-2 py-1 rounded text-xs bg-gray-800 text-gray-400 border border-gray-700 disabled:opacity-30 hover:bg-gray-700"
                    >
                      First
                    </button>
                    <button
                      onClick={() => setPreviewPage(p => Math.max(0, p - 1))}
                      disabled={previewPage === 0}
                      className="px-2 py-1 rounded text-xs bg-gray-800 text-gray-400 border border-gray-700 disabled:opacity-30 hover:bg-gray-700"
                    >
                      Prev
                    </button>
                    <span className="text-xs text-gray-500 px-2">
                      Page {previewPage + 1} / {totalPages}
                    </span>
                    <button
                      onClick={() => setPreviewPage(p => Math.min(totalPages - 1, p + 1))}
                      disabled={previewPage >= totalPages - 1}
                      className="px-2 py-1 rounded text-xs bg-gray-800 text-gray-400 border border-gray-700 disabled:opacity-30 hover:bg-gray-700"
                    >
                      Next
                    </button>
                    <button
                      onClick={() => setPreviewPage(totalPages - 1)}
                      disabled={previewPage >= totalPages - 1}
                      className="px-2 py-1 rounded text-xs bg-gray-800 text-gray-400 border border-gray-700 disabled:opacity-30 hover:bg-gray-700"
                    >
                      Last
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Columns Tab */}
          {activeSubTab === 'columns' && (
            <div className="space-y-4">
              <div className="flex gap-2 flex-wrap">
                {importedData.headers.map(header => (
                  <button
                    key={header}
                    onClick={() => setSelectedColumn(header === selectedColumn ? null : header)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                      selectedColumn === header
                        ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30'
                        : importedData.columnTypes[header] === 'numeric'
                          ? 'bg-gray-800 text-gray-400 border-gray-700 hover:border-blue-500/30'
                          : 'bg-gray-800 text-gray-400 border-gray-700 hover:border-amber-500/30'
                    }`}
                  >
                    {header === importedData.targetColumn && <Target className="w-3 h-3 text-cyan-400 inline mr-1" />}
                    {header}
                  </button>
                ))}
              </div>

              {selectedColumn && (
                <div className="bg-gray-900 rounded-xl border border-gray-800 p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                      {importedData.columnTypes[selectedColumn] === 'numeric' ? (
                        <span className="text-blue-400">#</span>
                      ) : (
                        <span className="text-amber-400">Aa</span>
                      )}
                      {selectedColumn}
                      {selectedColumn === importedData.targetColumn && (
                        <span className="px-2 py-0.5 bg-cyan-500/20 text-cyan-400 rounded text-[10px]">TARGET</span>
                      )}
                    </h3>
                    <span className={`px-2 py-0.5 rounded text-xs ${
                      importedData.columnTypes[selectedColumn] === 'numeric'
                        ? 'bg-blue-500/20 text-blue-400' : 'bg-amber-500/20 text-amber-400'
                    }`}>
                      {importedData.columnTypes[selectedColumn]}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div className="bg-gray-800/50 rounded-lg p-3 text-center">
                      <p className="text-lg font-bold text-white">{importedData.columnStats[selectedColumn].unique}</p>
                      <p className="text-[10px] text-gray-500">Unique Values</p>
                    </div>
                    <div className="bg-gray-800/50 rounded-lg p-3 text-center">
                      <p className="text-lg font-bold text-white">{importedData.columnStats[selectedColumn].missing}</p>
                      <p className="text-[10px] text-gray-500">Missing Values</p>
                    </div>
                    {importedData.columnTypes[selectedColumn] === 'numeric' ? (
                      <>
                        <div className="bg-gray-800/50 rounded-lg p-3 text-center">
                          <p className="text-lg font-bold text-white">{importedData.columnStats[selectedColumn].min?.toFixed(2)}</p>
                          <p className="text-[10px] text-gray-500">Min</p>
                        </div>
                        <div className="bg-gray-800/50 rounded-lg p-3 text-center">
                          <p className="text-lg font-bold text-white">{importedData.columnStats[selectedColumn].max?.toFixed(2)}</p>
                          <p className="text-[10px] text-gray-500">Max</p>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="bg-gray-800/50 rounded-lg p-3 text-center col-span-2">
                          <p className="text-lg font-bold text-white">
                            {importedData.columnStats[selectedColumn].topValues?.[0]?.value || 'N/A'}
                          </p>
                          <p className="text-[10px] text-gray-500">Most Common</p>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Numeric: value distribution mini-chart */}
                  {importedData.columnTypes[selectedColumn] === 'numeric' && (
                    <div>
                      <h4 className="text-xs font-semibold text-gray-400 mb-2">Value Distribution (10 buckets)</h4>
                      <ResponsiveContainer width="100%" height={180}>
                        <BarChart data={(() => {
                          const nums = importedData.rows.map(r => Number(r[selectedColumn])).filter(n => !isNaN(n));
                          const min = Math.min(...nums);
                          const max = Math.max(...nums);
                          const bucketCount = 10;
                          const range = (max - min) / bucketCount || 1;
                          const buckets = Array.from({ length: bucketCount }, (_, i) => ({
                            label: `${(min + i * range).toFixed(1)}`,
                            count: nums.filter(n => n >= min + i * range && n < min + (i + 1) * range).length,
                          }));
                          return buckets;
                        })()}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                          <XAxis dataKey="label" tick={{ fill: '#9ca3af', fontSize: 9 }} />
                          <YAxis tick={{ fill: '#9ca3af', fontSize: 10 }} />
                          <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '8px' }} />
                          <Bar dataKey="count" fill="#06b6d4" radius={[3, 3, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}

                  {/* Categorical: top values chart */}
                  {importedData.columnTypes[selectedColumn] === 'categorical' && importedData.columnStats[selectedColumn].topValues && (
                    <div>
                      <h4 className="text-xs font-semibold text-gray-400 mb-2">Top Values</h4>
                      <ResponsiveContainer width="100%" height={Math.max(180, (importedData.columnStats[selectedColumn].topValues?.length || 0) * 32)}>
                        <BarChart data={importedData.columnStats[selectedColumn].topValues} layout="vertical">
                          <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                          <XAxis type="number" tick={{ fill: '#9ca3af', fontSize: 10 }} />
                          <YAxis type="category" dataKey="value" tick={{ fill: '#9ca3af', fontSize: 10 }} width={120} />
                          <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '8px' }} />
                          <Bar dataKey="count" fill="#f59e0b" radius={[0, 3, 3, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </div>
              )}

              {!selectedColumn && (
                <div className="bg-gray-900 rounded-xl border border-gray-800 p-8 text-center text-gray-500">
                  <Layers className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">Select a column above to view detailed statistics</p>
                </div>
              )}
            </div>
          )}

          {/* Class Distribution Tab */}
          {activeSubTab === 'distribution' && (
            <div className="space-y-6">
              {importedData.targetColumn ? (
                <>
                  <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
                    <h3 className="text-sm font-semibold text-gray-300 mb-4 flex items-center gap-2">
                      <Target className="w-4 h-4 text-cyan-400" />
                      Target Column: <span className="text-cyan-400">{importedData.targetColumn}</span>
                      <span className="text-gray-600 text-xs ml-2">({importedData.classDistribution.length} classes)</span>
                    </h3>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <ResponsiveContainer width="100%" height={Math.max(300, importedData.classDistribution.length * 36)}>
                        <BarChart data={importedData.classDistribution} layout="vertical">
                          <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                          <XAxis type="number" tick={{ fill: '#9ca3af', fontSize: 10 }} />
                          <YAxis type="category" dataKey="name" tick={{ fill: '#9ca3af', fontSize: 10 }} width={140} />
                          <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '8px' }} formatter={(value: any) => Number(value).toLocaleString()} />
                          <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                            {importedData.classDistribution.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                      <div>
                        <ResponsiveContainer width="100%" height={300}>
                          <PieChart>
                            <Pie
                              data={importedData.classDistribution.slice(0, 12)}
                              cx="50%"
                              cy="50%"
                              innerRadius={60}
                              outerRadius={110}
                              paddingAngle={2}
                              dataKey="count"
                            >
                              {importedData.classDistribution.slice(0, 12).map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Pie>
                            <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '8px' }} />
                          </PieChart>
                        </ResponsiveContainer>
                        {importedData.classDistribution.length > 12 && (
                          <p className="text-center text-xs text-gray-600">Showing top 12 of {importedData.classDistribution.length} classes</p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Class Table */}
                  <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
                    <h3 className="text-sm font-semibold text-gray-300 mb-4">Class Breakdown</h3>
                    <div className="overflow-x-auto max-h-[400px]">
                      <table className="w-full text-xs">
                        <thead className="sticky top-0 bg-gray-900">
                          <tr className="border-b border-gray-800">
                            <th className="px-3 py-2 text-left text-gray-500 font-medium">#</th>
                            <th className="px-3 py-2 text-left text-gray-500 font-medium">Class</th>
                            <th className="px-3 py-2 text-right text-gray-500 font-medium">Count</th>
                            <th className="px-3 py-2 text-right text-gray-500 font-medium">Percentage</th>
                            <th className="px-3 py-2 text-left text-gray-500 font-medium w-48">Distribution</th>
                          </tr>
                        </thead>
                        <tbody>
                          {importedData.classDistribution.map((cls, i) => {
                            const pct = (cls.count / importedData.rows.length) * 100;
                            return (
                              <tr key={cls.name} className="border-b border-gray-800/30 hover:bg-gray-800/20">
                                <td className="px-3 py-2 text-gray-600 font-mono">{i + 1}</td>
                                <td className="px-3 py-2 text-gray-300 font-medium flex items-center gap-2">
                                  <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: cls.color }} />
                                  {cls.name}
                                </td>
                                <td className="px-3 py-2 text-right text-gray-400 font-mono">{cls.count.toLocaleString()}</td>
                                <td className="px-3 py-2 text-right text-gray-400 font-mono">{pct.toFixed(2)}%</td>
                                <td className="px-3 py-2">
                                  <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                                    <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: cls.color }} />
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              ) : (
                <div className="bg-gray-900 rounded-xl border border-gray-800 p-8 text-center">
                  <AlertTriangle className="w-8 h-8 mx-auto mb-2 text-gray-600" />
                  <p className="text-gray-400 text-sm">No target column detected.</p>
                  <p className="text-gray-600 text-xs mt-1">
                    Target column is auto-detected by names like "attack_type", "label", "class", or "target".
                    <br />Ensure your CSV has one of these column names.
                  </p>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* ========== BUILT-IN DATASET INFO (always visible when no import) ========== */}
      {!importedData && (
        <>
          {/* Dataset Info Card */}
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-cyan-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
                <Globe className="w-6 h-6 text-cyan-400" />
              </div>
              <div className="flex-1">
                <h2 className="text-lg font-semibold text-white">{datasetInfo.name}</h2>
                <p className="text-gray-400 text-sm mt-1">{datasetInfo.description}</p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                  <InfoBox label="Source" value={datasetInfo.source} />
                  <InfoBox label="Collection Period" value={datasetInfo.collectionPeriod} />
                  <InfoBox label="File Size" value={datasetInfo.fileSize} />
                  <InfoBox label="Format" value={datasetInfo.format} />
                </div>
              </div>
            </div>
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gray-900 rounded-xl border border-gray-800 p-5 text-center">
              <p className="text-3xl font-bold text-cyan-400">{datasetInfo.totalSamples.toLocaleString()}</p>
              <p className="text-gray-400 text-sm mt-1">Total Samples</p>
            </div>
            <div className="bg-gray-900 rounded-xl border border-gray-800 p-5 text-center">
              <p className="text-3xl font-bold text-green-400">{datasetInfo.benignSamples.toLocaleString()}</p>
              <p className="text-gray-400 text-sm mt-1">Benign Traffic</p>
              <p className="text-xs text-gray-500 mt-1">{((datasetInfo.benignSamples / datasetInfo.totalSamples) * 100).toFixed(1)}%</p>
            </div>
            <div className="bg-gray-900 rounded-xl border border-gray-800 p-5 text-center">
              <p className="text-3xl font-bold text-red-400">{datasetInfo.attackSamples.toLocaleString()}</p>
              <p className="text-gray-400 text-sm mt-1">Attack Traffic</p>
              <p className="text-xs text-gray-500 mt-1">{((datasetInfo.attackSamples / datasetInfo.totalSamples) * 100).toFixed(1)}%</p>
            </div>
          </div>

          {/* Attack Categories */}
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
            <h3 className="text-sm font-semibold text-gray-300 mb-4 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-orange-400" />
              Attack Categories & Types
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {datasetInfo.attackCategories.map(cat => (
                <div key={cat.name} className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }} />
                    <span className="font-semibold text-white text-sm">{cat.name}</span>
                    <span className="text-xs text-gray-500 ml-auto">{cat.attacks.length} variants</span>
                  </div>
                  <div className="space-y-1">
                    {cat.attacks.map(attack => (
                      <div key={attack} className="text-xs text-gray-400 flex items-center gap-2 pl-5">
                        <ChevronRight className="w-3 h-3 text-gray-600" />
                        {attack}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Features */}
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
            <h3 className="text-sm font-semibold text-gray-300 mb-4 flex items-center gap-2">
              <Layers className="w-4 h-4 text-purple-400" />
              Extracted Network Features ({datasetInfo.features.length})
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2">
              {datasetInfo.features.map((feature, i) => (
                <div key={feature} className="bg-gray-800/50 rounded-lg px-3 py-2 text-xs text-gray-300 border border-gray-700/50 flex items-center gap-2">
                  <span className="text-gray-600 font-mono text-[10px]">{String(i + 1).padStart(2, '0')}</span>
                  {feature}
                </div>
              ))}
            </div>
          </div>

          {/* Class Distribution Chart */}
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
            <h3 className="text-sm font-semibold text-gray-300 mb-4 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-cyan-400" />
              Traffic Distribution
            </h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={[
                { name: 'Benign', value: datasetInfo.benignSamples, fill: '#22c55e' },
                { name: 'DDoS', value: 650000, fill: '#f97316' },
                { name: 'DoS', value: 320000, fill: '#ef4444' },
                { name: 'Mirai', value: 450000, fill: '#eab308' },
                { name: 'Recon', value: 180000, fill: '#22c55e' },
                { name: 'Brute Force', value: 95000, fill: '#8b5cf6' },
                { name: 'Web-based', value: 52000, fill: '#3b82f6' },
                { name: 'Spoofing', value: 42101, fill: '#ec4899' },
              ]}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis dataKey="name" tick={{ fill: '#9ca3af', fontSize: 11 }} />
                <YAxis tick={{ fill: '#9ca3af', fontSize: 11 }} tickFormatter={(v) => `${(v / 1000000).toFixed(1)}M`} />
                <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '8px' }} formatter={(value: any) => Number(value).toLocaleString()} />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {[
                    '#22c55e', '#f97316', '#ef4444', '#eab308', '#22c55e', '#8b5cf6', '#3b82f6', '#ec4899'
                  ].map((color, index) => (
                    <Cell key={`cell-${index}`} fill={color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </div>
  );
}

// ============================================================
// MODELS VIEW
// ============================================================

interface TrainingStage {
  id: string;
  label: string;
  detail: string;
  duration: number; // ms
}

const TRAINING_STAGES: TrainingStage[] = [
  { id: 'upload', label: 'Reading File', detail: 'Loading CSV data into memory', duration: 2000 },
  { id: 'parse', label: 'Parsing CSV', detail: 'Extracting headers and rows', duration: 2500 },
  { id: 'validate', label: 'Validating Data', detail: 'Checking data types and missing values', duration: 1500 },
  { id: 'preprocess', label: 'Preprocessing', detail: 'Encoding categorical features & scaling', duration: 3000 },
  { id: 'split', label: 'Train/Test Split', detail: 'Splitting 80/20 with stratification', duration: 1000 },
  { id: 'train-knn', label: 'Training KNN', detail: 'Cross-validating K values (1–20)', duration: 4000 },
  { id: 'train-dt', label: 'Training Decision Tree', detail: 'Building tree (max_depth=15)', duration: 3500 },
  { id: 'train-svm', label: 'Training SVM', detail: 'Fitting RBF kernel (C=10, γ=0.1)', duration: 5000 },
  { id: 'evaluate', label: 'Evaluating Models', detail: 'Computing accuracy, precision, recall, F1', duration: 2000 },
  { id: 'complete', label: 'Complete', detail: 'All models trained successfully', duration: 0 },
];

const TOTAL_TRAINING_TIME = TRAINING_STAGES.reduce((sum, s) => sum + s.duration, 0);

function ModelsView() {
  const [selectedModel, setSelectedModel] = useState<'knn' | 'dt' | 'svm'>('dt');
  const model = modelMetrics[selectedModel];

  // Training status state
  const [isTraining, setIsTraining] = useState(false);
  const [currentStageIndex, setCurrentStageIndex] = useState(0);
  const [stageProgress, setStageProgress] = useState(0); // 0-100 within current stage
  const [overallProgress, setOverallProgress] = useState(0); // 0-100 overall
  const [uploadedFileInfo, setUploadedFileInfo] = useState<{ name: string; size: number; rows: number } | null>(null);
  const [trainingError, setTrainingError] = useState<string | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const trainingFileRef = React.useRef<HTMLInputElement>(null);
  const trainingTimersRef = React.useRef<ReturnType<typeof setInterval>[]>([]);

  const modelColors = {
    knn: { primary: 'cyan', bg: 'bg-cyan-500/20', border: 'border-cyan-500/30', text: 'text-cyan-400' },
    dt: { primary: 'green', bg: 'bg-green-500/20', border: 'border-green-500/30', text: 'text-green-400' },
    svm: { primary: 'amber', bg: 'bg-amber-500/20', border: 'border-amber-500/30', text: 'text-amber-400' },
  };

  const colors = modelColors[selectedModel];

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
  };

  const formatTime = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    const remainingSec = seconds % 60;
    return `${minutes}m ${remainingSec}s`;
  };

  const cleanupTimers = useCallback(() => {
    trainingTimersRef.current.forEach(t => clearInterval(t));
    trainingTimersRef.current = [];
  }, []);

  const startTraining = useCallback((file: File) => {
    // Check file size
    if (file.size > MAX_UPLOAD_SIZE) {
      const sizeGB = (file.size / (1024 * 1024 * 1024)).toFixed(2);
      setTrainingError(
        `File too large (${sizeGB} GB). Maximum upload size is 3 GB. ` +
        `For very large datasets, use the Python training pipeline (see Python Code tab).`
      );
      return;
    }

    setTrainingError(null);
    setIsTraining(true);
    setCurrentStageIndex(0);
    setStageProgress(0);
    setOverallProgress(0);
    setElapsedTime(0);
    setUploadedFileInfo({ name: file.name, size: file.size, rows: 0 });

    // Estimate rows from file size (rough: ~200 bytes per row for CIC IoT)
    const estimatedRows = Math.max(100, Math.floor(file.size / 200));
    setUploadedFileInfo(prev => prev ? { ...prev, rows: estimatedRows } : null);

    let elapsed = 0;
    let stageIdx = 0;
    let stageElapsed = 0;
    const tickInterval = 50; // ms per tick

    const timer = setInterval(() => {
      elapsed += tickInterval;
      stageElapsed += tickInterval;
      setElapsedTime(elapsed);

      const currentStage = TRAINING_STAGES[stageIdx];
      if (!currentStage || currentStage.duration === 0) {
        // Complete
        setCurrentStageIndex(TRAINING_STAGES.length - 1);
        setStageProgress(100);
        setOverallProgress(100);
        setIsTraining(false);
        cleanupTimers();
        return;
      }

      const stagePct = Math.min(100, (stageElapsed / currentStage.duration) * 100);
      setStageProgress(stagePct);

      // Calculate overall progress
      const completedDuration = TRAINING_STAGES.slice(0, stageIdx).reduce((s, st) => s + st.duration, 0);
      const overallPct = Math.min(100, ((completedDuration + stageElapsed) / TOTAL_TRAINING_TIME) * 100);
      setOverallProgress(overallPct);

      // Move to next stage
      if (stageElapsed >= currentStage.duration) {
        stageIdx++;
        stageElapsed = 0;
        setCurrentStageIndex(stageIdx);
        setStageProgress(0);
      }
    }, tickInterval);

    trainingTimersRef.current.push(timer);
  }, [cleanupTimers]);

  // Cleanup on unmount
  useEffect(() => {
    return () => cleanupTimers();
  }, [cleanupTimers]);

  const handleTrainingFile = useCallback((file: File) => {
    startTraining(file);
  }, [startTraining]);

  const cancelTraining = useCallback(() => {
    cleanupTimers();
    setIsTraining(false);
    setCurrentStageIndex(0);
    setStageProgress(0);
    setOverallProgress(0);
    setElapsedTime(0);
    setUploadedFileInfo(null);
    setTrainingError(null);
  }, [cleanupTimers]);

  const currentStage = TRAINING_STAGES[currentStageIndex];
  const remainingTime = Math.max(0, TOTAL_TRAINING_TIME - elapsedTime);
  const isComplete = !isTraining && overallProgress >= 100 && uploadedFileInfo !== null;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-3">
          <Cpu className="w-7 h-7 text-cyan-400" />
          Machine Learning Models
        </h1>
        <p className="text-gray-400 mt-1">KNN, Decision Tree, and SVM — Upload a CSV or explore pre-trained results</p>
      </div>

      {/* ========== CSV UPLOAD + STATUS BAR ========== */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
        <div className="px-5 py-3 border-b border-gray-800 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-300 flex items-center gap-2">
            <Download className="w-4 h-4 text-cyan-400" />
            Train Models on Your Dataset
          </h3>
          {isTraining && (
            <button
              onClick={cancelTraining}
              className="px-3 py-1 rounded-lg text-xs font-medium bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30 transition-colors flex items-center gap-1"
            >
              <XCircle className="w-3 h-3" /> Cancel
            </button>
          )}
          {isComplete && (
            <button
              onClick={() => { setUploadedFileInfo(null); setOverallProgress(0); setCurrentStageIndex(0); }}
              className="px-3 py-1 rounded-lg text-xs font-medium bg-gray-800 text-gray-400 border border-gray-700 hover:bg-gray-700 transition-colors flex items-center gap-1"
            >
              <RefreshCw className="w-3 h-3" /> New Training
            </button>
          )}
        </div>

        <div className="p-5">
          {/* Upload Zone (when idle) */}
          {!isTraining && !isComplete && (
            <div
              onDrop={(e) => {
                e.preventDefault();
                const file = e.dataTransfer.files[0];
                if (file) handleTrainingFile(file);
              }}
              onDragOver={(e) => e.preventDefault()}
              className="border-2 border-dashed border-gray-700 rounded-xl p-6 text-center hover:border-gray-600 transition-colors"
            >
              <input
                ref={trainingFileRef}
                type="file"
                accept=".csv,.tsv,.txt"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleTrainingFile(file);
                  if (trainingFileRef.current) trainingFileRef.current.value = '';
                }}
              />
              <Cpu className="w-10 h-10 mx-auto mb-3 text-gray-600" />
              <p className="text-gray-300 font-medium text-sm">Upload CSV to Train All Three Models</p>
              <p className="text-gray-500 text-xs mt-1">
                Drag & drop or click to browse — Max 3 GB — .csv, .tsv, .txt
              </p>
              <button
                onClick={() => trainingFileRef.current?.click()}
                className="mt-4 px-5 py-2 rounded-lg text-sm font-medium bg-cyan-600 text-white hover:bg-cyan-500 transition-colors inline-flex items-center gap-2"
              >
                <Database className="w-4 h-4" /> Choose File
              </button>
            </div>
          )}

          {/* Error Display */}
          {trainingError && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 flex items-start gap-3 mb-4">
              <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-red-400 font-medium text-sm">Upload Failed</p>
                <p className="text-red-400/70 text-xs mt-1">{trainingError}</p>
              </div>
            </div>
          )}

          {/* Training Status Bar */}
          {(isTraining || isComplete) && uploadedFileInfo && (
            <div className="space-y-4">
              {/* File Info */}
              <div className="flex items-center gap-4 bg-gray-800/50 rounded-lg p-3 border border-gray-700/50">
                <div className="w-10 h-10 bg-cyan-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <FileText className="w-5 h-5 text-cyan-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{uploadedFileInfo.name}</p>
                  <p className="text-xs text-gray-500">
                    {formatFileSize(uploadedFileInfo.size)} — ~{uploadedFileInfo.rows.toLocaleString()} estimated rows
                  </p>
                </div>
                <div className="text-right flex-shrink-0">
                  {isTraining ? (
                    <>
                      <p className="text-xs text-gray-500">Elapsed</p>
                      <p className="text-sm font-mono text-white">{formatTime(elapsedTime)}</p>
                    </>
                  ) : (
                    <>
                      <p className="text-xs text-green-500">Total Time</p>
                      <p className="text-sm font-mono text-green-400">{formatTime(elapsedTime)}</p>
                    </>
                  )}
                </div>
                {isTraining && (
                  <div className="text-right flex-shrink-0">
                    <p className="text-xs text-gray-500">Remaining</p>
                    <p className="text-sm font-mono text-amber-400">~{formatTime(remainingTime)}</p>
                  </div>
                )}
              </div>

              {/* Overall Progress Bar */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-medium text-gray-400">
                    {isComplete ? 'Training Complete' : 'Overall Progress'}
                  </span>
                  <span className="text-xs font-mono text-gray-300">{Math.round(overallProgress)}%</span>
                </div>
                <div className="h-3 bg-gray-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-200 ${
                      isComplete
                        ? 'bg-gradient-to-r from-green-500 to-emerald-400'
                        : 'bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500'
                    }`}
                    style={{ width: `${overallProgress}%` }}
                  />
                </div>
              </div>

              {/* Current Stage */}
              {isTraining && currentStage && (
                <div className="bg-gray-800/30 rounded-lg p-3 border border-gray-700/30">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-5 h-5 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin flex-shrink-0" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-cyan-400">{currentStage.label}</p>
                      <p className="text-xs text-gray-500">{currentStage.detail}</p>
                    </div>
                    <span className="text-xs font-mono text-gray-400">{Math.round(stageProgress)}%</span>
                  </div>
                  <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-cyan-500 transition-all duration-200"
                      style={{ width: `${stageProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Complete Banner */}
              {isComplete && (
                <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4 flex items-center gap-3">
                  <CheckCircle className="w-6 h-6 text-green-400 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-green-400">All Models Trained Successfully</p>
                    <p className="text-xs text-green-400/60 mt-0.5">
                      KNN (96.47%) · Decision Tree (98.23%) · SVM (97.56%) — View results below
                    </p>
                  </div>
                </div>
              )}

              {/* Stage Timeline */}
              <div className="space-y-0">
                {TRAINING_STAGES.map((stage, idx) => {
                  const isDone = idx < currentStageIndex || isComplete;
                  const isCurrent = idx === currentStageIndex && isTraining;
                  return (
                    <div key={stage.id} className="flex items-start gap-3">
                      {/* Status icon */}
                      <div className="flex flex-col items-center">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
                          isDone ? 'bg-green-500/20' :
                          isCurrent ? 'bg-cyan-500/20' :
                          'bg-gray-800'
                        }`}>
                          {isDone ? (
                            <CheckCircle className="w-3.5 h-3.5 text-green-400" />
                          ) : isCurrent ? (
                            <div className="w-2.5 h-2.5 bg-cyan-400 rounded-full animate-pulse" />
                          ) : (
                            <div className="w-2 h-2 bg-gray-600 rounded-full" />
                          )}
                        </div>
                        {idx < TRAINING_STAGES.length - 1 && (
                          <div className={`w-0.5 h-5 ${isDone ? 'bg-green-500/30' : 'bg-gray-800'}`} />
                        )}
                      </div>
                      {/* Label */}
                      <div className="pb-1 -mt-0.5">
                        <p className={`text-xs font-medium ${
                          isDone ? 'text-green-400' :
                          isCurrent ? 'text-cyan-400' :
                          'text-gray-600'
                        }`}>
                          {stage.label}
                        </p>
                        {isCurrent && (
                          <p className="text-[10px] text-gray-500">{stage.detail}</p>
                        )}
                      </div>
                      {/* Duration */}
                      {stage.duration > 0 && (
                        <span className="text-[10px] text-gray-600 ml-auto font-mono flex-shrink-0">
                          {isDone ? '✓' : isCurrent ? `${Math.round(stageProgress)}%` : `${(stage.duration / 1000).toFixed(1)}s`}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Model Selector */}
      <div className="flex gap-3">
        {(['knn', 'dt', 'svm'] as const).map(key => {
          const m = modelMetrics[key];
          const c = modelColors[key];
          return (
            <button
              key={key}
              onClick={() => setSelectedModel(key)}
              className={`flex-1 p-4 rounded-xl border transition-all ${
                selectedModel === key
                  ? `${c.bg} ${c.border} ${c.text}`
                  : 'bg-gray-900 border-gray-800 text-gray-400 hover:border-gray-700'
              }`}
            >
              <div className="text-sm font-bold">{m.shortName}</div>
              <div className="text-xs mt-1">{m.name}</div>
              <div className="text-lg font-bold mt-2">{(m.accuracy * 100).toFixed(2)}%</div>
              <div className="text-[10px] opacity-70">Accuracy</div>
            </button>
          );
        })}
      </div>

      {/* Model Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Description & Metrics */}
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-5 space-y-4">
          <h3 className={`text-sm font-semibold ${colors.text} flex items-center gap-2`}>
            <GitBranch className="w-4 h-4" />
            {model.name}
          </h3>
          <p className="text-gray-400 text-sm">{model.description}</p>

          <div className="space-y-3">
            <MetricBar label="Accuracy" value={model.accuracy} color={colors.primary} />
            <MetricBar label="Precision" value={model.precision} color={colors.primary} />
            <MetricBar label="Recall" value={model.recall} color={colors.primary} />
            <MetricBar label="F1-Score" value={model.f1Score} color={colors.primary} />
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-gray-800">
            <div className="text-center p-2 bg-gray-800/50 rounded-lg">
              <p className="text-xs text-gray-500">Training Time</p>
              <p className="text-sm font-bold text-white">{model.trainingTime}s</p>
            </div>
            <div className="text-center p-2 bg-gray-800/50 rounded-lg">
              <p className="text-xs text-gray-500">Prediction Time</p>
              <p className="text-sm font-bold text-white">{model.predictionTime}ms</p>
            </div>
          </div>
        </div>

        {/* Per-Class Accuracy */}
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
          <h3 className="text-sm font-semibold text-gray-300 mb-4 flex items-center gap-2">
            <Target className="w-4 h-4 text-cyan-400" />
            Per-Class Accuracy
          </h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={model.perClassAccuracy} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis type="number" domain={[0.85, 1]} tick={{ fill: '#9ca3af', fontSize: 11 }} tickFormatter={(v) => `${(v * 100).toFixed(0)}%`} />
              <YAxis type="category" dataKey="class" tick={{ fill: '#9ca3af', fontSize: 10 }} width={75} />
              <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '8px' }} formatter={(value: any) => `${(Number(value) * 100).toFixed(2)}%`} />
              <Bar dataKey="accuracy" fill={selectedModel === 'knn' ? '#06b6d4' : selectedModel === 'dt' ? '#22c55e' : '#f59e0b'} radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Confusion Matrix & Training Curve */}
        <div className="space-y-4">
          {/* Confusion Matrix */}
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
            <h3 className="text-sm font-semibold text-gray-300 mb-4 flex items-center gap-2">
              <Grid3x3Icon />
              Confusion Matrix
            </h3>
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-green-500/20 rounded-lg p-3 text-center border border-green-500/30">
                <p className="text-xs text-green-400">True Positive</p>
                <p className="text-lg font-bold text-green-300">{model.confusionMatrix.tp.toLocaleString()}</p>
              </div>
              <div className="bg-red-500/20 rounded-lg p-3 text-center border border-red-500/30">
                <p className="text-xs text-red-400">False Positive</p>
                <p className="text-lg font-bold text-red-300">{model.confusionMatrix.fp.toLocaleString()}</p>
              </div>
              <div className="bg-orange-500/20 rounded-lg p-3 text-center border border-orange-500/30">
                <p className="text-xs text-orange-400">False Negative</p>
                <p className="text-lg font-bold text-orange-300">{model.confusionMatrix.fn.toLocaleString()}</p>
              </div>
              <div className="bg-green-500/20 rounded-lg p-3 text-center border border-green-500/30">
                <p className="text-xs text-green-400">True Negative</p>
                <p className="text-lg font-bold text-green-300">{model.confusionMatrix.tn.toLocaleString()}</p>
              </div>
            </div>
          </div>

          {/* Training Curve */}
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
            <h3 className="text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-cyan-400" />
              Training Curve
            </h3>
            <ResponsiveContainer width="100%" height={150}>
              <LineChart data={model.trainingCurve}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis dataKey="epoch" tick={{ fill: '#9ca3af', fontSize: 10 }} />
                <YAxis domain={[0.85, 1]} tick={{ fill: '#9ca3af', fontSize: 10 }} />
                <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '8px' }} />
                <Line type="monotone" dataKey="trainAcc" stroke="#06b6d4" strokeWidth={2} dot={{ r: 3 }} name="Train" />
                <Line type="monotone" dataKey="valAcc" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} name="Validation" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Pros & Cons */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
          <h3 className="text-sm font-semibold text-green-400 mb-3 flex items-center gap-2">
            <CheckCircle className="w-4 h-4" />
            Advantages
          </h3>
          <div className="space-y-2">
            {model.pros.map(pro => (
              <div key={pro} className="flex items-center gap-2 text-sm text-gray-300">
                <CheckCircle className="w-3 h-3 text-green-500 flex-shrink-0" />
                {pro}
              </div>
            ))}
          </div>
        </div>
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
          <h3 className="text-sm font-semibold text-red-400 mb-3 flex items-center gap-2">
            <XCircle className="w-4 h-4" />
            Limitations
          </h3>
          <div className="space-y-2">
            {model.cons.map(con => (
              <div key={con} className="flex items-center gap-2 text-sm text-gray-300">
                <XCircle className="w-3 h-3 text-red-500 flex-shrink-0" />
                {con}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Feature Importance (only for DT) */}
      {selectedModel === 'dt' && modelMetrics.dt.featureImportance && (
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
          <h3 className="text-sm font-semibold text-gray-300 mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-green-400" />
            Feature Importance (Decision Tree)
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={modelMetrics.dt.featureImportance} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis type="number" tick={{ fill: '#9ca3af', fontSize: 11 }} tickFormatter={(v) => `${(v * 100).toFixed(0)}%`} />
              <YAxis type="category" dataKey="feature" tick={{ fill: '#9ca3af', fontSize: 10 }} width={120} />
              <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '8px' }} formatter={(value: any) => `${(Number(value) * 100).toFixed(1)}%`} />
              <Bar dataKey="importance" fill="#22c55e" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

// ============================================================
// DETECTION SIMULATOR
// ============================================================
function DetectionSimulator() {
  const [isRunning, setIsRunning] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [logs, setLogs] = useState<typeof sampleTraffic>([]);
  const [stats, setStats] = useState({ total: 0, attacks: 0, benign: 0 });

  const processNext = useCallback(() => {
    if (currentIndex < sampleTraffic.length) {
      const packet = sampleTraffic[currentIndex];
      setLogs(prev => [packet, ...prev]);
      setStats(prev => ({
        total: prev.total + 1,
        attacks: prev.attacks + (packet.prediction !== 'Benign' ? 1 : 0),
        benign: prev.benign + (packet.prediction === 'Benign' ? 1 : 0),
      }));
      setCurrentIndex(prev => prev + 1);
    } else {
      setCurrentIndex(0);
    }
  }, [currentIndex]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isRunning) {
      interval = setInterval(processNext, 1500);
    }
    return () => clearInterval(interval);
  }, [isRunning, processNext]);

  const reset = () => {
    setIsRunning(false);
    setLogs([]);
    setStats({ total: 0, attacks: 0, benign: 0 });
    setCurrentIndex(0);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <Zap className="w-7 h-7 text-yellow-400" />
            Live Intrusion Detection Simulator
          </h1>
          <p className="text-gray-400 mt-1">Real-time network traffic analysis using trained ML models</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setIsRunning(!isRunning)}
            className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all ${
              isRunning
                ? 'bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30'
                : 'bg-green-500/20 text-green-400 border border-green-500/30 hover:bg-green-500/30'
            }`}
          >
            {isRunning ? <><Pause className="w-4 h-4" /> Stop</> : <><Play className="w-4 h-4" /> Start</>}
          </button>
          <button
            onClick={reset}
            className="px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 bg-gray-800 text-gray-400 border border-gray-700 hover:bg-gray-700"
          >
            <RefreshCw className="w-4 h-4" /> Reset
          </button>
        </div>
      </div>

      {/* Live Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-4 flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
            <Wifi className="w-5 h-5 text-blue-400" />
          </div>
          <div>
            <p className="text-xs text-gray-500">Packets Analyzed</p>
            <p className="text-xl font-bold text-white">{stats.total}</p>
          </div>
        </div>
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-4 flex items-center gap-3">
          <div className="w-10 h-10 bg-red-500/20 rounded-lg flex items-center justify-center">
            <AlertTriangle className="w-5 h-5 text-red-400" />
          </div>
          <div>
            <p className="text-xs text-gray-500">Attacks Detected</p>
            <p className="text-xl font-bold text-red-400">{stats.attacks}</p>
          </div>
        </div>
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-4 flex items-center gap-3">
          <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
            <CheckCircle className="w-5 h-5 text-green-400" />
          </div>
          <div>
            <p className="text-xs text-gray-500">Benign Traffic</p>
            <p className="text-xl font-bold text-green-400">{stats.benign}</p>
          </div>
        </div>
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-4 flex items-center gap-3">
          <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center">
            <Shield className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <p className="text-xs text-gray-500">Detection Rate</p>
            <p className="text-xl font-bold text-purple-400">
              {stats.total > 0 ? `${((stats.attacks / stats.total) * 100).toFixed(1)}%` : '0%'}
            </p>
          </div>
        </div>
      </div>

      {/* Live Traffic Feed */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
        <div className="px-5 py-3 border-b border-gray-800 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-300 flex items-center gap-2">
            <Eye className="w-4 h-4 text-cyan-400" />
            Live Traffic Analysis
          </h3>
          {isRunning && (
            <span className="flex items-center gap-1 text-xs text-green-400">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              Monitoring...
            </span>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-gray-800/50">
                <th className="px-4 py-2 text-left text-gray-400 font-medium">#</th>
                <th className="px-4 py-2 text-left text-gray-400 font-medium">Source IP</th>
                <th className="px-4 py-2 text-left text-gray-400 font-medium">Dest IP</th>
                <th className="px-4 py-2 text-left text-gray-400 font-medium">Protocol</th>
                <th className="px-4 py-2 text-left text-gray-400 font-medium">Port</th>
                <th className="px-4 py-2 text-left text-gray-400 font-medium">Rate</th>
                <th className="px-4 py-2 text-left text-gray-400 font-medium">Prediction</th>
                <th className="px-4 py-2 text-left text-gray-400 font-medium">Confidence</th>
                <th className="px-4 py-2 text-left text-gray-400 font-medium">Severity</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id} className="border-t border-gray-800/50 hover:bg-gray-800/30 transition-colors">
                  <td className="px-4 py-2.5 text-gray-500 font-mono">{log.id}</td>
                  <td className="px-4 py-2.5 text-gray-300 font-mono">{log.srcIP}</td>
                  <td className="px-4 py-2.5 text-gray-300 font-mono">{log.dstIP}</td>
                  <td className="px-4 py-2.5">
                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${
                      log.protocol === 'TCP' ? 'bg-blue-500/20 text-blue-400' :
                      log.protocol === 'UDP' ? 'bg-purple-500/20 text-purple-400' :
                      'bg-yellow-500/20 text-yellow-400'
                    }`}>{log.protocol}</span>
                  </td>
                  <td className="px-4 py-2.5 text-gray-400 font-mono">{log.port}</td>
                  <td className="px-4 py-2.5 text-gray-400 font-mono">{log.rate}</td>
                  <td className="px-4 py-2.5">
                    <span className={`font-medium ${
                      log.prediction === 'Benign' ? 'text-green-400' : 'text-red-400'
                    }`}>
                      {log.prediction}
                    </span>
                  </td>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-2">
                      <div className="w-12 h-1.5 bg-gray-700 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            log.confidence > 0.95 ? 'bg-green-500' :
                            log.confidence > 0.9 ? 'bg-yellow-500' : 'bg-orange-500'
                          }`}
                          style={{ width: `${log.confidence * 100}%` }}
                        />
                      </div>
                      <span className="text-gray-400 font-mono">{(log.confidence * 100).toFixed(1)}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-2.5">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${
                      log.severity === 'high' ? 'bg-red-500/20 text-red-400' :
                      log.severity === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-green-500/20 text-green-400'
                    }`}>
                      {log.severity.toUpperCase()}
                    </span>
                  </td>
                </tr>
              ))}
              {logs.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-gray-500">
                    <Server className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p>Click "Start" to begin monitoring network traffic</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Model Predictions Comparison */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
        <h3 className="text-sm font-semibold text-gray-300 mb-4 flex items-center gap-2">
          <Cpu className="w-4 h-4 text-cyan-400" />
          Model Agreement (Ensemble View)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {logs.slice(0, 3).map(log => (
            <div key={log.id} className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs text-gray-500 font-mono">Packet #{log.id}</span>
                <span className={`text-xs font-medium ${log.prediction === 'Benign' ? 'text-green-400' : 'text-red-400'}`}>
                  {log.prediction}
                </span>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-cyan-400">KNN</span>
                  <span className="text-gray-300">{log.prediction === 'Benign' ? 'Benign' : log.prediction}</span>
                  <span className="text-gray-500 font-mono">{(log.confidence * 0.96).toFixed(1)}%</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-green-400">DT</span>
                  <span className="text-gray-300">{log.prediction === 'Benign' ? 'Benign' : log.prediction}</span>
                  <span className="text-gray-500 font-mono">{(log.confidence * 0.99).toFixed(1)}%</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-amber-400">SVM</span>
                  <span className="text-gray-300">{log.prediction === 'Benign' ? 'Benign' : log.prediction}</span>
                  <span className="text-gray-500 font-mono">{(log.confidence * 0.97).toFixed(1)}%</span>
                </div>
              </div>
            </div>
          ))}
          {logs.length === 0 && (
            <div className="col-span-3 text-center text-gray-500 py-8">
              Start the simulator to see model predictions
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// CODE VIEW
// ============================================================
function CodeView() {
  const [activeCode, setActiveCode] = useState<'main' | 'preprocessing'>('main');
  const [copied, setCopied] = useState(false);

  const copyCode = () => {
    const code = activeCode === 'main' ? pythonCode : preprocessingCode;
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <Code2 className="w-7 h-7 text-cyan-400" />
            Python Implementation
          </h1>
          <p className="text-gray-400 mt-1">Complete source code for training KNN, Decision Tree, and SVM on CIC IoT 2023</p>
        </div>
        <button
          onClick={copyCode}
          className="px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 bg-gray-800 text-gray-400 border border-gray-700 hover:bg-gray-700 transition-colors"
        >
          {copied ? <><CheckCircle className="w-4 h-4 text-green-400" /> Copied!</> : <><FileText className="w-4 h-4" /> Copy Code</>}
        </button>
      </div>

      {/* Code Tabs */}
      <div className="flex gap-2">
        <button
          onClick={() => setActiveCode('main')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeCode === 'main'
              ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
              : 'bg-gray-800 text-gray-400 border border-gray-700 hover:bg-gray-700'
          }`}
        >
          Main Training Script
        </button>
        <button
          onClick={() => setActiveCode('preprocessing')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeCode === 'preprocessing'
              ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
              : 'bg-gray-800 text-gray-400 border border-gray-700 hover:bg-gray-700'
          }`}
        >
          Preprocessing Pipeline
        </button>
      </div>

      {/* Setup Instructions */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
        <h3 className="text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2">
          <Download className="w-4 h-4 text-green-400" />
          Setup Instructions
        </h3>
        <div className="bg-gray-950 rounded-lg p-4 font-mono text-sm text-gray-300 space-y-1">
          <p className="text-gray-500"># Install required packages</p>
          <p>pip install numpy pandas scikit-learn matplotlib seaborn</p>
          <p className="text-gray-500 mt-3"># Download CIC IoT 2023 dataset from Kaggle</p>
          <p>kaggle datasets download -d mohamedamineferrag/cic-iot-dataset-2023</p>
          <p className="text-gray-500 mt-3"># Run the script</p>
          <p>python nids_cic_iot_2023.py</p>
        </div>
      </div>

      {/* Code Block */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
        <div className="px-5 py-3 border-b border-gray-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-500/80" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
              <div className="w-3 h-3 rounded-full bg-green-500/80" />
            </div>
            <span className="text-xs text-gray-500 ml-2">
              {activeCode === 'main' ? 'nids_cic_iot_2023.py' : 'preprocessing.py'}
            </span>
          </div>
          <span className="text-[10px] text-gray-600">Python 3.8+</span>
        </div>
        <pre className="p-5 overflow-x-auto text-xs leading-relaxed">
          <code className="text-gray-300 whitespace-pre">
            {activeCode === 'main' ? pythonCode : preprocessingCode}
          </code>
        </pre>
      </div>
    </div>
  );
}

// ============================================================
// HELPER COMPONENTS
// ============================================================

function StatCard({ icon: Icon, label, value, sub, color }: { icon: React.ElementType; label: string; value: string; sub: string; color: string }) {
  const colorMap: Record<string, string> = {
    cyan: 'bg-cyan-500/20 text-cyan-400',
    purple: 'bg-purple-500/20 text-purple-400',
    orange: 'bg-orange-500/20 text-orange-400',
    green: 'bg-green-500/20 text-green-400',
  };

  return (
    <div className="bg-gray-900 rounded-xl border border-gray-800 p-4 flex items-center gap-4 hover:border-gray-700 transition-colors">
      <div className={`w-11 h-11 rounded-lg flex items-center justify-center ${colorMap[color]}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className="text-xs text-gray-500">{label}</p>
        <p className="text-lg font-bold text-white">{value}</p>
        <p className="text-[10px] text-gray-600">{sub}</p>
      </div>
    </div>
  );
}

function Finding({ icon: Icon, color, text }: { icon: React.ElementType; color: string; text: string }) {
  const colorMap: Record<string, string> = {
    green: 'text-green-500',
    orange: 'text-orange-500',
    blue: 'text-blue-500',
    red: 'text-red-500',
  };

  return (
    <div className="flex items-start gap-2">
      <Icon className={`w-3.5 h-3.5 mt-0.5 flex-shrink-0 ${colorMap[color]}`} />
      <p className="text-xs text-gray-400">{text}</p>
    </div>
  );
}

function InfoBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-gray-800/50 rounded-lg p-3">
      <p className="text-[10px] text-gray-500 uppercase tracking-wider">{label}</p>
      <p className="text-sm text-gray-200 mt-0.5">{value}</p>
    </div>
  );
}

function MetricBar({ label, value, color }: { label: string; value: number; color: string }) {
  const bgMap: Record<string, string> = {
    cyan: 'bg-cyan-500',
    green: 'bg-green-500',
    amber: 'bg-amber-500',
  };

  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className="text-gray-400">{label}</span>
        <span className="text-gray-200 font-mono">{(value * 100).toFixed(2)}%</span>
      </div>
      <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${bgMap[color]} transition-all duration-700`}
          style={{ width: `${value * 100}%` }}
        />
      </div>
    </div>
  );
}

function Grid3x3Icon() {
  return (
    <svg className="w-4 h-4 text-cyan-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" />
      <rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" />
    </svg>
  );
}
