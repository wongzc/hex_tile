import React, { useState } from "react";
import "./App.css";

const TILE_SIZE = 40;
const ROWS = 15;
const COLS = 10;

function getHexPoints(size) {
  const points = [];

  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 180) * (60 * i - 30);
    points.push({
      x: size * Math.cos(angle),
      y: size * Math.sin(angle),
    });
  }

  return points;
}

function RingCircle({ cx, cy, r }) {
  return (
    <>
      {/* outer black */}
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke="black"
        strokeWidth="6"
      />

      {/* white gap */}
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke="white"
        strokeWidth="4"
      />

      {/* inner black */}
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke="black"
        strokeWidth="2"
      />
    </>
  );
}

function HexTile({ x, y, size, rotation, cornerRadii, edgeRadii, edgeOffsets, onClick }) {
  const points = getHexPoints(size);
  const pointString = points.map((p) => `${p.x},${p.y}`).join(" ");

  const edgeCenters = points.map((p, i) => {
    const next = points[(i + 1) % 6];

    const mx = (p.x + next.x) / 2;
    const my = (p.y + next.y) / 2;

    let nx = mx;
    let ny = my;

    const len = Math.sqrt(nx * nx + ny * ny);

    nx /= len;
    ny /= len;

    return {
      x: mx + nx * edgeOffsets[i],
      y: my + ny * edgeOffsets[i],
    };
  });

  const clipId = `clip-${x}-${y}`;

  return (
    <g transform={`translate(${x}, ${y})`} onClick={onClick} style={{ cursor: "pointer" }}>
      <defs>
        <clipPath id={clipId}>
          <polygon points={pointString} />
        </clipPath>
      </defs>

      <g transform={`rotate(${rotation})`} clipPath={`url(#${clipId})`}>
        <polygon points={pointString} fill="#f8f8f8" stroke="#bebdbd" strokeWidth="1" />

        {points.map((p, i) => (
          <RingCircle
            cx={p.x}
            cy={p.y}
            r={cornerRadii[i]}
          />
        ))}

        {edgeCenters.map((p, i) => (
          <RingCircle
            cx={p.x}
            cy={p.y}
            r={edgeRadii[i]}
          />
        ))}
      </g>

      <polygon points={pointString} fill="none" stroke="#222" strokeWidth="1" />
    </g>
  );
}

