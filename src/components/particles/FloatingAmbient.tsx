import { useMemo } from 'react';

interface FloatingAmbientProps {
  variant?: 'hearts' | 'sparkles' | 'petals' | 'stars';
  count?: number;
}

export function FloatingAmbient({ variant = 'hearts', count = 14 }: FloatingAmbientProps) {
  const items = useMemo(
    () =>
      Array.from({ length: count }).map((_, i) => ({
        id: i,
        left: `${(i * 37 + 11) % 96}%`,
        top: `${(i * 29 + 7) % 92}%`,
        delay: `${(i * 0.45) % 5}s`,
        duration: `${4.5 + (i % 4) * 1.4}s`,
        size: 8 + (i % 4) * 5,
        opacity: 0.16 + (i % 3) * 0.12,
      })),
    [count]
  );

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
      {items.map((it) => {
        if (variant === 'petals') {
          return (
            <span
              key={it.id}
              className="animate-petal absolute -top-6 block rounded-full bg-gradient-to-br from-soft-pink to-rose-pink/80"
              style={{
                left: it.left,
                width: it.size + 4,
                height: it.size * 0.65,
                animationDelay: it.delay,
                animationDuration: `${7 + (it.id % 5) * 1.8}s`,
                borderRadius: '60% 40% 60% 40%',
                opacity: 0.65,
              }}
            />
          );
        }

        if (variant === 'stars') {
          return (
            <span
              key={it.id}
              className="animate-twinkle absolute rounded-full bg-white"
              style={{
                left: it.left,
                top: it.top,
                width: 2 + (it.id % 3),
                height: 2 + (it.id % 3),
                animationDelay: it.delay,
                animationDuration: it.duration,
              }}
            />
          );
        }

        if (variant === 'sparkles') {
          return (
            <svg
              key={it.id}
              viewBox="0 0 24 24"
              className="animate-twinkle absolute text-warm-gold"
              style={{
                left: it.left,
                top: it.top,
                width: it.size,
                height: it.size,
                animationDelay: it.delay,
                animationDuration: it.duration,
                opacity: it.opacity + 0.18,
              }}
            >
              <path
                fill="currentColor"
                d="M12 1l2.4 8.2L22.5 12l-8.1 2.8L12 23l-2.4-8.2L1.5 12l8.1-2.8z"
              />
            </svg>
          );
        }

        return (
          <svg
            key={it.id}
            viewBox="0 0 24 24"
            className="animate-float-slow absolute text-rose-pink"
            style={{
              left: it.left,
              top: it.top,
              width: it.size + 4,
              height: it.size + 4,
              animationDelay: it.delay,
              animationDuration: it.duration,
              opacity: it.opacity,
            }}
          >
            <path
              fill="currentColor"
              d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
            />
          </svg>
        );
      })}
    </div>
  );
}
