import type { SVGProps } from 'react';

export function SketchDumbbell({ className = 'h-10 w-10', ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <path d="M18 24v16M12 27v10M46 24v16M52 27v10M18 32h28" />
      <path d="M9 30.5c-.8 1.1-.8 2.4 0 3.2M55 30.5c.8 1.1.8 2.4 0 3.2" strokeDasharray="2 2" />
    </svg>
  );
}

export function SketchApple({ className = 'h-10 w-10', ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <path d="M32 21c-6.5-3.5-15 1.5-15 13 0 11 7 20 13 20 1.4 0 2-.8 2-.8s.6.8 2 .8c6 0 13-9 13-20 0-11.5-8.5-16.5-15-13Z" />
      <path d="M32 21c.5-5 3.5-8.5 7.5-9.5M32 18c-3-4-7-5-10-4" />
      <path d="M23 28c-1.5 2.5-1.5 6 0 9" strokeDasharray="3 3" />
    </svg>
  );
}

export function SketchShieldConsent({
  className = 'h-10 w-10',
  ...props
}: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <path d="M32 10 14 17v14c0 12 7.5 20.5 18 23 10.5-2.5 18-11 18-23V17L32 10Z" />
      <path d="m24.5 32.5 5 5 10.5-11" />
    </svg>
  );
}

export function SketchNotebook({ className = 'h-10 w-10', ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <rect x="16" y="10" width="34" height="44" rx="4" />
      <path d="M12 20h6M12 32h6M12 44h6M24 22h18M24 31h14M24 40h16" />
    </svg>
  );
}
