import { MochiExpression } from '../../types';

interface MochiFaceProps {
  expression: MochiExpression;
  blinking: boolean;
  extraBlush: number;
}

export function MochiFace({ expression, blinking, extraBlush }: MochiFaceProps) {
  const blushOpacity = Math.min(
    1,
    extraBlush * 0.28 +
      (expression === 'blush'
        ? 0.92
        : expression === 'happy' || expression === 'celebrating' || expression === 'laughing'
        ? 0.65
        : expression === 'nervous'
        ? 0.55
        : 0.42)
  );

  const renderEyes = () => {
    if (blinking || expression === 'sleepy') {
      return (
        <g>
          <path d="M54 78 Q62 84 70 78" fill="none" stroke="#3D1C22" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M90 78 Q98 84 106 78" fill="none" stroke="#3D1C22" strokeWidth="3.2" strokeLinecap="round" />
        </g>
      );
    }

    if (expression === 'happy' || expression === 'laughing' || expression === 'celebrating') {
      return (
        <g>
          <path d="M54 79 Q62 70 70 79" fill="none" stroke="#3D1C22" strokeWidth="3.4" strokeLinecap="round" />
          <path d="M90 79 Q98 70 106 79" fill="none" stroke="#3D1C22" strokeWidth="3.4" strokeLinecap="round" />
        </g>
      );
    }

    if (expression === 'crying') {
      return (
        <g>
          <path d="M53 75 L70 80 L54 83" fill="none" stroke="#3D1C22" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M107 75 L90 80 L106 83" fill="none" stroke="#3D1C22" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          {/* Dramatic cartoon tears */}
          <path d="M56 84 Q53 96 58 106" fill="none" stroke="#80D8FF" strokeWidth="5" strokeLinecap="round" opacity="0.85" />
          <path d="M104 84 Q107 96 102 106" fill="none" stroke="#80D8FF" strokeWidth="5" strokeLinecap="round" opacity="0.85" />
        </g>
      );
    }

    if (expression === 'suspicious' || expression === 'mischievous') {
      return (
        <g>
          <ellipse cx="62" cy="78" rx="6.5" ry="5" fill="#3D1C22" />
          <ellipse cx="98" cy="78" rx="6.5" ry="5" fill="#3D1C22" />
          {/* Slanted mischievous lids */}
          <path d="M53 73 L71 76" stroke="#D96B38" strokeWidth="4" strokeLinecap="round" />
          <path d="M107 73 L89 76" stroke="#D96B38" strokeWidth="4" strokeLinecap="round" />
          <circle cx="64" cy="76.5" r="2" fill="#FFFFFF" />
          <circle cx="100" cy="76.5" r="2" fill="#FFFFFF" />
        </g>
      );
    }

    if (expression === 'surprised' || expression === 'shocked') {
      return (
        <g>
          <circle cx="62" cy="77" r="9" fill="#3D1C22" />
          <circle cx="98" cy="77" r="9" fill="#3D1C22" />
          <circle cx="65" cy="74" r="3" fill="#FFFFFF" />
          <circle cx="101" cy="74" r="3" fill="#FFFFFF" />
          <circle cx="59" cy="80" r="1.4" fill="#FFFFFF" />
          <circle cx="95" cy="80" r="1.4" fill="#FFFFFF" />
        </g>
      );
    }

    if (expression === 'determined') {
      return (
        <g>
          <circle cx="62" cy="77" r="7.5" fill="#3D1C22" />
          <circle cx="98" cy="77" r="7.5" fill="#3D1C22" />
          <circle cx="64.5" cy="74.5" r="2.6" fill="#FFFFFF" />
          <circle cx="100.5" cy="74.5" r="2.6" fill="#FFFFFF" />
          <path d="M53 67 L70 71" stroke="#632D38" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M107 67 L90 71" stroke="#632D38" strokeWidth="2.6" strokeLinecap="round" />
        </g>
      );
    }

    // Default / idle / blush / nervous / confused
    const lookX = expression === 'nervous' ? 2 : expression === 'confused' ? -1.5 : 0;
    return (
      <g>
        <circle cx={62 + lookX} cy="77" r="7.6" fill="#3D1C22" />
        <circle cx={98 + lookX} cy="77" r="7.6" fill="#3D1C22" />
        {/* Sparkly kawaii highlights */}
        <circle cx={64.6 + lookX} cy="74" r="2.8" fill="#FFFFFF" />
        <circle cx={100.6 + lookX} cy="74" r="2.8" fill="#FFFFFF" />
        <circle cx={59.5 + lookX} cy="80" r="1.3" fill="#FFFFFF" />
        <circle cx={95.5 + lookX} cy="80" r="1.3" fill="#FFFFFF" />
        {expression === 'confused' && (
          <path d="M89 65 Q98 61 107 66" fill="none" stroke="#632D38" strokeWidth="2.2" strokeLinecap="round" />
        )}
        {expression === 'nervous' && (
          <>
            <path d="M53 66 Q61 69 69 65" fill="none" stroke="#632D38" strokeWidth="2" strokeLinecap="round" />
            <path d="M107 66 Q99 69 91 65" fill="none" stroke="#632D38" strokeWidth="2" strokeLinecap="round" />
            {/* Sweat drop */}
            <path d="M116 64 Q121 72 116 76 Q111 72 116 64 Z" fill="#90E0EF" stroke="#632D38" strokeWidth="1" />
          </>
        )}
      </g>
    );
  };

  const renderMouth = () => {
    switch (expression) {
      case 'surprised':
      case 'shocked':
        return <ellipse cx="80" cy="95" rx="4.5" ry="5.5" fill="#B91C3C" stroke="#3D1C22" strokeWidth="1.6" />;
      case 'laughing':
      case 'celebrating':
        return (
          <path
            d="M72 91 Q80 104 88 91 Z"
            fill="#E63946"
            stroke="#3D1C22"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        );
      case 'crying':
        return <path d="M72 97 Q80 88 88 97" fill="none" stroke="#3D1C22" strokeWidth="2.4" strokeLinecap="round" />;
      case 'confused':
      case 'nervous':
        return <path d="M73 94 Q77 91 80 94 Q83 97 87 93" fill="none" stroke="#3D1C22" strokeWidth="2.1" strokeLinecap="round" />;
      case 'mischievous':
        return <path d="M72 92 Q82 99 90 90" fill="none" stroke="#3D1C22" strokeWidth="2.2" strokeLinecap="round" />;
      case 'sleepy':
        return <circle cx="80" cy="94" r="2.2" fill="#3D1C22" opacity="0.65" />;
      default:
        return (
          <path
            d="M73 91 Q76.5 96 80 91.5 Q83.5 96 87 91"
            fill="none"
            stroke="#3D1C22"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        );
    }
  };

  return (
    <g>
      {/* Rosy blushing cheeks */}
      <ellipse cx="48" cy="87" rx="8.5" ry="5.2" fill="#FF8FAB" opacity={blushOpacity} />
      <ellipse cx="112" cy="87" rx="8.5" ry="5.2" fill="#FF8FAB" opacity={blushOpacity} />
      {extraBlush > 0 || expression === 'blush' ? (
        <g stroke="#E63946" strokeWidth="1.2" strokeLinecap="round" opacity="0.55">
          <line x1="44" y1="85" x2="42" y2="89" />
          <line x1="48" y1="85" x2="46" y2="89" />
          <line x1="112" y1="85" x2="110" y2="89" />
          <line x1="116" y1="85" x2="114" y2="89" />
        </g>
      ) : null}

      {/* Eyes */}
      {renderEyes()}

      {/* Cute dark chocolate button nose */}
      <ellipse cx="80" cy="86" rx="4.6" ry="3.4" fill="#3D1C22" />
      <circle cx="78.5" cy="84.8" r="1.2" fill="#FFFFFF" opacity="0.7" />

      {/* Mouth */}
      {renderMouth()}
    </g>
  );
}
