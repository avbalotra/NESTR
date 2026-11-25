import * as React from 'react';

declare module 'react' {
  // Provide a fallback type for ReactSVG used by older libraries (e.g., lucide-react)
  export type ReactSVG = React.FunctionComponent<React.SVGProps<SVGSVGElement>>;
}

