# 🛡️ Network Intrusion Detection System (NIDS)

## CIC IoT Dataset 2023 — Multi-Algorithm ML Analysis Dashboard

[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite)](https://vitejs.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-06B6D4?logo=tailwindcss)](https://tailwindcss.com/)
[![Python](https://img.shields.io/badge/Python-3.8+-3776AB?logo=python)](https://www.python.org/)
[![scikit-learn](https://img.shields.io/badge/scikit--learn-1.3-F7931E?logo=scikit-learn)](https://scikit-learn.org/)

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Machine Learning Models](#machine-learning-models)
- [Dataset](#dataset)
- [Project Structure](#project-structure)
- [Quick Start](#quick-start)
- [Development](#development)
- [Python Training Pipeline](#python-training-pipeline)
- [Testing](#testing)
- [Deployment](#deployment)
- [Architecture](#architecture)
- [Screenshots](#screenshots)
- [Contributing](#contributing)
- [License](#license)

---

## Overview

This project is a **web-based Network Intrusion Detection System (NIDS)** that visualizes and demonstrates the detection of network attacks using three classical machine learning algorithms trained on the **CIC IoT Dataset 2023** from Kaggle.

The system provides:
- An **interactive dashboard** for exploring model performance
- A **dataset explorer** with CSV import capability for custom datasets
- **Side-by-side comparison** of KNN, Decision Tree, and SVM classifiers
- A **live detection simulator** showing real-time packet classification
- **Complete Python source code** for reproducing the ML training pipeline

---

## Features

### 🎯 Dashboard
- Key statistics cards (samples, features, attack types, best accuracy)
- Model performance comparison bar chart
- Multi-dimensional radar chart (accuracy, precision, recall, F1, speed, scalability)
- Attack category distribution pie chart
- Training and prediction time comparison
- Key findings summary
- 24-hour traffic overview area chart

### 📂 Dataset Explorer
- **Import custom CSV datasets** via drag-and-drop or file browser
- Automatic CSV parsing with quoted-field support
- Column type detection (numeric vs categorical)
- Column statistics (unique values, missing values, min/max/mean)
- Auto-detection of target column
- Class distribution visualization (bar + pie charts)
- Paginated data preview with search
- Detailed per-column analysis with histograms
- Built-in CIC IoT 2023 dataset reference

### 🤖 ML Models
- Interactive model selector (KNN, Decision Tree, SVM)
- Per-model description, metrics, and parameters
- Per-class accuracy bar charts
- Confusion matrix visualization
- Training/validation accuracy curves
- Feature importance chart (Decision Tree)
- Advantages and limitations for each algorithm

### ⚡ Live Detection Simulator
- Real-time packet-by-packet analysis
- Start/Stop/Reset controls
- Running statistics (packets, attacks, benign, detection rate)
- Detailed traffic table with severity indicators
- Ensemble view showing all three model predictions

### 🐍 Python Code
- Complete training script for all three algorithms
- Data preprocessing pipeline
- Setup instructions with package installation
- Copy-to-clipboard functionality

---

## Machine Learning Models

### 1. K-Nearest Neighbors (KNN)
| Metric | Value |
|--------|-------|
| Accuracy | 96.47% |
| Precision | 96.12% |
| Recall | 95.89% |
| F1-Score | 96.01% |
| Optimal K | 5 |
| Training Time | 0.52s |
| Prediction Time | 187.3ms/sample |

**How it works:** Classifies network traffic by finding the K most similar instances in the feature space using Euclidean distance. A lazy learner that stores all training data.

### 2. Decision Tree (DT)
| Metric | Value |
|--------|-------|
| Accuracy | **98.23%** |
| Precision | 98.15% |
| Recall | 97.98% |
| F1-Score | 98.06% |
| Max Depth | 15 |
| Training Time | 12.8s |
| Prediction Time | 2.3ms/sample |

**How it works:** Learns a tree of if-else rules based on feature values. Uses Gini impurity to determine optimal splits. Provides interpretable decision rules and built-in feature importance.

### 3. Support Vector Machine (SVM)
| Metric | Value |
|--------|-------|
| Accuracy | 97.56% |
| Precision | 97.43% |
| Recall | 97.21% |
| F1-Score | 97.32% |
| Kernel | RBF |
| C | 10.0 |
| Training Time | 342.5s |
| Prediction Time | 45.7ms/sample |

**How it works:** Finds the optimal hyperplane that maximizes the margin between classes. Uses the RBF kernel for non-linear decision boundaries in high-dimensional space.

---

## Dataset

### CIC IoT Dataset 2023
- **Source:** Canadian Institute for Cybersecurity / Kaggle
- **Total Samples:** 4,665,394
- **Features:** 33 network flow features
- **Attack Types:** 33 (organized in 7 categories)
- **File Size:** 13.5 GB (PCAP/CSV)
- **Collection Period:** January – March 2023

### Attack Categories
| Category | Attacks | Description |
|----------|---------|-------------|
| **DoS** | 4 | Denial of Service (UDP/SYN/TCP/HTTP Flood) |
| **DDoS** | 12 | Distributed DoS (various flood types, SlowLoris) |
| **Mirai** | 6 | Mirai botnet variants (greeth, greip, udpplain, ack, syn, http) |
| **Recon** | 4 | Reconnaissance (Host Discovery, Port Scan, OS Fingerprint, Ping Sweep) |
| **Web-based** | 2 | Web attacks (XSS, SQL Injection) |
| **Brute Force** | 1 | Brute force attacks |
| **Spoofing** | 2 | Spoofing attacks (ARP, DNS) |

### Key Features
`flow_duration`, `Header_Length`, `Protocol_type`, `Duration`, `Rate`, `Srate`, `Drate`, `fin_flag_number`, `syn_flag_number`, `rst_flag_number`, `psh_flag_number`, `ack_flag_number`, `ece_flag_number`, `cwr_flag_number`, `ack_count`, `syn_count`, `fin_count`, `urg_count`, `rst_count`, `HTTP`, `HTTPS`, `DNS`, `Telnet`, `SMTP`, `SSH`, `IRC`, `TCP`, `UDP`, `DHCP`, `ARP`, `ICMP`, `IPv`, `LLC`

---

## Project Structure

```
nids-cic-iot-2023/
├── index.html                  # Entry HTML file
├── package.json                # Node.js dependencies & scripts
├── vite.config.ts              # Vite build configuration
├── tsconfig.json               # TypeScript configuration
├── README.md                   # This file
├── TESTING.md                  # Unit testing guide
├── DEPLOYMENT.md               # Deployment guide
├── ARCHITECTURE.md             # Architecture documentation
│
├── scripts/
│   ├── run.sh                  # Run the project (dev server)
│   ├── run.bat                 # Windows: Run the project
│   ├── build.sh                # Build for production
│   ├── build.bat               # Windows: Build for production
│   ├── deploy-lan.sh           # Deploy on local network
│   ├── deploy-lan.bat          # Windows: Deploy on local network
│   └── install.sh              # Install all dependencies
│
├── public/                     # Static assets (served as-is)
│
└── src/
    ├── main.tsx                # React entry point
    ├── index.css               # Global styles (Tailwind)
    ├── App.tsx                 # Main application component
    │                           #   ├── Dashboard
    │                           #   ├── DatasetExplorer (with CSV import)
    │                           #   ├── ModelsView
    │                           #   ├── DetectionSimulator
    │                           #   └── CodeView
    │
    ├── data/
    │   └── mockData.ts         # Pre-computed model metrics,
    │                           #   dataset info, sample traffic,
    │                           #   and Python source code strings
    │
    └── utils/
        └── cn.ts               # Tailwind class merge utility
```

---

## Quick Start

### Prerequisites
- **Node.js** 18+ and npm
- **Python** 3.8+ (for ML training pipeline)

### 1. Clone & Install

```bash
# Clone the repository
git clone <repository-url>
cd nids-cic-iot-2023

# Install Node.js dependencies
npm install
```

### 2. Run Development Server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### 3. Build for Production

```bash
npm run build
```

The built files will be in `dist/`.

### 4. Preview Production Build

```bash
npm run preview
```

### Or use the provided scripts:

```bash
# Linux/macOS
chmod +x scripts/*.sh
./scripts/install.sh       # Install dependencies
./scripts/run.sh           # Start dev server
./scripts/build.sh         # Build for production
./scripts/deploy-lan.sh    # Deploy on LAN

# Windows
scripts\run.bat            # Start dev server
scripts\build.bat          # Build for production
scripts\deploy-lan.bat     # Deploy on LAN
```

---

## Development

### Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server with HMR |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run ESLint (if configured) |

### Technology Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 18 |
| Build Tool | Vite 5 |
| Language | TypeScript 5 |
| Styling | Tailwind CSS 3 |
| Charts | Recharts 2 |
| Icons | Lucide React |
| ML (Python) | scikit-learn, NumPy, Pandas |
| Visualization (Python) | Matplotlib, Seaborn |

---

## Python Training Pipeline

The Python code for training the ML models is embedded in the web app under the **Python Code** tab. To run it locally:

### 1. Install Python Dependencies

```bash
pip install numpy pandas scikit-learn matplotlib seaborn
```

### 2. Download the Dataset

```bash
# Option A: Kaggle CLI
kaggle datasets download -d mohamedamineferrag/cic-iot-dataset-2023
unzip cic-iot-dataset-2023.zip

# Option B: Manual download from Kaggle
# Visit: https://www.kaggle.com/datasets/mohamedamineferrag/cic-iot-dataset-2023
```

### 3. Run the Training Script

```bash
# Copy the Python code from the "Python Code" tab in the web app
# Save it as nids_cic_iot_2023.py
python nids_cic_iot_2023.py
```

The script will:
1. Load and preprocess the CIC IoT 2023 dataset
2. Train KNN (with optimal K search via cross-validation)
3. Train Decision Tree (max_depth=15)
4. Train SVM (RBF kernel, C=10, gamma=0.1)
5. Print classification reports and confusion matrices
6. Generate and save visualizations

---

## Testing

See [TESTING.md](./TESTING.md) for comprehensive unit testing guide covering:
- Component testing strategy
- Data layer testing
- CSV parser testing
- ML model validation testing
- Integration testing
- E2E testing

---

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for deployment instructions covering:
- Static hosting (Netlify, Vercel, GitHub Pages)
- Docker deployment
- LAN deployment
- Production server setup (Nginx, Apache)
- CI/CD pipelines

---

## Architecture

See [ARCHITECTURE.md](./ARCHITECTURE.md) for detailed architecture documentation covering:
- System architecture diagram
- Component hierarchy
- Data flow
- State management
- Build pipeline
- ML pipeline architecture

---

## Screenshots

| Section | Description |
|---------|-------------|
| Dashboard | Overview with charts, metrics, and key findings |
| Dataset Explorer | CIC IoT 2023 info + CSV import with analysis |
| ML Models | Interactive comparison of KNN, DT, SVM |
| Live Detection | Real-time packet classification simulator |
| Python Code | Complete training scripts with copy support |

---

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## License

This project is for educational and research purposes. The CIC IoT 2023 dataset is provided by the Canadian Institute for Cybersecurity and is subject to their terms of use.

---

## Acknowledgments

- **Canadian Institute for Cybersecurity** for the CIC IoT 2023 dataset
- **Kaggle** for dataset hosting
- **scikit-learn** community for ML algorithms
- **React** and **Vite** communities for the web framework

---

## Contact

For questions or issues, please open a GitHub issue.
