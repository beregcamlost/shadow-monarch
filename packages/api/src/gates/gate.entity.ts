export interface Gate {
  id: string;
  name: string;
  rank: 'E' | 'D' | 'C' | 'B' | 'A' | 'S';
  type: 'Normal' | 'Red' | 'Dungeon Break';
  status: 'Active' | 'Cleared' | 'Failed';
  location: string;
  assignedHunterIds: string[];
  clearedByGuildId?: string;
  estimatedMonsters: number;
  createdAt: string;
}
