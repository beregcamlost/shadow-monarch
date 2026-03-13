export interface ShadowSoldier {
  id: string;
  name: string;
  rank: 'Normal' | 'Elite' | 'Knight' | 'Commander' | 'Grand Marshal';
  originalMonster: string;
  level: number;
  attack: number;
  defense: number;
  speed: number;
  extractedFrom?: string;
  createdAt: string;
}
