import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { IGatesRepository } from './gates.repository';
import { Gate } from './gate.entity';
import { CreateGateDto } from './dto/create-gate.dto';
import { UpdateGateDto } from './dto/update-gate.dto';
import { AssignHuntersDto } from './dto/assign-hunters.dto';
import { ClearGateDto } from './dto/clear-gate.dto';

@Injectable()
export class GatesService {
  constructor(
    @Inject('IGatesRepository') private readonly repo: IGatesRepository,
  ) {}

  findAll(): Gate[] {
    return this.repo.findAll();
  }

  findById(id: string): Gate {
    const gate = this.repo.findById(id);
    if (!gate) throw new NotFoundException(`Gate ${id} not found`);
    return gate;
  }

  findActive(): Gate[] {
    return this.repo.findAll().filter((g) => g.status === 'Active');
  }

  findDungeonBreaks(): Gate[] {
    return this.repo.findAll().filter((g) => g.type === 'Dungeon Break');
  }

  create(dto: CreateGateDto): Gate {
    const gate: Gate = {
      id: crypto.randomUUID(),
      name: dto.name,
      rank: dto.rank,
      type: dto.type,
      status: 'Active',
      location: dto.location,
      estimatedMonsters: dto.estimatedMonsters,
      assignedHunterIds: dto.assignedHunterIds ?? [],
      createdAt: new Date().toISOString(),
    };
    return this.repo.create(gate);
  }

  update(id: string, dto: UpdateGateDto): Gate {
    this.findById(id);
    const updated = this.repo.update(id, dto);
    if (!updated) throw new NotFoundException(`Gate ${id} not found`);
    return updated;
  }

  assign(id: string, dto: AssignHuntersDto): Gate {
    this.findById(id);
    const updated = this.repo.update(id, { assignedHunterIds: dto.hunterIds });
    if (!updated) throw new NotFoundException(`Gate ${id} not found`);
    return updated;
  }

  clear(id: string, dto: ClearGateDto): Gate {
    const gate = this.findById(id);
    if (gate.status !== 'Active') {
      throw new BadRequestException(`Gate ${id} is not Active`);
    }
    const updated = this.repo.update(id, {
      status: 'Cleared',
      clearedByGuildId: dto.guildId,
    });
    if (!updated) throw new NotFoundException(`Gate ${id} not found`);
    return updated;
  }

  delete(id: string): void {
    this.findById(id);
    this.repo.delete(id);
  }
}
