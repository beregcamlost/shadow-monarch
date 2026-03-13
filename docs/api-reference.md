# API Reference

**Base URL:** `http://localhost:3001/api`

**Swagger UI:** `http://localhost:3001/api/docs`

---

## Response Envelope

All successful responses are wrapped in a standard envelope:

```json
{
  "success": true,
  "data": <T>,
  "timestamp": "2026-03-12T00:00:00.000Z"
}
```

## Error Format

```json
{
  "success": false,
  "error": {
    "statusCode": 404,
    "message": "Hunter not found"
  },
  "timestamp": "2026-03-12T00:00:00.000Z"
}
```

---

## Hunters

| Method | Path | Description |
|--------|------|-------------|
| GET | `/hunters` | List all hunters |
| GET | `/hunters/:id` | Get a hunter by ID |
| POST | `/hunters` | Create a new hunter |
| PATCH | `/hunters/:id` | Update hunter details |
| DELETE | `/hunters/:id` | Delete a hunter |
| PATCH | `/hunters/:id/rank-up` | Rank up a hunter |
| GET | `/hunters/rank/:rank` | List hunters by rank |

### POST /hunters

**Request body:**
```json
{
  "name": "Sung Jin-Woo",
  "rank": "E",
  "class": "Fighter",
  "level": 1,
  "guildId": null
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid-here",
    "name": "Sung Jin-Woo",
    "rank": "E",
    "class": "Fighter",
    "level": 1,
    "guildId": null,
    "assignedGateId": null,
    "createdAt": "2026-03-12T00:00:00.000Z"
  },
  "timestamp": "2026-03-12T00:00:00.000Z"
}
```

**curl:**
```bash
curl -X POST http://localhost:3001/api/hunters \
  -H "Content-Type: application/json" \
  -d '{"name":"Sung Jin-Woo","rank":"E","class":"Fighter","level":1}'
```

### PATCH /hunters/:id/rank-up

Advances a hunter to the next rank (E → D → C → B → A → S → National).

```bash
curl -X PATCH http://localhost:3001/api/hunters/uuid-here/rank-up
```

---

## Gates

| Method | Path | Description |
|--------|------|-------------|
| GET | `/gates` | List all gates |
| GET | `/gates/:id` | Get a gate by ID |
| POST | `/gates` | Create a new gate |
| PATCH | `/gates/:id` | Update gate details |
| DELETE | `/gates/:id` | Delete a gate |
| POST | `/gates/:id/assign` | Assign a hunter to the gate |
| DELETE | `/gates/:id/assign/:hunterId` | Remove a hunter from the gate |
| PATCH | `/gates/:id/clear` | Mark the gate as cleared |

### POST /gates

**Request body:**
```json
{
  "name": "Red Gate - Han River",
  "rank": "A",
  "type": "Red",
  "location": "Han River, Seoul",
  "maxHunters": 10
}
```

**curl:**
```bash
curl -X POST http://localhost:3001/api/gates \
  -H "Content-Type: application/json" \
  -d '{"name":"Red Gate - Han River","rank":"A","type":"Red","location":"Han River, Seoul","maxHunters":10}'
```

### POST /gates/:id/assign

```bash
curl -X POST http://localhost:3001/api/gates/gate-uuid/assign \
  -H "Content-Type: application/json" \
  -d '{"hunterId":"hunter-uuid"}'
```

### PATCH /gates/:id/clear

```bash
curl -X PATCH http://localhost:3001/api/gates/gate-uuid/clear
```

---

## Guilds

| Method | Path | Description |
|--------|------|-------------|
| GET | `/guilds` | List all guilds |
| GET | `/guilds/:id` | Get a guild by ID |
| POST | `/guilds` | Create a new guild |
| PATCH | `/guilds/:id` | Update guild details |
| DELETE | `/guilds/:id` | Delete a guild |
| GET | `/guilds/leaderboard` | Get guild leaderboard sorted by power |

### POST /guilds

**Request body:**
```json
{
  "name": "Ahjin Guild",
  "masterHunterId": "hunter-uuid",
  "description": "The strongest guild in Korea"
}
```

**curl:**
```bash
curl -X POST http://localhost:3001/api/guilds \
  -H "Content-Type: application/json" \
  -d '{"name":"Ahjin Guild","masterHunterId":"hunter-uuid","description":"The strongest guild in Korea"}'
```

### GET /guilds/leaderboard

Returns guilds sorted descending by total member power score.

```bash
curl http://localhost:3001/api/guilds/leaderboard
```

---

## Shadow Army

| Method | Path | Description |
|--------|------|-------------|
| GET | `/shadow-army` | List all shadow soldiers |
| GET | `/shadow-army/:id` | Get a shadow soldier by ID |
| POST | `/shadow-army` | Add a new shadow soldier |
| PATCH | `/shadow-army/:id` | Update shadow soldier details |
| DELETE | `/shadow-army/:id` | Remove a shadow soldier |
| GET | `/shadow-army/rank/:rank` | List soldiers by rank |
| POST | `/shadow-army/extract` | Extract a shadow from a defeated enemy |

### POST /shadow-army/extract

**Request body:**
```json
{
  "name": "Igris",
  "rank": "Knight",
  "originCreature": "Red Knight",
  "powerLevel": 9500
}
```

**curl:**
```bash
curl -X POST http://localhost:3001/api/shadow-army/extract \
  -H "Content-Type: application/json" \
  -d '{"name":"Igris","rank":"Knight","originCreature":"Red Knight","powerLevel":9500}'
```

---

## Dashboard

| Method | Path | Description |
|--------|------|-------------|
| GET | `/dashboard` | Get system-wide statistics |

### GET /dashboard

**Response shape:**
```json
{
  "success": true,
  "data": {
    "hunters": {
      "total": 15,
      "byRank": { "E": 3, "D": 4, "C": 3, "B": 2, "A": 2, "S": 1 },
      "assigned": 8
    },
    "gates": {
      "total": 8,
      "active": 5,
      "cleared": 2,
      "failed": 1
    },
    "guilds": {
      "total": 5,
      "totalMembers": 12
    },
    "shadowArmy": {
      "total": 9,
      "byRank": { "Normal": 3, "Elite": 2, "Knight": 2, "Commander": 1, "Grand Marshal": 1 }
    }
  },
  "timestamp": "2026-03-12T00:00:00.000Z"
}
```

```bash
curl http://localhost:3001/api/dashboard
```

---

## Seed

| Method | Path | Description |
|--------|------|-------------|
| POST | `/seed` | Populate the system with sample data |

### POST /seed

Clears all existing data and inserts the full seed dataset (hunters, gates, guilds, shadow soldiers).

```bash
curl -X POST http://localhost:3001/api/seed
```

**Response:**
```json
{
  "success": true,
  "data": {
    "message": "System seeded successfully",
    "hunters": 15,
    "gates": 8,
    "guilds": 5,
    "shadowSoldiers": 9
  },
  "timestamp": "2026-03-12T00:00:00.000Z"
}
```
