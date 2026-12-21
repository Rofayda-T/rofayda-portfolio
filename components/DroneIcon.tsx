/** Small quadcopter: four spinning rotors around a glowing body. Inherits colour from `currentColor`. */
export default function DroneIcon({ className }: { className?: string }) {
  const rotors = [
    [14, 14],
    [50, 14],
    [14, 50],
    [50, 50],
  ];
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className} fill="none" stroke="currentColor">
      {rotors.map(([x, y]) => (
        <line key={`arm-${x}-${y}`} x1="32" y1="32" x2={x} y2={y} strokeWidth="3" strokeLinecap="round" opacity="0.7" />
      ))}
      {rotors.map(([x, y], i) => (
        <g key={`rotor-${x}-${y}`}>
          <circle cx={x} cy={y} r="9" strokeWidth="1" opacity="0.35" />
          <ellipse
            className="rotor"
            style={{ animationDelay: `${i * -0.08}s` }}
            cx={x}
            cy={y}
            rx="9"
            ry="2.2"
            fill="currentColor"
            stroke="none"
            opacity="0.85"
          />
        </g>
      ))}
      <rect x="24" y="24" width="16" height="16" rx="5" fill="currentColor" fillOpacity="0.18" strokeWidth="2" />
      <circle cx="32" cy="32" r="2.6" fill="currentColor" stroke="none" />
    </svg>
  );
}
