# 🗳️ Election Board User Manual

Welcome to the **Election Board**, a high-fidelity, interactive geospatial visualization tool designed for tracking and projecting U.S. National Election results. This manual provides a comprehensive guide to the features and operation of the platform.

---

## 🗺️ 1. Interactive Maps

The platform features two primary visualization modes to analyze electoral data.

### **Geographic Choropleth**
The traditional map view representing the actual physical geography of the United States.
*   **Best For:** Visualizing regional trends and territorial gains.
*   **Interaction:** Click any state to cycle through its projected winner (Uncalled → Democrat → Republican).
*   **Split States:** Maine (ME) and Nebraska (NE) feature interactive dots for their congressional district-level electoral votes.

### **Electoral Cartogram (Tile Map)**
A scaled tile grid where every state is represented by an equal-sized tile.
*   **Best For:** Preventing large-acreage, low-population states (e.g., Montana, Alaska) from visually dominating the projection. It provides a more accurate representation of "power" in the Electoral College.
*   **Interaction:** Similar to the Geographic view, click tiles to flip projections.

---

## ⚡ 2. Dynamic Scenario Modeling ("What-If")

The core of the platform is the "What-If" engine, allowing you to simulate outcomes in real-time.

1.  **Manual Overrides:** Simply click/tap any state on the map or the "Flip" button in the Race List to change a winner.
2.  **Live Tallies:** The cumulative Electoral College (or Senate/House) scoreboard updates instantly with every click.
3.  **Visual Indicators:**
    *   **Blue:** Democratic Projection
    *   **Red:** Republican Projection
    *   **Yellow:** Toss-up
    *   **Neutral/Gray:** Uncalled / No Data

---

## 📝 3. Scenario Management & Shorthand

The Election Board supports a powerful, readable **Shorthand Syntax** for importing and exporting entire election scenarios.

### **Shorthand Example**
```text
MODE: electoral
TITLE: The Rust Belt Hold
NOTES: Democrats sweep the blue wall.

D: PA MI WI NY CA
R: TX FL OH
TOSSUP: AZ NV
SET GA = R projected
```

### **Scenario Tools**
Navigate to the **Scenario Tools** panel in the sidebar to:
*   **Import:** Paste shorthand text or JSON into the draft area and click "Apply (Merge)" or "Apply (Overwrite)".
*   **Export:** Click "Copy Shorthand" or "Download JSON" to share your projection with others.
*   **Validate:** The system performs a clinical audit of your input, highlighting unknown IDs or conflicting data.

---

## 📱 4. PWA & Offline Usage

This application is a **Progressive Web App (PWA)** designed to work reliably in "low-information" environments.

*   **Offline Ready:** All map data, logic, and your current state are stored locally. The app will function perfectly without an internet connection once cached.
*   **Installation:** On supported browsers (Chrome, Edge, Safari), click the "Install App" banner to add the Election Board to your home screen or dock for a native-like experience.
*   **Persistence:** Your data is automatically saved to local storage. Refreshing the browser or closing the app will not lose your work.

---

## 🛠️ 5. Tips & Advanced Features

*   **Filter & Search:** Use the filter bar to isolate "Toss-up" states or search for specific districts in House mode.
*   **Presentation Mode:** Toggle the "TV" icon in the top bar to hide controls and focus entirely on the map and tallies—ideal for live streams or presentations.
*   **Theme Toggle:** Use the Moon/Sun icon to switch between Light and Dark modes. Dark mode is optimized for high-contrast viewing.
*   **Global Reset:** Click the "Reset" icon in the Map header or Sidebar to return all states to their base projection.

---

*This tool is designed for clinical, non-partisan analysis. All data projections are generated based on user input or imported scenarios.*
