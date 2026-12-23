// Interpretive illustrations of the project domains. Technical flows use
// the supplied architecture nodes separately, inside the case studies.
function CanvasArt() {
  return (
    <>
      <g className="display-frame" stroke="#6c97dc" strokeWidth="1.1">
        <rect x="32" y="5" width="296" height="172" rx="10" fill="#080d19" />
        <rect x="38" y="11" width="284" height="160" rx="6" fill="#122445" strokeOpacity=".4" />
        <path d="M159 177 155 193H205L201 177M136 194H224" />
      </g>
      <g transform="translate(36 14) scale(.8)">
        {[44, 22, 0].map((y) => (
          <g key={y} className="drawing-plane">
            <g transform={`translate(180 ${82 + y}) scale(1 .51) rotate(-34)`}>
              <rect
                x="-102"
                y="-102"
                width="204"
                height="204"
                rx="10"
                fill={y ? "#142f65" : "#153778"}
                stroke="#90baff"
                strokeWidth="1.6"
                fillOpacity=".82"
              />
              <path
                pathLength={1}
                className="drawing-ink"
                d="M-75 56 C-59 -70 -18 -82 -20 -4 S15 91 36 7 S50 -61 81 -39"
                stroke={y ? "#4277fe" : "#e2f3ff"}
                strokeWidth="5"
                strokeLinecap="round"
              />
              <path d="M-70 47 Q-6 2 32 32 T87 26" stroke="#72b9ff" strokeWidth="4" />
            </g>
          </g>
        ))}
        <path
          className="drawing-pointer"
          d="m99 125 10 29 6-12 13-4Z"
          stroke="#fff"
          fill="#538eff"
          strokeWidth="1.5"
        />
        <path d="m222 44 10 29 6-12 13-4Z" stroke="#fff" fill="white" />
      </g>
    </>
  );
}

function TransferArt() {
  return (
    <>
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          d={`M92 ${86 + i * 13}C166 ${-10 + i * 21} 189 ${215 - i * 21} 269 ${114 - i * 13}`}
          stroke={i === 1 ? "#c5e4ff" : "#639bff"}
          strokeWidth={i === 1 ? 3 : 1.5}
          strokeDasharray="5 6"
        />
      ))}
      {[88, 272].map((x) => (
        <g key={x} transform={`translate(${x} 110)`}>
          {[27, 14, 1].map((y) => (
            <path
              transform={`translate(0 ${y})`}
              key={y}
              d="M-54 0 0 28 54 0 0 -28Z"
              fill="#173871"
              stroke="#82adff"
            />
          ))}
          <path d="M-20 1 V-60 H6 L21 -45 V1 L0 12Z" fill="#265ac6" stroke="#accdff" strokeWidth="1.5" />
          <path d="M6 -60V-45H21M-9 -31H9M-9 -21H5" stroke="white" strokeWidth="2" />
        </g>
      ))}
    </>
  );
}

function VisionArt() {
  return (
    <>
      {Array.from({ length: 19 * 11 }, (_, i) => {
        const x = 45 + (i % 19) * 15;
        const y = 25 + Math.floor(i / 19) * 15;
        const angle = (Math.atan2(y - 99, x - 180) * 180) / Math.PI;
        const distance = Math.hypot(x - 180, y - 99);
        return (
          <path
            key={i}
            d="M-5 0H5"
            stroke={distance < 64 ? "#bbddff" : "#4573b7"}
            strokeWidth={distance < 64 ? 2 : 1}
            transform={`translate(${x} ${y}) rotate(${angle + distance})`}
          />
        );
      })}
      {[0, 90, 180, 270].map((angle) => (
        <path
          key={angle}
          transform={`rotate(${angle} 180 100)`}
          d="M111 50V31H130"
          stroke="#afdbff"
          strokeWidth="3"
        />
      ))}
    </>
  );
}

function NetworkArt() {
  return (
    <>
      {[1, -1].map((direction) => (
        <g key={direction} transform={`translate(180 100) scale(${direction} 1)`}>
          {[-58, 0, 58].map((y) => (
            <g key={y}>
              <path d={`M0 0 L74 ${y} 131 0 74 ${-y}Z`} stroke="#639bff" />
              <circle cx="74" cy={y} r="9" fill="#1c4897" stroke="#c6e3ff" />
            </g>
          ))}
          <circle cx="131" r="5" fill="white" />
        </g>
      ))}
      <circle cx="180" cy="100" r="35" stroke="#568bff" strokeDasharray="3 5" />
      <circle cx="180" cy="100" r="20" fill="#366eef" stroke="#adcaff" strokeWidth="2" />
    </>
  );
}

const artwork: Record<string, typeof CanvasArt> = {
  "real-time-collaborative-canvas": CanvasArt,
  "file-transferring-system": TransferArt,
  "object-detection": VisionArt,
  "network-management-system": NetworkArt,
};

export function ProjectArt({ id }: { id: string }) {
  const Illustration = artwork[id];
  if (!Illustration) return null;
  return (
    <svg viewBox="0 0 360 200" fill="none" aria-hidden className="w-full">
      <Illustration />
    </svg>
  );
}
