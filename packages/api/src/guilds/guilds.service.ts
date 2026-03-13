import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { IGuildsRepository } from './guilds.repository';
import { IHuntersRepository } from '../hunters/hunters.repository';
import { CreateGuildDto } from './dto/create-guild.dto';
import { UpdateGuildDto } from './dto/update-guild.dto';
import { Guild } from './guild.entity';
import { Hunter } from '../hunters/hunter.entity';

@Injectable()
export class GuildsService {
  constructor(
    @Inject('IGuildsRepository')
    private readonly repository: IGuildsRepository,
    @Inject('IHuntersRepository')
    private readonly huntersRepository: IHuntersRepository,
  ) {}

  findAll(): Guild[] {
    return this.repository.findAll();
  }

  findById(id: string): Guild {
    const guild = this.repository.findById(id);
    if (!guild) throw new NotFoundException(`Guild ${id} not found`);
    return guild;
  }

  create(dto: CreateGuildDto): Guild {
    return this.repository.create(dto);
  }

  update(id: string, dto: UpdateGuildDto): Guild {
    const guild = this.repository.update(id, dto);
    if (!guild) throw new NotFoundException(`Guild ${id} not found`);
    return guild;
  }

  delete(id: string): void {
    const deleted = this.repository.delete(id);
    if (!deleted) throw new NotFoundException(`Guild ${id} not found`);
  }

  getLeaderboard(): Guild[] {
    return this.repository.findLeaderboard();
  }

  getMembers(guildId: string): Hunter[] {
    this.findById(guildId);
    return this.huntersRepository.findAll().filter((h) => h.guildId === guildId);
  }
}
