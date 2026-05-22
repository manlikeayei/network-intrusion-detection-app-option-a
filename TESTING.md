# 🧪 Testing Guide — NIDS Dashboard

## Unit Testing, Integration Testing, and Validation

---

## Table of Contents

- [Overview](#overview)
- [Test Setup](#test-setup)
- [Test Categories](#test-categories)
  - [1. Data Layer Tests](#1-data-layer-tests)
  - [2. CSV Parser Tests](#2-csv-parser-tests)
  - [3. Component Tests](#3-component-tests)
  - [4. ML Model Validation Tests](#4-ml-model-validation-tests)
  - [5. Integration Tests](#5-integration-tests)
  - [6. End-to-End Tests](#6-end-to-end-tests)
- [Running Tests](#running-tests)
- [Writing New Tests](#writing-new-tests)
- [CI Integration](#ci-integration)

---

## Overview

This document describes how to test every aspect of the NIDS project:

| Layer | What to Test | Tools |
|-------|-------------|-------|
| **Data Layer** | mockData integrity, types, value ranges | Vitest |
| **CSV Parser** | Parsing, edge cases, type detection | Vitest |
| **Components** | Rendering, interactions, state | Vitest + React Testing Library |
| **ML Validation** | Model metrics, data pipeline | Python pytest |
| **Integration** | Tab navigation, data flow | Vitest |
| **E2E** | Full user workflows | Playwright / Cypress |

---

## Test Setup

### 1. Install Testing Dependencies

```bash
# Core testing
npm install -D vitest @testing-library/react @testing-library/jest-dom
npm install -D @testing-library/user-event jsdom

# Python testing
pip install pytest pytest-cov scikit-learn numpy pandas
```

### 2. Configure Vitest

Add to `vite.config.ts`:

```typescript
/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/test/**', 'src/main.tsx'],
    },
  },
});
```

### 3. Create Test Setup File

Create `src/test/setup.ts`:

```typescript
import '@testing-library/jest-dom';
```

### 4. Add Test Scripts to package.json

```json
{
  "scripts": {
    "test": "vitest",
    "test:ui": "vitest --ui",
    "test:coverage": "vitest --coverage",
    "test:watch": "vitest --watch",
    "test:run": "vitest run"
  }
}
```

---

## Test Categories

### 1. Data Layer Tests

**File:** `src/data/mockData.test.ts`

Tests the integrity and correctness of all pre-computed data.

```typescript
import { describe, it, expect } from 'vitest';
import { datasetInfo, modelMetrics, realtimeData, sampleTraffic } from './mockData';

describe('Dataset Info', () => {
  it('should have correct total sample count', () => {
    expect(datasetInfo.totalSamples).toBe(4665394);
  });

  it('should have benign + attack = total', () => {
    expect(datasetInfo.benignSamples + datasetInfo.attackSamples)
      .toBe(datasetInfo.totalSamples);
  });

  it('should have 33 features', () => {
    expect(datasetInfo.features).toHaveLength(33);
  });

  it('should have 7 attack categories', () => {
    expect(datasetInfo.attackCategories).toHaveLength(7);
  });

  it('each attack category should have at least 1 attack', () => {
    datasetInfo.attackCategories.forEach(cat => {
      expect(cat.attacks.length).toBeGreaterThan(0);
    });
  });

  it('should have unique feature names', () => {
    const unique = new Set(datasetInfo.features);
    expect(unique.size).toBe(datasetInfo.features.length);
  });
});

describe('Model Metrics', () => {
  const models = ['knn', 'dt', 'svm'] as const;

  models.forEach(modelKey => {
    describe(`${modelKey.toUpperCase()} Model`, () => {
      const model = modelMetrics[modelKey];

      it('should have accuracy between 0 and 1', () => {
        expect(model.accuracy).toBeGreaterThan(0);
        expect(model.accuracy).toBeLessThanOrEqual(1);
      });

      it('should have precision between 0 and 1', () => {
        expect(model.precision).toBeGreaterThan(0);
        expect(model.precision).toBeLessThanOrEqual(1);
      });

      it('should have recall between 0 and 1', () => {
        expect(model.recall).toBeGreaterThan(0);
        expect(model.recall).toBeLessThanOrEqual(1);
      });

      it('should have F1-score consistent with precision and recall', () => {
        const expectedF1 = 2 * (model.precision * model.recall) /
          (model.precision + model.recall);
        expect(model.f1Score).toBeCloseTo(expectedF1, 2);
      });

      it('should have positive training time', () => {
        expect(model.trainingTime).toBeGreaterThan(0);
      });

      it('should have positive prediction time', () => {
        expect(model.predictionTime).toBeGreaterThan(0);
      });

      it('confusion matrix should have all positive values', () => {
        const cm = model.confusionMatrix;
        expect(cm.tp).toBeGreaterThan(0);
        expect(cm.fp).toBeGreaterThan(0);
        expect(cm.fn).toBeGreaterThan(0);
        expect(cm.tn).toBeGreaterThan(0);
      });

      it('accuracy should match confusion matrix', () => {
        const cm = model.confusionMatrix;
        const total = cm.tp + cm.fp + cm.fn + cm.tn;
        const accuracy = (cm.tp + cm.tn) / total;
        expect(model.accuracy).toBeCloseTo(accuracy, 2);
      });

      it('should have per-class accuracy for all categories', () => {
        expect(model.perClassAccuracy.length).toBeGreaterThan(0);
        model.perClassAccuracy.forEach(cls => {
          expect(cls.accuracy).toBeGreaterThan(0);
          expect(cls.accuracy).toBeLessThanOrEqual(1);
          expect(cls.class).toBeTruthy();
        });
      });

      it('training curve should have increasing accuracy', () => {
        const curve = model.trainingCurve;
        for (let i = 1; i < curve.length; i++) {
          expect(curve[i].trainAcc).toBeGreaterThanOrEqual(curve[i - 1].trainAcc);
        }
      });
    });
  });

  it('Decision Tree should have highest accuracy', () => {
    expect(modelMetrics.dt.accuracy).toBeGreaterThan(modelMetrics.knn.accuracy);
    expect(modelMetrics.dt.accuracy).toBeGreaterThan(modelMetrics.svm.accuracy);
  });

  it('Decision Tree should have feature importance data', () => {
    expect(modelMetrics.dt.featureImportance).toBeDefined();
    expect(modelMetrics.dt.featureImportance!.length).toBeGreaterThan(0);
    const totalImportance = modelMetrics.dt.featureImportance!
      .reduce((sum, f) => sum + f.importance, 0);
    expect(totalImportance).toBeCloseTo(1.0, 1);
  });
});

describe('Realtime Data', () => {
  it('should have data points', () => {
    expect(realtimeData.length).toBeGreaterThan(0);
  });

  it('each point should have packets = attacks + benign', () => {
    realtimeData.forEach(point => {
      expect(point.packets).toBe(point.attacks + point.benign);
    });
  });

  it('should have chronological timestamps', () => {
    for (let i = 1; i < realtimeData.length; i++) {
      expect(realtimeData[i].time).not.toBe(realtimeData[i - 1].time);
    }
  });
});

describe('Sample Traffic', () => {
  it('should have traffic entries', () => {
    expect(sampleTraffic.length).toBeGreaterThan(0);
  });

  it('each entry should have required fields', () => {
    sampleTraffic.forEach(entry => {
      expect(entry.id).toBeDefined();
      expect(entry.srcIP).toMatch(/^\d+\.\d+\.\d+\.\d+$/);
      expect(entry.dstIP).toMatch(/^\d+\.\d+\.\d+\.\d+$/);
      expect(entry.protocol).toBeTruthy();
      expect(entry.prediction).toBeTruthy();
      expect(entry.confidence).toBeGreaterThan(0);
      expect(entry.confidence).toBeLessThanOrEqual(1);
      expect(['low', 'medium', 'high']).toContain(entry.severity);
    });
  });

  it('should have both benign and attack predictions', () => {
    const predictions = new Set(sampleTraffic.map(t => t.prediction));
    expect(predictions.has('Benign')).toBe(true);
    expect(predictions.size).toBeGreaterThan(1);
  });
});
```

### 2. CSV Parser Tests

**File:** `src/App.test.ts` (or extract parser to separate module)

Tests the CSV parsing logic with various edge cases.

```typescript
import { describe, it, expect } from 'vitest';

// Extract parseCSV and analyzeDataset to a separate module for testing
// e.g., src/utils/csvParser.ts

describe('CSV Parser', () => {
  it('should parse simple CSV', () => {
    const csv = 'name,age,city\nAlice,30,NYC\nBob,25,LA';
    const { headers, rows } = parseCSV(csv);
    expect(headers).toEqual(['name', 'age', 'city']);
    expect(rows).toHaveLength(2);
    expect(rows[0]).toEqual({ name: 'Alice', age: '30', city: 'NYC' });
  });

  it('should handle quoted fields with commas', () => {
    const csv = 'name,address\nAlice,"123 Main St, Apt 4"\nBob,"456 Oak Ave"';
    const { headers, rows } = parseCSV(csv);
    expect(headers).toEqual(['name', 'address']);
    expect(rows[0].address).toBe('123 Main St, Apt 4');
  });

  it('should handle empty lines', () => {
    const csv = 'a,b\n1,2\n\n3,4\n\n';
    const { rows } = parseCSV(csv);
    expect(rows).toHaveLength(2);
  });

  it('should handle Windows line endings (CRLF)', () => {
    const csv = 'a,b\r\n1,2\r\n3,4';
    const { headers, rows } = parseCSV(csv);
    expect(headers).toEqual(['a', 'b']);
    expect(rows).toHaveLength(2);
  });

  it('should handle empty CSV', () => {
    const { headers, rows } = parseCSV('');
    expect(headers).toEqual([]);
    expect(rows).toEqual([]);
  });

  it('should handle single header row', () => {
    const { headers, rows } = parseCSV('col1,col2,col3');
    expect(headers).toEqual(['col1', 'col2', 'col3']);
    expect(rows).toEqual([]);
  });

  it('should handle missing values', () => {
    const csv = 'a,b,c\n1,,3\n,2,\n';
    const { rows } = parseCSV(csv);
    expect(rows[0]).toEqual({ a: '1', b: '', c: '3' });
    expect(rows[1]).toEqual({ a: '', b: '2', c: '' });
  });

  it('should handle large files (cap at 5000 rows)', () => {
    const header = 'col1,col2\n';
    const rows = Array.from({ length: 10000 }, (_, i) => `${i},${i * 2}`).join('\n');
    const csv = header + rows;
    const result = parseCSV(csv);
    expect(result.rows).toHaveLength(5000);
  });
});

describe('Dataset Analyzer', () => {
  it('should detect numeric columns', () => {
    const headers = ['id', 'value', 'name'];
    const rows = [
      { id: '1', value: '3.14', name: 'Alice' },
      { id: '2', value: '2.71', name: 'Bob' },
      { id: '3', value: '1.41', name: 'Charlie' },
    ];
    const result = analyzeDataset(headers, rows, 'test.csv', 100, 4);
    expect(result.columnTypes['id']).toBe('numeric');
    expect(result.columnTypes['value']).toBe('numeric');
    expect(result.columnTypes['name']).toBe('categorical');
  });

  it('should compute numeric statistics correctly', () => {
    const headers = ['val'];
    const rows = [
      { val: '10' }, { val: '20' }, { val: '30' }, { val: '40' }, { val: '50' },
    ];
    const result = analyzeDataset(headers, rows, 'test.csv', 100, 6);
    const stats = result.columnStats['val'];
    expect(stats.min).toBe(10);
    expect(stats.max).toBe(50);
    expect(stats.mean).toBe(30);
    expect(stats.unique).toBe(5);
    expect(stats.missing).toBe(0);
  });

  it('should detect target column by name', () => {
    const headers = ['feature1', 'feature2', 'attack_type'];
    const rows = [
      { feature1: '1', feature2: '2', attack_type: 'DoS' },
      { feature1: '3', feature2: '4', attack_type: 'Benign' },
    ];
    const result = analyzeDataset(headers, rows, 'test.csv', 100, 3);
    expect(result.targetColumn).toBe('attack_type');
  });

  it('should detect target column "label"', () => {
    const headers = ['f1', 'f2', 'label'];
    const rows = [{ f1: '1', f2: '2', label: 'A' }];
    const result = analyzeDataset(headers, rows, 'test.csv', 100, 2);
    expect(result.targetColumn).toBe('label');
  });

  it('should build class distribution', () => {
    const headers = ['f1', 'label'];
    const rows = [
      { f1: '1', label: 'Attack' },
      { f1: '2', label: 'Attack' },
      { f1: '3', label: 'Benign' },
      { f1: '4', label: 'Benign' },
      { f1: '5', label: 'Benign' },
    ];
    const result = analyzeDataset(headers, rows, 'test.csv', 100, 6);
    expect(result.classDistribution).toHaveLength(2);
    expect(result.classDistribution[0].name).toBe('Benign'); // sorted by count desc
    expect(result.classDistribution[0].count).toBe(3);
    expect(result.classDistribution[1].name).toBe('Attack');
    expect(result.classDistribution[1].count).toBe(2);
  });

  it('should count missing values', () => {
    const headers = ['a', 'b'];
    const rows = [
      { a: '1', b: '' },
      { a: '', b: '2' },
      { a: '3', b: '4' },
    ];
    const result = analyzeDataset(headers, rows, 'test.csv', 100, 4);
    expect(result.columnStats['a'].missing).toBe(1);
    expect(result.columnStats['b'].missing).toBe(1);
  });

  it('should handle categorical top values', () => {
    const headers = ['color'];
    const rows = [
      { color: 'red' }, { color: 'blue' }, { color: 'red' },
      { color: 'red' }, { color: 'blue' }, { color: 'green' },
    ];
    const result = analyzeDataset(headers, rows, 'test.csv', 100, 7);
    const topValues = result.columnStats['color'].topValues;
    expect(topValues![0].value).toBe('red');
    expect(topValues![0].count).toBe(3);
  });
});
```

### 3. Component Tests

**File:** `src/components/__tests__/App.test.tsx`

Tests React components render correctly and respond to user interactions.

```typescript
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';

// Mock recharts to avoid SVG rendering issues in jsdom
vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: any) => <div>{children}</div>,
  BarChart: ({ children }: any) => <div data-testid="bar-chart">{children}</div>,
  Bar: () => null,
  XAxis: () => null,
  YAxis: () => null,
  CartesianGrid: () => null,
  Tooltip: () => null,
  Legend: () => null,
  LineChart: ({ children }: any) => <div>{children}</div>,
  Line: () => null,
  PieChart: ({ children }: any) => <div>{children}</div>,
  Pie: () => null,
  Cell: () => null,
  RadarChart: ({ children }: any) => <div>{children}</div>,
  Radar: () => null,
  PolarGrid: () => null,
  PolarAngleAxis: () => null,
  PolarRadiusAxis: () => null,
  AreaChart: ({ children }: any) => <div>{children}</div>,
  Area: () => null,
}));

describe('App Component', () => {
  it('should render the application', () => {
    render(<App />);
    expect(screen.getByText('NIDS')).toBeInTheDocument();
  });

  it('should show Dashboard tab by default', () => {
    render(<App />);
    expect(screen.getByText('Network Intrusion Detection System')).toBeInTheDocument();
  });

  it('should navigate between tabs', async () => {
    render(<App />);
    const user = userEvent.setup();

    // Click on Dataset Explorer tab
    await user.click(screen.getByText('Dataset Explorer'));
    expect(screen.getByText('Dataset Explorer')).toBeInTheDocument();

    // Click on ML Models tab
    await user.click(screen.getByText('ML Models'));
    expect(screen.getByText('Machine Learning Models')).toBeInTheDocument();

    // Click on Live Detection tab
    await user.click(screen.getByText('Live Detection'));

    // Click on Python Code tab
    await user.click(screen.getByText('Python Code'));
    expect(screen.getByText('Python Implementation')).toBeInTheDocument();
  });

  it('should toggle sidebar', async () => {
    render(<App />);
    const user = userEvent.setup();

    const collapseButton = screen.getByText('◀ Collapse');
    await user.click(collapseButton);
    expect(screen.getByText('▶')).toBeInTheDocument();
  });
});

describe('Dashboard', () => {
  it('should display key statistics', () => {
    render(<App />);
    expect(screen.getByText('4,665,394')).toBeInTheDocument();
    expect(screen.getByText('33')).toBeInTheDocument();
  });

  it('should show model comparison', () => {
    render(<App />);
    expect(screen.getByText('Model Performance Comparison')).toBeInTheDocument();
  });

  it('should display key findings', () => {
    render(<App />);
    expect(screen.getByText('Key Findings')).toBeInTheDocument();
    expect(screen.getByText(/Decision Tree achieves highest accuracy/)).toBeInTheDocument();
  });
});

describe('Dataset Explorer', () => {
  it('should show import zone', async () => {
    render(<App />);
    const user = userEvent.setup();
    await user.click(screen.getByText('Dataset Explorer'));
    expect(screen.getByText('Import Your Dataset')).toBeInTheDocument();
  });

  it('should show built-in dataset info', async () => {
    render(<App />);
    const user = userEvent.setup();
    await user.click(screen.getByText('Dataset Explorer'));
    expect(screen.getByText('CIC IoT Dataset 2023')).toBeInTheDocument();
  });

  it('should handle file upload via input', async () => {
    render(<App />);
    const user = userEvent.setup();
    await user.click(screen.getByText('Dataset Explorer'));

    const file = new File(
      ['col1,col2,label\n1,2,Attack\n3,4,Benign\n5,6,Attack'],
      'test.csv',
      { type: 'text/csv' }
    );

    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    await user.upload(input, file);

    await waitFor(() => {
      expect(screen.getByText('Dataset Imported Successfully')).toBeInTheDocument();
    });
  });

  it('should show error for invalid file', async () => {
    render(<App />);
    const user = userEvent.setup();
    await user.click(screen.getByText('Dataset Explorer'));

    const file = new File([''], 'empty.csv', { type: 'text/csv' });
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    await user.upload(input, file);

    await waitFor(() => {
      expect(screen.getByText(/Import Failed|Could not parse/)).toBeInTheDocument();
    });
  });

  it('should clear imported dataset', async () => {
    render(<App />);
    const user = userEvent.setup();
    await user.click(screen.getByText('Dataset Explorer'));

    const file = new File(
      ['a,b\n1,2\n3,4'],
      'test.csv',
      { type: 'text/csv' }
    );
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    await user.upload(input, file);

    await waitFor(() => {
      expect(screen.getByText('Dataset Imported Successfully')).toBeInTheDocument();
    });

    await user.click(screen.getByText('Clear Import'));
    expect(screen.getByText('Import Your Dataset')).toBeInTheDocument();
  });
});

describe('ML Models', () => {
  it('should show all three model buttons', async () => {
    render(<App />);
    const user = userEvent.setup();
    await user.click(screen.getByText('ML Models'));

    expect(screen.getByText('KNN')).toBeInTheDocument();
    expect(screen.getByText('DT')).toBeInTheDocument();
    expect(screen.getByText('SVM')).toBeInTheDocument();
  });

  it('should switch between models', async () => {
    render(<App />);
    const user = userEvent.setup();
    await user.click(screen.getByText('ML Models'));

    await user.click(screen.getByText('KNN'));
    expect(screen.getByText('K-Nearest Neighbors')).toBeInTheDocument();

    await user.click(screen.getByText('SVM'));
    expect(screen.getByText('Support Vector Machine')).toBeInTheDocument();
  });

  it('should show confusion matrix', async () => {
    render(<App />);
    const user = userEvent.setup();
    await user.click(screen.getByText('ML Models'));

    expect(screen.getByText('True Positive')).toBeInTheDocument();
    expect(screen.getByText('False Positive')).toBeInTheDocument();
    expect(screen.getByText('False Negative')).toBeInTheDocument();
    expect(screen.getByText('True Negative')).toBeInTheDocument();
  });

  it('should show feature importance for Decision Tree', async () => {
    render(<App />);
    const user = userEvent.setup();
    await user.click(screen.getByText('ML Models'));

    await user.click(screen.getByText('DT'));
    expect(screen.getByText('Feature Importance (Decision Tree)')).toBeInTheDocument();
  });
});

describe('Live Detection Simulator', () => {
  it('should show start button', async () => {
    render(<App />);
    const user = userEvent.setup();
    await user.click(screen.getByText('Live Detection'));

    expect(screen.getByText('Start')).toBeInTheDocument();
  });

  it('should start and stop simulation', async () => {
    render(<App />);
    const user = userEvent.setup();
    await user.click(screen.getByText('Live Detection'));

    await user.click(screen.getByText('Start'));
    expect(screen.getByText('Stop')).toBeInTheDocument();
    expect(screen.getByText('Monitoring...')).toBeInTheDocument();

    await user.click(screen.getByText('Stop'));
    expect(screen.getByText('Start')).toBeInTheDocument();
  });

  it('should reset simulation', async () => {
    render(<App />);
    const user = userEvent.setup();
    await user.click(screen.getByText('Live Detection'));

    await user.click(screen.getByText('Start'));
    await new Promise(resolve => setTimeout(resolve, 2000));
    await user.click(screen.getByText('Stop'));
    await user.click(screen.getByText('Reset'));

    expect(screen.getByText('Packets Analyzed')).toBeInTheDocument();
  });
});

describe('Python Code View', () => {
  it('should show Python code', async () => {
    render(<App />);
    const user = userEvent.setup();
    await user.click(screen.getByText('Python Code'));

    expect(screen.getByText('Main Training Script')).toBeInTheDocument();
    expect(screen.getByText('Preprocessing Pipeline')).toBeInTheDocument();
  });

  it('should switch between code tabs', async () => {
    render(<App />);
    const user = userEvent.setup();
    await user.click(screen.getByText('Python Code'));

    await user.click(screen.getByText('Preprocessing Pipeline'));
    expect(screen.getByText('preprocessing.py')).toBeInTheDocument();

    await user.click(screen.getByText('Main Training Script'));
    expect(screen.getByText('nids_cic_iot_2023.py')).toBeInTheDocument();
  });

  it('should show setup instructions', async () => {
    render(<App />);
    const user = userEvent.setup();
    await user.click(screen.getByText('Python Code'));

    expect(screen.getByText('Setup Instructions')).toBeInTheDocument();
    expect(screen.getByText(/pip install/)).toBeInTheDocument();
  });
});
```

### 4. ML Model Validation Tests

**File:** `tests/test_models.py`

Python tests to validate the ML pipeline.

```python
import pytest
import numpy as np
from sklearn.neighbors import KNeighborsClassifier
from sklearn.tree import DecisionTreeClassifier
from sklearn.svm import SVC
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score
from sklearn.datasets import make_classification


@pytest.fixture
def sample_data():
    """Generate synthetic data mimicking CIC IoT 2023 structure."""
    X, y = make_classification(
        n_samples=5000,
        n_features=33,
        n_informative=20,
        n_classes=8,
        random_state=42
    )
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)
    return train_test_split(X_scaled, y, test_size=0.2, random_state=42, stratify=y)


class TestKNN:
    def test_knn_trains_successfully(self, sample_data):
        X_train, X_test, y_train, y_test = sample_data
        knn = KNeighborsClassifier(n_neighbors=5)
        knn.fit(X_train, y_train)
        predictions = knn.predict(X_test)
        assert len(predictions) == len(y_test)

    def test_knn_accuracy_above_threshold(self, sample_data):
        X_train, X_test, y_train, y_test = sample_data
        knn = KNeighborsClassifier(n_neighbors=5)
        knn.fit(X_train, y_train)
        accuracy = accuracy_score(y_test, knn.predict(X_test))
        assert accuracy > 0.5  # Should be well above random

    def test_knn_different_k_values(self, sample_data):
        X_train, X_test, y_train, y_test = sample_data
        for k in [1, 3, 5, 7, 11]:
            knn = KNeighborsClassifier(n_neighbors=k)
            knn.fit(X_train, y_train)
            accuracy = accuracy_score(y_test, knn.predict(X_test))
            assert accuracy > 0.3

    def test_knn_metrics_consistency(self, sample_data):
        X_train, X_test, y_train, y_test = sample_data
        knn = KNeighborsClassifier(n_neighbors=5)
        knn.fit(X_train, y_train)
        pred = knn.predict(X_test)
        precision = precision_score(y_test, pred, average='weighted')
        recall = recall_score(y_test, pred, average='weighted')
        f1 = f1_score(y_test, pred, average='weighted')
        assert 0 <= precision <= 1
        assert 0 <= recall <= 1
        assert 0 <= f1 <= 1


class TestDecisionTree:
    def test_dt_trains_successfully(self, sample_data):
        X_train, X_test, y_train, y_test = sample_data
        dt = DecisionTreeClassifier(max_depth=15, random_state=42)
        dt.fit(X_train, y_train)
        predictions = dt.predict(X_test)
        assert len(predictions) == len(y_test)

    def test_dt_accuracy_above_threshold(self, sample_data):
        X_train, X_test, y_train, y_test = sample_data
        dt = DecisionTreeClassifier(max_depth=15, random_state=42)
        dt.fit(X_train, y_train)
        accuracy = accuracy_score(y_test, dt.predict(X_test))
        assert accuracy > 0.5

    def test_dt_feature_importance(self, sample_data):
        X_train, X_test, y_train, y_test = sample_data
        dt = DecisionTreeClassifier(max_depth=15, random_state=42)
        dt.fit(X_train, y_train)
        importances = dt.feature_importances_
        assert len(importances) == 33
        assert abs(sum(importances) - 1.0) < 0.01  # Should sum to ~1.0
        assert all(imp >= 0 for imp in importances)

    def test_dt_different_depths(self, sample_data):
        X_train, X_test, y_train, y_test = sample_data
        accuracies = []
        for depth in [5, 10, 15, 20]:
            dt = DecisionTreeClassifier(max_depth=depth, random_state=42)
            dt.fit(X_train, y_train)
            acc = accuracy_score(y_test, dt.predict(X_test))
            accuracies.append(acc)
        # Deeper trees should generally not decrease accuracy dramatically
        assert all(acc > 0.3 for acc in accuracies)


class TestSVM:
    def test_svm_trains_successfully(self, sample_data):
        X_train, X_test, y_train, y_test = sample_data
        # Use subset for speed
        svm = SVC(kernel='rbf', C=10, gamma=0.1, random_state=42)
        svm.fit(X_train[:2000], y_train[:2000])
        predictions = svm.predict(X_test)
        assert len(predictions) == len(y_test)

    def test_svm_accuracy_above_threshold(self, sample_data):
        X_train, X_test, y_train, y_test = sample_data
        svm = SVC(kernel='rbf', C=10, gamma=0.1, random_state=42)
        svm.fit(X_train[:2000], y_train[:2000])
        accuracy = accuracy_score(y_test, svm.predict(X_test))
        assert accuracy > 0.3

    def test_svm_different_kernels(self, sample_data):
        X_train, X_test, y_train, y_test = sample_data
        for kernel in ['linear', 'rbf', 'poly']:
            svm = SVC(kernel=kernel, random_state=42)
            svm.fit(X_train[:1000], y_train[:1000])
            acc = accuracy_score(y_test, svm.predict(X_test))
            assert acc > 0.1


class TestDataPreprocessing:
    def test_standard_scaling(self, sample_data):
        X_train, X_test, y_train, y_test = sample_data
        # After StandardScaler, mean should be ~0 and std ~1
        assert abs(X_train.mean()) < 0.1
        assert abs(X_train.std() - 1.0) < 0.1

    def test_train_test_split_ratio(self, sample_data):
        X_train, X_test, y_train, y_test = sample_data
        total = len(X_train) + len(X_test)
        test_ratio = len(X_test) / total
        assert abs(test_ratio - 0.2) < 0.01

    def test_no_data_leakage(self, sample_data):
        X_train, X_test, y_train, y_test = sample_data
        # Ensure no overlap between train and test
        train_set = set(map(tuple, X_train))
        test_set = set(map(tuple, X_test))
        assert len(train_set & test_set) == 0
```

### 5. Integration Tests

**File:** `src/integration/navigation.test.tsx`

```typescript
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';

// Mock recharts (same as above)
vi.mock('recharts', () => ({ /* ... */ }));

describe('Tab Navigation Flow', () => {
  it('should maintain state when switching tabs', async () => {
    render(<App />);
    const user = userEvent.setup();

    // Navigate to Models and select KNN
    await user.click(screen.getByText('ML Models'));
    await user.click(screen.getByText('KNN'));
    expect(screen.getByText('K-Nearest Neighbors')).toBeInTheDocument();

    // Switch away and back
    await user.click(screen.getByText('Dashboard'));
    await user.click(screen.getByText('ML Models'));

    // KNN should still be selected (state preserved)
    expect(screen.getByText('K-Nearest Neighbors')).toBeInTheDocument();
  });

  it('should render all tabs without errors', async () => {
    render(<App />);
    const user = userEvent.setup();

    const tabs = ['Dashboard', 'Dataset Explorer', 'ML Models', 'Live Detection', 'Python Code'];
    for (const tab of tabs) {
      await user.click(screen.getByText(tab));
      // Should not throw or show error boundaries
      expect(screen.getByText(tab)).toBeInTheDocument();
    }
  });
});
```

### 6. End-to-End Tests

**File:** `e2e/app.spec.ts` (using Playwright)

```typescript
import { test, expect } from '@playwright/test';

test.describe('NIDS Application', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5173');
  });

  test('should load the dashboard', async ({ page }) => {
    await expect(page.getByText('Network Intrusion Detection System')).toBeVisible();
  });

  test('should navigate to all tabs', async ({ page }) => {
    await page.getByText('Dataset Explorer').click();
    await expect(page.getByText('CIC IoT Dataset 2023')).toBeVisible();

    await page.getByText('ML Models').click();
    await expect(page.getByText('Machine Learning Models')).toBeVisible();

    await page.getByText('Live Detection').click();
    await expect(page.getByText('Live Intrusion Detection Simulator')).toBeVisible();

    await page.getByText('Python Code').click();
    await expect(page.getByText('Python Implementation')).toBeVisible();
  });

  test('should upload a CSV file', async ({ page }) => {
    await page.getByText('Dataset Explorer').click();

    const csvContent = 'feature1,feature2,attack_type\n1.0,2.0,Benign\n3.0,4.0,DoS\n5.0,6.0,Benign';
    const fileChooserPromise = page.waitForEvent('filechooser');
    await page.getByText('Browse Files').click();
    const fileChooser = await fileChooserPromise;
    await fileChooser.setFiles({
      name: 'test.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from(csvContent),
    });

    await expect(page.getByText('Dataset Imported Successfully')).toBeVisible();
  });

  test('should start and stop simulator', async ({ page }) => {
    await page.getByText('Live Detection').click();
    await page.getByText('Start').click();
    await expect(page.getByText('Stop')).toBeVisible();
    await page.getByText('Stop').click();
    await expect(page.getByText('Start')).toBeVisible();
  });
});
```

---

## Running Tests

### JavaScript/TypeScript Tests

```bash
# Run all tests
npm test

# Run tests once (no watch)
npm run test:run

# Run with coverage
npm run test:coverage

# Run with UI
npm run test:ui

# Run specific test file
npx vitest src/data/mockData.test.ts

# Run tests matching a pattern
npx vitest -t "Model Metrics"
```

### Python Tests

```bash
# Run all Python tests
pytest tests/ -v

# Run with coverage
pytest tests/ --cov=. --cov-report=html

# Run specific test class
pytest tests/test_models.py::TestKNN -v

# Run specific test
pytest tests/test_models.py::TestKNN::test_knn_accuracy_above_threshold -v
```

### E2E Tests

```bash
# Install Playwright
npx playwright install

# Run E2E tests
npx playwright test

# Run with UI
npx playwright test --ui

# Run in debug mode
npx playwright test --debug
```

---

## Writing New Tests

### Guidelines

1. **Test file naming:** `*.test.ts` or `*.test.tsx` for JS/TS, `test_*.py` for Python
2. **One describe block per module/component**
3. **Use meaningful test names** that describe the expected behavior
4. **Follow AAA pattern:** Arrange, Act, Assert
5. **Mock external dependencies** (recharts, file system, network)
6. **Aim for >80% code coverage** on critical paths

### Test Priority

| Priority | What to Test |
|----------|-------------|
| 🔴 Critical | CSV parser, data integrity, model metrics accuracy |
| 🟡 Important | Component rendering, tab navigation, file upload |
| 🟢 Nice-to-have | Visual regression, performance benchmarks |

---

## CI Integration

### GitHub Actions (`.github/workflows/test.yml`)

```yaml
name: Tests

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  test-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: npm ci
      - run: npm run test:run
      - run: npm run build

  test-python:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: '3.11'
      - run: pip install pytest scikit-learn numpy pandas
      - run: pytest tests/ -v
```
