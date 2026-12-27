export interface CatalogBike {
  id: string;
  name: string;
  kind: 'motorcycle' | 'scooter';
  color: string;
  paint: string;
  engine: string;
  type: string;
  description: string;
  /** Photo under public/bikes. Falls back to vector art when empty. */
  image: string;
}

/** Fixed showroom list. Prices are intentionally not shown. */
export const CATALOG: CatalogBike[] = [
  {
    id: 'glamour',
    name: 'Hero Glamour',
    kind: 'motorcycle',
    color: 'Black & Red',
    paint: '#b91c1c',
    engine: '124 cc',
    type: 'Commuter',
    description: 'A comfortable everyday commuter with a smooth engine, strong mileage and easy maintenance for city riding.',
    image: 'bikes/glamour.png'
  },
  {
    id: 'honda-sp125',
    name: 'Honda SP 125',
    kind: 'motorcycle',
    color: 'Pearl Black',
    paint: '#1f2937',
    engine: '124.7 cc',
    type: 'Sporty commuter',
    description: 'Sporty styling with a refined, responsive engine and the trusted Honda service network behind it.',
    image: 'bikes/honda-sp125.jpg'
  },
  {
    id: 'pulsar-150',
    name: 'Bajaj Pulsar 150',
    kind: 'motorcycle',
    color: 'Racing Blue',
    paint: '#1d4ed8',
    engine: '149.5 cc',
    type: 'Sport commuter',
    description: 'A muscular street bike with strong pick-up, sharp looks and a comfortable ride for daily and weekend trips.',
    image: 'bikes/pulsar-150.jpg'
  },
  {
    id: 'classic-350',
    name: 'Royal Enfield Classic 350',
    kind: 'motorcycle',
    color: 'Gunmetal Grey',
    paint: '#4b5563',
    engine: '349 cc',
    type: 'Classic cruiser',
    description: 'Retro styling with a relaxed riding position and the characteristic single-cylinder thump that makes it unmistakable.',
    image: 'bikes/classic-350.jpg'
  },
  {
    id: 'activa-6g',
    name: 'Honda Activa 6G',
    kind: 'scooter',
    color: 'Pearl White',
    paint: '#e5e7eb',
    engine: '109.5 cc',
    type: 'Automatic scooter',
    description: 'A smooth automatic scooter with easy handling, under-seat storage and a comfortable ride on busy roads.',
    image: 'bikes/activa-6g.jpg'
  },
  {
    id: 'tvs-jupiter',
    name: 'TVS Jupiter',
    kind: 'scooter',
    color: 'Pearl Blue',
    paint: '#0e7490',
    engine: '109.7 cc',
    type: 'Family scooter',
    description: 'A roomy, comfortable scooter with a wide seat, practical storage and smooth automatic transmission for the whole family.',
    image: 'bikes/tvs-jupiter.jpg'
  }
];
