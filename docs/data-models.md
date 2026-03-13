# Data Models

## Entities

### Hunter

```typescript
interface Hunter {
  id: string;              // UUID
  name: string;            // Hunter's name
  rank: HunterRank;        // Current power rank (E–National)
  class: HunterClass;      // Combat specialization
  level: number;           // Power level (1–100+)
  guildId: string | null;  // Guild affiliation
  assignedGateId: string | null; // Currently assigned gate
  createdAt: Date;
}
```

### Gate

```typescript
interface Gate {
  id: string;
  name: string;
  rank: HunterRank;        // Required hunter rank to enter
  type: GateType;          // Normal | Red | DungeonBreak
  status: GateStatus;      // Active | Cleared | Failed
  location: string;
  maxHunters: number;
  assignedHunterIds: string[];
  clearedAt: Date | null;
  createdAt: Date;
}
```

### Guild

```typescript
interface Guild {
  id: string;
  name: string;
  masterHunterId: string;
  memberIds: string[];
  description: string;
  powerScore: number;      // Aggregate score of all members
  createdAt: Date;
}
```

### ShadowSoldier

```typescript
interface ShadowSoldier {
  id: string;
  name: string;
  rank: ShadowRank;        // Grand Marshal → Normal
  originCreature: string;  // Original monster before extraction
  powerLevel: number;
  extractedAt: Date;
}
```

---

## Enums

### HunterRank

| Rank | Description |
|------|-------------|
| `E` | Weakest hunters — basic dungeon clearance only |
| `D` | Entry-level combat hunters |
| `C` | Mid-tier hunters, capable of team raids |
| `B` | Strong hunters, guild recruitment targets |
| `A` | Elite hunters, national-level threats |
| `S` | Apex hunters, capable of S-rank gate solo clears |
| `National` | Transcendent rank — fewer than 10 exist worldwide |

Rank progression: **E → D → C → B → A → S → National**

### HunterClass

| Class | Description |
|-------|-------------|
| `Fighter` | High damage, front-line melee combat |
| `Mage` | Area-of-effect magic, fragile but powerful |
| `Healer` | Support and recovery, essential for long raids |
| `Assassin` | Single-target burst, high speed, low HP |
| `Tank` | Defensive frontline, absorbs punishment |
| `Ranger` | Ranged precision, effective from safety |

### GateType

| Type | Description |
|------|-------------|
| `Normal` | Standard dungeon gates, predictable threat level |
| `Red` | High-danger gates sealed by accumulated mana — lethal if uncleared |
| `DungeonBreak` | Gate collapse — monsters spill into the real world |

### GateStatus

| Status | Description |
|--------|-------------|
| `Active` | Gate is open and awaiting a hunting party |
| `Cleared` | Gate successfully closed by hunters |
| `Failed` | Hunters failed or gate broke before clear |

### ShadowRank

| Rank | Hierarchy | Description |
|------|-----------|-------------|
| `Normal` | 5 — Lowest | Basic shadow infantry |
| `Elite` | 4 | Stronger soldiers with combat skills |
| `Knight` | 3 | Named elite shadows, former boss monsters |
| `Commander` | 2 | Leads shadow units, near-human intelligence |
| `Grand Marshal` | 1 — Highest | Army supreme commander (e.g., Bellion) |

---

## Seed Data

### Hunters (15)

| Name | Rank | Class | Level | Guild |
|------|------|-------|-------|-------|
| Sung Jin-Woo | S | Fighter | 100 | Ahjin Guild |
| Cha Hae-In | S | Fighter | 95 | Hunters Guild |
| Choi Jong-In | S | Mage | 93 | Firebrand Guild |
| Go Gun-Hee | S | Tank | 91 | KHA |
| Baek Yoon-Ho | S | Fighter | 89 | White Tiger Guild |
| Ma Dong-Wook | A | Tank | 78 | Hunters Guild |
| Lim Tae-Gyu | A | Ranger | 75 | White Tiger Guild |
| Yoo Jin-Ho | B | Healer | 62 | Ahjin Guild |
| Song Chi-Yul | B | Mage | 60 | Firebrand Guild |
| Kim Chul | C | Fighter | 45 | None |
| Park Jong-Su | C | Assassin | 43 | None |
| Lee Bora | C | Healer | 41 | Hunters Guild |
| Han Song-Yi | D | Ranger | 28 | None |
| Oh Yoon | D | Fighter | 25 | None |
| Kim Sangshik | E | Fighter | 10 | None |

### Gates (8)

| Name | Rank | Type | Status | Location |
|------|------|------|--------|----------|
| Red Gate — Han River | A | Red | Active | Han River, Seoul |
| Jeju Island Gate | S | DungeonBreak | Active | Jeju Island |
| Busan Harbor Gate | B | Normal | Active | Busan Harbor |
| Gangnam Underground | C | Normal | Cleared | Gangnam, Seoul |
| Incheon Airport Gate | A | Normal | Active | Incheon Airport |
| DMZ Rift | S | Red | Active | Korean DMZ |
| Daegu Commerce Gate | D | Normal | Cleared | Daegu Downtown |
| Gwangju Forest Gate | C | Normal | Failed | Gwangju Forest |

### Guilds (5)

| Name | Master | Members | Description |
|------|--------|---------|-------------|
| Ahjin Guild | Sung Jin-Woo | 2 | The Shadow Monarch's guild |
| Hunters Guild | Cha Hae-In | 3 | Korea's premier guild |
| White Tiger Guild | Baek Yoon-Ho | 2 | Strength-focused elite guild |
| Firebrand Guild | Choi Jong-In | 2 | Mage-dominant spellcaster guild |
| KHA | Go Gun-Hee | 1 | Korea Hunter Association operations |

### Shadow Soldiers (9)

| Name | Rank | Origin | Power Level |
|------|------|--------|-------------|
| Bellion | Grand Marshal | Grand Marshal Demon | 99,000 |
| Beru | Commander | Ant King | 95,000 |
| Igris | Knight | Red Knight | 88,000 |
| Tank | Knight | Iron Body Warrior | 72,000 |
| Tusk | Knight | Orc Chief | 65,000 |
| Iron | Elite | Iron-Fist Soldier | 45,000 |
| Fangs | Elite | Direwolf Alpha | 38,000 |
| Shadow Soldier A | Normal | Cave Troll | 12,000 |
| Shadow Soldier B | Normal | Goblin Shaman | 8,500 |
