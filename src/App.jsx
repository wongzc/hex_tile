import React, { useState } from "react";

const TILE_SIZE = 40;
const ROWS = 10;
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
    <div>
      <h2>Hex Tile Pattern Editor</h2>

      <div
        style={{
          display: "flex",
          gap: "20px",
        }}
      >

        <div style={{ minWidth: "450px" }}>

          <h3>Corner circles</h3>
          {cornerRadii.map((r, i) => (
            <div key={`corner-slider-${i}`}>
              Corner {i + 1} radius: {r}

              <input
                type="range"
                min="0"
                max="50"
                value={r}
                onChange={(e) => updateCornerRadius(i, e.target.value)}
              />

              <input
                type="number"
                value={r}
                onChange={(e) => updateCornerRadius(i, e.target.value)}
                style={{ width: 70, marginLeft: 8 }}
              />
            </div>
          ))}

          <h3>Edge circles radius</h3>
          {edgeRadii.map((r, i) => (
            <div key={`edge-radius-${i}`}>
              Edge {i + 1} radius: {r}

              <input
                type="range"
                min="0"
                max="50"
                value={r}
                onChange={(e) => updateEdgeRadius(i, e.target.value)}
              />

              <input
                type="number"
                value={r}
                onChange={(e) => updateEdgeRadius(i, e.target.value)}
                style={{ width: 70, marginLeft: 8 }}
              />
            </div>
          ))}

          <h3>Edge circle offset</h3>
          {edgeOffsets.map((v, i) => (
            <div key={`edge-offset-${i}`}>
              Edge {i + 1} offset: {v}

              <input
                type="range"
                min="-40"
                max="40"
                value={v}
                onChange={(e) => updateEdgeOffset(i, e.target.value)}
              />

              <input
                type="number"
                value={v}
                onChange={(e) => updateEdgeOffset(i, e.target.value)}
                style={{ width: 70, marginLeft: 8 }}
              />
            </div>
          ))}
          <button onClick={randomizeRotations}>
            Randomize Rotations
          </button>
        </div>
        <div style={{paddingTop: 60}}>
          <svg width={width} height={height}>
            {tiles.map((tile) => {
              const row = Math.floor(tile.id / COLS);
              const col = tile.id % COLS;

              const x = row * TILE_SIZE * Math.sqrt(3) +
                (col % 2 === 1 ? (TILE_SIZE * Math.sqrt(3)) / 2 : 0) +
                TILE_SIZE;
              const y = col * TILE_SIZE * 1.5 + TILE_SIZE;


              return (
                <HexTile
                  key={tile.id}
                  x={x}
                  y={y}
                  size={TILE_SIZE}
                  rotation={tile.rotation}
                  cornerRadii={cornerRadii}
                  edgeRadii={edgeRadii}
                  onClick={() => rotateTile(tile.id)}
                  edgeOffsets={edgeOffsets}
                />
              );
            })}
          </svg>
        </div>
      </div>
    </div>
  );
}