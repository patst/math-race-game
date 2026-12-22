export type CarId = 'red' | 'blue' | 'green' | 'jet' | 'rocket';

export interface Car {
  id: CarId;
  /** In coins. */
  price: number;
  /**
   * Factor on the driving speed between riddles. The time to answer a riddle is the same in every
   * car, so points stay comparable and the fastest car is no disadvantage.
   */
  speed: number;
}

/** From slow to fast; the place in this list is also the number of lightning bolts shown. */
export const CARS: readonly Car[] = [
  { id: 'red', price: 0, speed: 1 },
  { id: 'blue', price: 50, speed: 1.15 },
  { id: 'green', price: 120, speed: 1.3 },
  { id: 'jet', price: 250, speed: 1.45 },
  { id: 'rocket', price: 400, speed: 1.6 },
];

export const carById = (id: CarId): Car => CARS.find((c) => c.id === id) ?? CARS[0]!;
export const boltsOf = (id: CarId): number => CARS.findIndex((c) => c.id === id) + 1;
