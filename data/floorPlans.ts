export type UnitStatus = 'available' | 'reserved' | 'sold';

export interface FloorUnitShape {
  id: string;
  code: string;
  typeKey: '1br' | '2br' | '3br';
  areaSqm: number;
  bedrooms: number;
  bathrooms: number;
  orientation: {
    sq: string;
    mk: string;
    en: string;
  };
  /** SVG polygon points in 1920x952 coordinate space */
  points: string;
  /** Label anchor [x, y] in 1920x952 coordinate space */
  center: [number, number];
}

export interface FloorData {
  floorNumber: number;
  image: string;
  /** Unit status override per floor keyed by unit id */
  statuses: Record<string, UnitStatus>;
}

export const FLOOR_PLAN_VIEWBOX = {
  width: 1920,
  height: 952,
};

/**
 * 11 Apartment Unit Polygons extracted directly from the SHERIAG typical floor plan (1920x952).
 * Update areaSqm, bedrooms, bathrooms, or code here to match your final architectural table.
 */
export const SHERIAG_TYPICAL_UNITS: FloorUnitShape[] = [
  {
    id: 'A1',
    code: 'Banesa A1',
    typeKey: '2br',
    areaSqm: 96.4,
    bedrooms: 2,
    bathrooms: 1,
    orientation: { sq: 'Veri–Perëndim', mk: 'Северозапад', en: 'North-West' },
    points: '410,275 461,275 461,441 320,441 320,358 301,345 32,345 32,32 410,32',
    center: [235, 200],
  },
  {
    id: 'A2',
    code: 'Banesa A2',
    typeKey: '1br',
    areaSqm: 64.2,
    bedrooms: 1,
    bathrooms: 1,
    orientation: { sq: 'Veri', mk: 'Север', en: 'North' },
    points: '461,441 461,275 410,275 410,32 640,32 640,441',
    center: [538, 220],
  },
  {
    id: 'A3',
    code: 'Banesa A3',
    typeKey: '2br',
    areaSqm: 94.8,
    bedrooms: 2,
    bathrooms: 2,
    orientation: { sq: 'Veri', mk: 'Север', en: 'North' },
    points: '979,441 646,441 646,32 979,32',
    center: [812, 232],
  },
  {
    id: 'A4',
    code: 'Banesa A4',
    typeKey: '2br',
    areaSqm: 98.5,
    bedrooms: 2,
    bathrooms: 1,
    orientation: { sq: 'Veri', mk: 'Север', en: 'North' },
    points: '979,249 979,32 1408,32 1408,441 1178,441 1178,249',
    center: [1255, 195],
  },
  {
    id: 'A5',
    code: 'Banesa A5',
    typeKey: '3br',
    areaSqm: 122.6,
    bedrooms: 3,
    bathrooms: 2,
    orientation: { sq: 'Veri–Lindje', mk: 'Североисток', en: 'North-East' },
    points: '1888,32 1888,371 1568,371 1568,441 1408,441 1408,32',
    center: [1642, 205],
  },
  {
    id: 'A6',
    code: 'Banesa A6',
    typeKey: '2br',
    areaSqm: 84.5,
    bedrooms: 2,
    bathrooms: 1,
    orientation: { sq: 'Perëndim', mk: 'Запад', en: 'West' },
    points: '32,351 301,351 320,358 326,441 326,505 403,505 403,601 314,601 314,716 32,716',
    center: [180, 530],
  },
  {
    id: 'A7',
    code: 'Banesa A7',
    typeKey: '3br',
    areaSqm: 126.8,
    bedrooms: 3,
    bathrooms: 2,
    orientation: { sq: 'Jug–Perëndim', mk: 'Југозапад', en: 'South-West' },
    points: '640,920 32,920 32,722 314,716 314,607 403,607 403,511 640,511',
    center: [445, 765],
  },
  {
    id: 'A8',
    code: 'Banesa A8',
    typeKey: '2br',
    areaSqm: 93.4,
    bedrooms: 2,
    bathrooms: 2,
    orientation: { sq: 'Jug', mk: 'Југ', en: 'South' },
    points: '640,511 960,511 960,607 973,607 973,920 640,920',
    center: [804, 718],
  },
  {
    id: 'A9',
    code: 'Banesa A9',
    typeKey: '1br',
    areaSqm: 71.2,
    bedrooms: 1,
    bathrooms: 1,
    orientation: { sq: 'Jug', mk: 'Југ', en: 'South' },
    points: '960,511 1210,511 1210,920 973,920 973,607 960,607',
    center: [1088, 718],
  },
  {
    id: 'A10',
    code: 'Banesa A10',
    typeKey: '2br',
    areaSqm: 99.6,
    bedrooms: 2,
    bathrooms: 1,
    orientation: { sq: 'Jug', mk: 'Југ', en: 'South' },
    points: '1523,664 1581,664 1581,920 1210,920 1210,511 1485,511 1485,594 1523,594',
    center: [1385, 735],
  },
  {
    id: 'A11',
    code: 'Banesa A11',
    typeKey: '3br',
    areaSqm: 129.4,
    bedrooms: 3,
    bathrooms: 2,
    orientation: { sq: 'Jug–Lindje', mk: 'Југоисток', en: 'South-East' },
    points: '1888,920 1587,920 1587,664 1523,664 1523,588 1485,588 1485,511 1568,511 1568,371 1888,371',
    center: [1732, 650],
  },
];

const BASE_FLOOR_IMAGE = '/images/residences/sheriag-new-residence/floors/typical-floor.png';

/**
 * Sample availability across Floors 1–7 (replace with real live availability as units sell).
 */
export const SHERIAG_FLOORS: FloorData[] = [
  {
    floorNumber: 1,
    image: BASE_FLOOR_IMAGE,
    statuses: {
      A1: 'available',
      A2: 'available',
      A3: 'available',
      A4: 'reserved',
      A5: 'available',
      A6: 'sold',
      A7: 'sold',
      A8: 'available',
      A9: 'sold',
      A10: 'available',
      A11: 'reserved',
    },
  },
  {
    floorNumber: 2,
    image: BASE_FLOOR_IMAGE,
    statuses: {
      A1: 'sold',
      A2: 'available',
      A3: 'available',
      A4: 'available',
      A5: 'reserved',
      A6: 'available',
      A7: 'available',
      A8: 'sold',
      A9: 'available',
      A10: 'available',
      A11: 'available',
    },
  },
  {
    floorNumber: 3,
    image: BASE_FLOOR_IMAGE,
    statuses: {
      A1: 'available',
      A2: 'reserved',
      A3: 'sold',
      A4: 'available',
      A5: 'available',
      A6: 'available',
      A7: 'reserved',
      A8: 'available',
      A9: 'available',
      A10: 'sold',
      A11: 'available',
    },
  },
  {
    floorNumber: 4,
    image: BASE_FLOOR_IMAGE,
    statuses: {
      A1: 'available',
      A2: 'available',
      A3: 'available',
      A4: 'sold',
      A5: 'available',
      A6: 'reserved',
      A7: 'available',
      A8: 'available',
      A9: 'sold',
      A10: 'available',
      A11: 'available',
    },
  },
  {
    floorNumber: 5,
    image: BASE_FLOOR_IMAGE,
    statuses: {
      A1: 'reserved',
      A2: 'available',
      A3: 'available',
      A4: 'available',
      A5: 'sold',
      A6: 'available',
      A7: 'available',
      A8: 'reserved',
      A9: 'available',
      A10: 'available',
      A11: 'sold',
    },
  },
];
