# Banao Premium Browser-Based Coding Sandbox Platform

A high-performance, dark-themed, futuristic browser-based IDE and coding sandbox platform built for developer assessments, coding interviews, and sandbox playgrounds. Comparable to **Replit**, **StackBlitz**, and **VS Code Web**.

---

## 🚀 Key Features

1. **Futuristic Landing Page**: Glowing backdrop grids, typing simulators, animations, and high-impact CTA.
2. **Developer Dashboard**: Sandbox templates selection (React, Node, Vanilla HTML), analytics tracking stats, and projects listing.
3. **Workspace Editor**: Full-featured IDE layout with Collapsible explorer sidebar, Monaco Code Editor, resizable console logs, and preview frames.
4. **Nested File Explorer**: Tree structure filesystem with inline file/folder additions, deletions, renames, and extension-based visual icons.
5. **Dynamic Sandbox Previews**: 
   - **HTML/CSS/JS**: Auto compiled and run in browser.
   - **React/TSX**: Real-time transpilation on-the-fly using CDN libraries and Babel-standalone in the iframe.
   - **Node/Express API**: Simulated API client testing utility.
6. **Console Terminal Panel**: Intercepts console logs from the iframe and provides manual commands like `npm install <pkg>`, `ls`, and `clear`.
7. **Real-time Collaboration**: Multi-user cursors tracking, presence avatars, and co-typing updates using Socket.io.
8. **AI Assistant Panel**: Explain, Fix, Optimize, or Generate code templates instantly with simulated stream flows.
9. **Persistence Layer**: Automatic debounced updates to MongoDB with an automatic local JSON file-based database fallback if offline.

---

## 🏛️ System Architecture

```mermaid
graph TD
    subgraph Client (Browser UI)
        A[React App App.tsx]
        B[Monaco Editor]
        C[File Explorer Tree]
        D[Preview iframe compiler]
        E[AI Assistant Panel]
        F[Command Palette]
    end

    subgraph Backend Server (Express + Socket.io)
        G[REST API Endpoints]
        H[Socket.io Collab Sync]
        I[db.js Connector Adapter]
    end

    subgraph Persistence Layer
        J[(MongoDB Cluster)]
        K[(Local projects_db.json fallback)]
    end

    A --> B
    A --> C
    A --> D
    A --> E
    A --> F
    
    A <-->|REST API| G
    B <-->|Websocket events| H
    
    G --> I
    H --> I
    
    I -->|Main| J
    I -->|Fallback| K
```

---

## 🛠️ Setup & Running Guide

### Prerequisites
- Node.js (v18 or above recommended)
- npm or yarn
- MongoDB (optional, server will auto-fallback to local JSON database if offline)

### Step 1: Run the Backend Server
1. Navigate to the backend directory:
   ```bash
   cd browser-sandbox/backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the server (runs on `http://localhost:5000`):
   ```bash
   npm run dev
   ```

### Step 2: Run the React Frontend
1. Open a new terminal tab and navigate to the frontend directory:
   ```bash
   cd browser-sandbox/frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server (runs on `http://localhost:5173`):
   ```bash
   npm run dev
   ```
4. Open your browser and head to `http://localhost:5173`.

---

## 💡 Video Walkthrough Preparation

### 1. Architectural Decisions & Tech Choices
- **Monaco Editor**: Powering the core code editor because it provides the exact engine behind VS Code, giving candidates rich autocomplete, auto-indentation, and visual error squiggles out of the box.
- **Babel Standalone compiler inside iframe**: Chosen over heavy server-side node compiling container setups. Compiling React components locally using UMD scripts and Babel standalone inside the sandboxed iframe provides sub-100ms hot reload compile speeds, eliminating server container cold starts entirely.
- **MongoDB + local JSON Adapter**: Allows immediate, frictionless execution for evaluators (zero database configuration needed) while offering enterprise-ready MongoDB scalability when deployed.
- **Socket.io**: Used for bidirectional collaboration message-passing, syncing cursor coordinates and keystroke diffs immediately.

### 2. AI Acceleration vs. Manual Reasoning
- **AI Acceleration**: AI tools accelerated constructing component styling tokens, writing visual layouts, and creating glowing tailwind designs.
- **Manual Reasoning**: Required manual engineering logic for mapping flat path maps (like `{'src/App.tsx': {content: '...'}}`) to virtual tree node coordinates for nested recursive rendering, bridging console streams from inside iframe targets to the host console panel, and debouncing database updates during fast typing sessions.

### 3. Technical Tradeoffs & Known Limitations
- **Browser Execution Sandbox**: Since compilation runs inside browser client margins, npm package installations are simulated in the workspace. While users can install packages and use mock dependencies, full Node.js module resolution is handled at a mocked virtual layer rather than executing native C++ binaries.
- **CRDT Sync vs. Keyframes Sync**: Instead of complex CRDT documents (like Yjs), we use custom socket event broadcasts. It is extremely fast for assessments but could trigger write-conflicts if two users type in the exact same index coordinate simultaneously.

---

## 📦 Deployment Instructions

1. **Backend Deploy**: Deploy the backend folder to Render, Heroku, or Fly.io. Configure your `MONGODB_URI` environment variable inside your deployment dashboard.
2. **Frontend Deploy**: Deploy the frontend folder to Vercel, Netlify, or AWS Amplify. Make sure to update the `BACKEND_URL` in `WorkspaceContext.tsx` if you deploy the backend to a public URL.
