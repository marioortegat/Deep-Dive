# Deep Dive — Multi-Head Attention Explorer

An interactive 3D visualization of the **Transformer Multi-Head Attention** mechanism built with React, Three.js, and custom GLSL shaders.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue)
![Vite](https://img.shields.io/badge/Vite-7.x-646CFF)

---

## 🎯 Overview

This project provides a real-time, interactive 3D representation of how **Scaled Dot-Product Attention** works inside a Transformer model. Users can explore individual attention heads, adjust the softmax temperature, and observe how attention weights flow between tokens.

## 🏗️ Architecture

```
src/
├── components/
│   ├── canvas/              # Three.js / R3F components
│   │   ├── TokenNode.tsx    # 3D token mesh (icosahedron + glow)
│   │   ├── AttentionBeam.tsx # GLSL shader animated beams
│   │   ├── AttentionHead.tsx # Beam group per head
│   │   ├── TransformerScene.tsx # Main Canvas composition
│   │   └── index.ts         # Barrel exports
│   └── ui/                  # 2D overlay components
│       ├── Header.tsx       # Title + formula badge
│       ├── ControlPanel.tsx # Temperature & head controls
│       └── InfoPanel.tsx    # Weight inspector
├── hooks/
│   ├── useAttentionWeights.ts  # Softmax math engine
│   └── useTokenData.ts        # Token layout generator
├── styles/
│   └── globals.css          # Tailwind + cyberpunk theme
├── App.tsx                  # Root composition
└── main.tsx                 # Entry point
```

## 🧮 Mathematical Approach

### Scaled Dot-Product Attention

```
Attention(Q, K, V) = softmax(Q · Kᵀ / √d_k) · V
```

| Symbol | Description |
|--------|-------------|
| **Q** | Query matrix — what each token is looking for |
| **K** | Key matrix — what each token offers |
| **V** | Value matrix — the content that gets aggregated |
| **d_k** | Dimension of key vectors (= d_model / num_heads) |
| **τ** | Temperature — controls sharpness of attention distribution |

### Multi-Head Mechanism

The model runs `h` parallel attention heads, each with independent Q, K, V projections. This allows the model to attend to information from different representation subspaces simultaneously:

```
MultiHead(Q, K, V) = Concat(head_1, ..., head_h) · W^O
where head_i = Attention(Q·W_i^Q, K·W_i^K, V·W_i^V)
```

### Temperature Control

The temperature parameter `τ` scales the logits before softmax:

- **τ → 0**: Attention becomes a hard argmax (one token dominates)
- **τ = 1**: Standard attention
- **τ → ∞**: Uniform distribution (all tokens equally weighted)

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## 🎮 Interactions

| Action | Effect |
|--------|--------|
| **Hover** a token | Shows attention weights from that token |
| **Click** a token | Locks the attention view |
| **Temperature slider** | Adjusts softmax sharpness |
| **Head buttons** | Switches active attention head |
| **Eye toggle** | Shows/hides individual heads |
| **Orbit** (drag) | Rotates the camera around the scene |
| **Scroll** | Zooms in/out |

## 🛠️ Tech Stack

- **React 19** + **TypeScript** (strict mode)
- **Vite 7** — fast HMR dev server
- **Three.js** + **@react-three/fiber** — 3D rendering
- **@react-three/drei** — utility helpers (OrbitControls, Stars, Html, Float)
- **Custom GLSL shaders** — animated attention beams with additive blending
- **Framer Motion** — UI panel animations
- **Lucide React** — icon library
- **Tailwind CSS 4** — utility-first styling with cyberpunk theme

## 📄 License

MIT © Mario Ortega