export default function App() {
  const [cornerRadii, setCornerRadii] = useState([20, 0, 0, 0, 0, 0]);
  const [edgeRadii, setEdgeRadii] = useState([0, 0, 60, 60, 0, 0]);
  const [edgeOffsets, setEdgeOffsets] = useState([0, 0, 35, 35, 0, 0]);

  const [tiles, setTiles] = useState(
    Array.from({ length: ROWS * COLS }, (_, i) => ({
      id: i,
      rotation: 0,
    }))
  );

  function rotateTile(id) {
    setTiles((prev) =>
      prev.map((tile) =>
        tile.id === id
          ? { ...tile, rotation: (tile.rotation + 60) % 360 }
          : tile
      )
    );
  }

  function updateCornerRadius(index, value) {
    setCornerRadii((prev) => {
      const next = [...prev];
      next[index] = Number(value);
      return next;
    });
  }

  function updateEdgeRadius(index, value) {
    setEdgeRadii((prev) => {
      const next = [...prev];
      next[index] = Number(value);
      return next;
    });
  }

  function updateEdgeOffset(index, value) {
    setEdgeOffsets((prev) => {
      const next = [...prev];
      next[index] = Number(value);
      return next;
    });
  }

  function randomizeRotations() {
    setTiles((prev) =>
      prev.map((tile) => ({
        ...tile,
        rotation: Math.floor(Math.random() * 6) * 60,
      }))
    );
  }

  const width = COLS * TILE_SIZE * 1.75;
  const height = ROWS * TILE_SIZE * 1.55;

  return (
    <div className="app-shell">
      <header className="hero-panel">
        <div>
          <p className="eyebrow">Hex Tile Pattern Editor</p>

        </div>

        <div className="hero-stats">
          <div>
            <span>Grid</span>
            <strong>{ROWS} × {COLS}</strong>
          </div>
          <div>
            <span>Tile size</span>
            <strong>{TILE_SIZE}px</strong>
          </div>
          <div>
            <span>Tiles</span>
            <strong>{tiles.length}</strong>
          </div>
        </div>
      </header>

      <main className="editor-grid">
        <section className="panel controls-panel">
          <div className="panel-header">
            <h2>Controls</h2>
            <p>Adjust the shape parameters below and watch the preview update instantly.</p>
          </div>

          <div className="control-block">
            <h3>Corner circles</h3>
            {cornerRadii.map((r, i) => (
              <label key={`corner-slider-${i}`} className="control-row">
                <span>Corner {i + 1}</span>
                <div className="range-group">
                  <input
                    className="slider"
                    type="range"
                    min="0"
                    max="60"
                    value={r}
                    onChange={(e) => updateCornerRadius(i, e.target.value)}
                  />
                  <input
                    className="number-input"
                    type="number"
                    min="0"
                    max="60"
                    value={r}
                    onChange={(e) => updateCornerRadius(i, e.target.value)}
                  />
                </div>
              </label>
            ))}
          </div>

          <div className="control-block">
            <h3>Edge radius</h3>
            {edgeRadii.map((r, i) => (
              <label key={`edge-radius-${i}`} className="control-row">
                <span>Edge {i + 1}</span>
                <div className="range-group">
                  <input
                    className="slider"
                    type="range"
                    min="0"
                    max="60"
                    value={r}
                    onChange={(e) => updateEdgeRadius(i, e.target.value)}
                  />
                  <input
                    className="number-input"
                    type="number"
                    min="0"
                    max="60"
                    value={r}
                    onChange={(e) => updateEdgeRadius(i, e.target.value)}
                  />
                </div>
              </label>
            ))}
          </div>

          <div className="control-block">
            <h3>Edge offset</h3>
            {edgeOffsets.map((v, i) => (
              <label key={`edge-offset-${i}`} className="control-row">
                <span>Edge {i + 1}</span>
                <div className="range-group">
                  <input
                    className="slider"
                    type="range"
                    min="-40"
                    max="40"
                    value={v}
                    onChange={(e) => updateEdgeOffset(i, e.target.value)}
                  />
                  <input
                    className="number-input"
                    type="number"
                    min="-40"
                    max="40"
                    value={v}
                    onChange={(e) => updateEdgeOffset(i, e.target.value)}
                  />
                </div>
              </label>
            ))}
          </div>

        </section>

        <section className="panel canvas-panel">
          <div className="panel-header preview-header">
            <div>
              <h2>Live preview</h2>
              <p>Click tiles or change sliders to build complex patterns in real time.</p>
            </div>
            <button className="action-button preview-button" onClick={randomizeRotations}>
              Randomize rotations
            </button>
          </div>

          <div className="canvas-wrap">
            <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMidYMid meet" className="tile-canvas">
              {tiles.map((tile) => {
                const row = Math.floor(tile.id / COLS);
                const col = tile.id % COLS;
                const x = col * TILE_SIZE * Math.sqrt(3) + (row % 2 === 1 ? (TILE_SIZE * Math.sqrt(3)) / 2 : 0) + TILE_SIZE;
                const y = row * TILE_SIZE * 1.5 + TILE_SIZE;

                return (
                  <HexTile
                    key={tile.id}
                    x={x}
                    y={y}
                    size={TILE_SIZE}
                    rotation={tile.rotation}
                    cornerRadii={cornerRadii}
                    edgeRadii={edgeRadii}
                    edgeOffsets={edgeOffsets}
                    onClick={() => rotateTile(tile.id)}
                  />
                );
              })}
            </svg>
          </div>
        </section>
      </main>
    </div>
  );
}