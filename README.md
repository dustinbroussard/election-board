# 🗳️ Election Board

A high-fidelity, interactive geospatial visualization platform for U.S. National Election tracking and projection modeling.

![Project Status](https://img.shields.io/badge/Status-Clinical--Grade-blue?style=for-the-badge)
![Tech Stack](https://img.shields.io/badge/Stack-React_|_TS_|_D3-red?style=for-the-badge)

## 🚀 Overview

The **Election Board** is a professional-grade tool designed for analysts, journalists, and enthusiasts to model election outcomes in real-time. It transitions from static reporting to a dynamic "What-If" engine, featuring geographic choropleths, electoral cartograms, and a robust shorthand system for scenario sharing.

### **Key Features**
*   **Geospatial Engine:** Toggle between Geographic US Maps and Scaled Tile Cartograms (preventing land-area bias).
*   **Dynamic Modeling:** Click-to-flip state projections with real-time Electoral College tally synchronization.
*   **Shorthand Parser:** Industry-standard shorthand syntax support for lightning-fast scenario entry and export.
*   **PWA / Offline-First:** Fully functional without an internet connection. Installable on desktop and mobile.
*   **Premium UI:** Modern HSL-based design system with glassmorphic depth, dark mode, and smooth D3 transitions.
*   **Multi-Mode:** Full support for Electoral College, Senate, and House of Representatives projections.

---

## 🛠️ Tech Stack

*   **Core:** [React 18](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
*   **Visualization:** [D3.js](https://d3js.org/) + [TopoJSON](https://github.com/topojson/topojson)
*   **Styling:** Vanilla CSS (Custom HSL Token System)
*   **Icons:** [Lucide React](https://lucide.dev/)
*   **Build Tool:** [Vite 8](https://vitejs.dev/)
*   **Persistence:** Service Workers (PWA) + LocalStorage

---

## 🏗️ Development Setup

### **Prerequisites**
*   Node.js (v18+)
*   npm

### **Installation**
1.  **Clone the repository:**
    ```bash
    git clone https://github.com/user/election-board.git
    cd election-board
    ```
2.  **Install dependencies:**
    ```bash
    npm install
    ```
3.  **Start development server:**
    ```bash
    npm run dev
    ```

---

## 📖 Documentation

*   **[User Manual](./User_Manual.md):** Detailed guide on features, map controls, and scenario modeling.
*   **[Technical Audit](./post_action_report.md):** Summary of architectural refactoring and performance optimizations.

---

## ⚖️ Non-Partisan & Authoritative

The Election Board is designed as a neutral analysis tool. All visualizations and tallies are driven by the data provided by the user or imported via canonical scenario files.

---

*Built with clinical precision for the next generation of election analysis.*
# election-board
