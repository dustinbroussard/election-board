# 🗳️ Election Board User Manual

Welcome to the **Election Board**, a high-fidelity, interactive geospatial visualization tool designed for tracking and projecting U.S. National Election results. This manual provides a comprehensive guide to the features, map interfaces, and advanced scenario modeling operations of the platform.

---

## 🗺️ 1. Interactive Maps

The platform features two primary visualization modes to analyze electoral data.

### **Geographic Choropleth**
The traditional map view representing the actual physical geography of the United States.
*   **Best For:** Visualizing regional trends, territorial gains, and geographical shifts.
*   **Interaction:** Click any state to cycle through its projected winner (Uncalled → Democrat → Republican).
*   **Split States:** Maine (ME) and Nebraska (NE) feature interactive circles representing district-level electoral votes.
*   **Senate Mode:** Displays two side-by-side interactive dots representing Seat 1 and Seat 2 inside each state boundary. Clicking a state or its dots cycles projections for each seat.
*   **House Mode:** States are automatically colored by their projected district delegation majority (e.g., D-majority, R-majority, or Toss-up). Clicking a state cycles its first district.

### **Electoral Cartogram (Tile Map)**
A scaled tile grid where every state is represented by an equal-sized tile.
*   **Best For:** Preventing large-acreage, low-population states (e.g., Montana, Alaska) from visually dominating the projection. It provides a more accurate representation of "power" in the Electoral College, Senate representation, or House delegation breakdown.
*   **State Tile Stats:** Dynamically displays the number of Electoral Votes (in EC mode) or total seats (in Senate/House modes) in each tile.
*   **Districts / Sub-seats:** Multi-seat states feature interactive district/sub-seat dots in a scroll-safe, wrapped grid layout at the bottom of the state tile. Click dots directly to toggle them, or click the tile to toggle the primary seat.

---

## ⚡ 2. Dynamic Scenario Modeling ("What-If")

The core of the platform is the "What-If" engine, allowing you to simulate outcomes in real-time.

1.  **Manual Overrides:** Simply click/tap any state on the map or click the "Flip" button in the Race List to change a winner.
2.  **Live Tallies:** The cumulative Electoral College (or Senate/House) scoreboard updates instantly with every click.
3.  **Visual Indicators (Consistency across both Maps & List):**
    *   **Blue:** Democratic Projection
    *   **Red:** Republican Projection
    *   **Yellow:** Toss-up
    *   **Neutral/Gray:** Uncalled / No Data

---

## 📝 3. Scenario Import & Export Guide (Detailed)

The Election Board supports two powerful methods for sharing and backing up election projections: **Shorthand Text Syntax** and **JSON Structured Files**.

### 💻 A. Step-by-Step UI Operations

#### **How to Export Your Projection**
1.  Navigate to the **Scenario Tools** panel in the right sidebar.
2.  Your current board's state is serialized automatically in real-time.
3.  Choose one of three export formats:
    *   **Share URL:** Click **Copy Share URL**. This encodes your exact projection into a compressed URL that you can send to anyone. When loaded, it automatically imports your projection.
    *   **Shorthand Text:** Select and copy the text inside the **Shorthand Export** text box, or click **Copy Shorthand**.
    *   **JSON File:** Click **Download JSON** to save a structured configuration file (.json) to your local drive.

#### **How to Import a Scenario**
1.  Obtain a shorthand string or a JSON configuration.
2.  Navigate to **Scenario Tools** -> **Scenario Draft Box** (the large text area in the sidebar).
3.  Paste the shorthand text or JSON content directly into the box.
4.  Choose one of three actions:
    *   **Validate:** Audits the pasted scenario without altering your board. Any errors, warnings, or format recognitions are listed below the box.
    *   **Apply (Merge):** Merges the pasted scenario into your current session. Existing projections not mentioned in the imported text are **preserved**.
    *   **Apply (Overwrite):** Clears the board and applies the pasted scenario fresh. Unmentioned states/seats are reset to their base **uncalled** status.

---

### ✍️ B. Shorthand Syntax Specification

The shorthand parser reads line-by-line. Leading and trailing whitespaces are cleaned, and comments starting with `#` are ignored.

#### **1. Metadata Headers**
Include metadata at the very top of your shorthand file to customize your projection:
*   `MODE: <electoral | senate | house>` *(Crucial: Tells the parser how to read the IDs)*
*   `TITLE: <Name of Scenario>` *(e.g., "The Blue Wall Holds")*
*   `NOTES: <Description>` *(e.g., "Democrats sweep PA, MI, WI")*
*   `SOURCE: <Author or Link>`
*   `CREATED: <Timestamp>`

#### **2. List Declarations (Batch Projections)**
Apply projections to multiple states or districts at once by declaring a winner or status, followed by a colon and a space-separated list of IDs:
*   `D: <ID1> <ID2> ...` *(Sets winner to Democrat, status to called)*
*   `R: <ID1> <ID2> ...` *(Sets winner to Republican, status to called)*
*   `TOSSUP: <ID1> <ID2> ...` *(Sets winner to null, status to tossup)*
*   `UNCALLED: <ID1> <ID2> ...` *(Sets winner to null, status to uncalled)*
*   `PROJECTED: <ID1> <ID2> ...` *(Changes status to projected for already assigned winners)*
*   `CALLED: <ID1> <ID2> ...` *(Changes status to called for already assigned winners)*

