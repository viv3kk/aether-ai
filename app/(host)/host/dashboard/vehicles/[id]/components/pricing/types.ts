export type Weekday = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday';
export type Weekend = 'Friday' | 'Saturday' | 'Sunday';
export type Day = Weekday | Weekend;

export interface RateMap {
  [day: string]: number;
}
