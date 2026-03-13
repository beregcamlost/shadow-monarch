export type HunterRank = 'E' | 'D' | 'C' | 'B' | 'A' | 'S' | 'National';
export type HunterClass =
  | 'Fighter'
  | 'Mage'
  | 'Healer'
  | 'Assassin'
  | 'Tank'
  | 'Ranger';

export interface Hunter {
  id: string;
  name: string;
  rank: HunterRank;
  class: HunterClass;
  level: number;
  hp: number;
  mp: number;
  attack: number;
  defense: number;
  agility: number;
  intelligence: number;
  sense: number;
  guildId?: string;
  isAwakened: boolean;
  createdAt: string;
}