#### **3. Inline Commands (`SET` Overrides)**
To make granular overrides, use the `SET` keyword:
`SET <Race ID> = <Winner> [Status]`
*   **Winner options:** `D` (Democrat), `R` (Republican), `TOSSUP` / `NONE` (Uncalled)
*   **Status options:** `uncalled`, `tossup`, `projected`, `called` (default is `called` if omitted)

*Examples:*
*   `SET PA = D projected`
*   `SET TX-S1 = R called`
*   `SET FL-04 = D projected`
*   `SET AZ = TOSSUP`

---

### 🆔 C. Supported Race ID Formats

The parser translates geographic names and codes automatically. Ensure you use correct IDs for each mode:

| Mode | Format | Description | Examples |
| :--- | :--- | :--- | :--- |
| **Electoral College** | `ST` or `ST-District` | State postal codes or split district codes | `PA`, `ME-1`, `ME-2`, `ME-AL`, `NE-2` |
| **Senate** | `ST-S1` or `ST-S2` | Specific Senate seats per state | `TX-S1`, `GA-S2`, `AZ-S1` |
| **House** | `ST-District` | Two-digit district numbers or At-Large | `CA-13`, `NY-04`, `AK-AL`, `DE-AL` |

---

### 🐞 D. Auditing and Troubleshooting Errors

When you paste and validate a scenario, the **Validation & Auditing Engine** performs a static check and reports two kinds of issues:

#### **🔴 Errors (Will prevent applying the scenario)**
Errors occur when the shorthand has structural syntax failures or impossible states.
*   **"Unknown race ID: [ID]"**: You pasted an ID not recognized in the active mode (e.g., using `PA-S1` in `electoral` mode).
*   **"Conflicting winner assignments for [ID]"**: You assigned two different winners in the same scenario (e.g., `D: PA` and `R: PA` on different lines).
*   **"[ID] cannot be [Status] without a winner"**: You assigned `projected` or `called` to a state but did not declare a winner.
*   **"[ID] winner assignments must be projected or called"**: You assigned a winner (`D` or `R`) but set the status to `tossup` or `uncalled`.

#### **🟡 Warnings (Will not prevent applying, but indicate issues)**
Warnings are soft anomalies where the input is structurally valid but may have unintended side-effects.
*   **"winner/status declared more than once"**: The state/district was declared twice with identical values (harmless duplicate).
*   **"Scenario mode [ModeA] differs from current mode [ModeB]"**: Applying this scenario will switch the active chamber (e.g., loading a House scenario while browsing the Senate map).
*   **"status changed from [StatusA] to [StatusB]"**: You adjusted a state's status later in the script.

---

### 📂 E. Real-world Shorthand Examples

#### **Electoral College Scenario**
```text
MODE: electoral
TITLE: Swing State Sweep
NOTES: Democratic sweep of the core battlegrounds.

D: PA MI WI GA NV
R: NC TX FL OH IA
TOSSUP: AZ
SET NE-2 = D projected
```

#### **Senate Projection Scenario**
```text
MODE: senate
TITLE: GOP Senate Majority
NOTES: Republicans flip key seats to secure a 52-seat majority.

D: CA-S1 NY-S1 MA-S1 PA-S1
R: TX-S1 FL-S1 MT-S1 OH-S1 WV-S1
SET MT-S2 = R projected
SET OH-S2 = R called
```

---

## 📱 4. PWA & Offline Usage

This application is a **Progressive Web App (PWA)** designed to work reliably in "low-information" or remote environments.

*   **Offline Ready:** All map data, logic, and your current projections are stored locally in browser sandbox storage. The app functions perfectly without an internet connection.
*   **Installation:** Click the **Install App** banner in the top portion of the screen to add the Election Board to your home screen or desktop dock for a borderless, native app experience.
*   **Auto-Save Persistence:** All state shifts are backed up locally. Refreshing the browser, closing the tab, or system restarts will not lose your session data.

---

## 🛠️ 5. Tips & Advanced Features

*   **Filter & Search:** Use the search inputs to isolate specific congressional districts (e.g., "CA-") or filter races down to "Toss-up" only.
*   **Presentation Mode:** Click **Presentation** (the Eye icon) in the topbar to hide the editing panels and sidebar. This gives you a clean screen ideal for screen-sharing, television displays, or projection screens.
    *   *To Exit Presentation Mode:* Press the **Escape** key on your keyboard, or click the **Exit Presentation** floating action button at the bottom-right corner.
*   **Theme Toggle:** Switch between Light and Dark modes. Dark mode is optimized for high-contrast viewing and low-light environments.
*   **Global Reset:** Click **Reset All** to return all states in all modes to their default starting baseline.
