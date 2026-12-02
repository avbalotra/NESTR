/**
 * TrueNest — Pune Micro-Corridors Definition
 * High-demand residential & IT corridors across Pune with real-time matching.
 */

export interface MicroCorridor {
  id: string;
  label: string;
  shortLabel: string;
  localities: string[];
}

export const MICRO_CORRIDORS: MicroCorridor[] = [
  {
    id: 'all',
    label: 'All Pune',
    shortLabel: 'All',
    localities: [],
  },
  {
    id: 'lohegaon-viman',
    label: 'Lohegaon · Viman Nagar',
    shortLabel: 'Viman Nagar',
    localities: ['Lohegaon', 'Viman Nagar', 'Kalyani Nagar', 'Vadgaon Sheri'],
  },
  {
    id: 'kharadi-eon',
    label: 'Kharadi · EON IT Park',
    shortLabel: 'Kharadi',
    localities: ['Kharadi', 'Magarpatta', 'Hadapsar', 'Keshav Nagar'],
  },
  {
    id: 'hinjawadi-wakad',
    label: 'Hinjawadi · Wakad',
    shortLabel: 'Hinjawadi',
    localities: ['Hinjawadi', 'Wakad', 'Tathawade', 'Pimple Saudagar', 'Punawale'],
  },
  {
    id: 'baner-balewadi',
    label: 'Baner · Balewadi',
    shortLabel: 'Baner',
    localities: ['Baner', 'Balewadi', 'Aundh', 'Pashan', 'Mahalunge'],
  },
];
