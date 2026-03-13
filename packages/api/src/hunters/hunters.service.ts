import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { IHuntersRepository } from './hunters.repository';
import { CreateHunterDto } from './dto/create-hunter.dto';
import { UpdateHunterDto } from './dto/update-hunter.dto';
import { Hunter } from './hunter.entity';

@Injectable()
export class HuntersService {
  constructor(
    @Inject('IHuntersRepository')
    private readonly repository: IHuntersRepository,
  ) {}

  findAll(): Hunter[] {
    return this.repository.findAll();
  }

  findById(id: string): Hunter {
    const hunter = this.repository.findById(id);
    if (!hunter) throw new NotFoundException(`Hunter ${id} not found`);
    return hunter;
  }

  create(dto: CreateHunterDto): Hunter {
    return this.repository.create(dto);
  }

  update(id: string, dto: UpdateHunterDto): Hunter {
    const hunter = this.repository.update(id, dto);
    if (!hunter) throw new NotFoundException(`Hunter ${id} not found`);
    return hunter;
  }

  delete(id: string): void {
    const deleted = this.repository.delete(id);
    if (!deleted) throw new NotFoundException(`Hunter ${id} not found`);
  }

  findByRank(rank: string): Hunter[] {
    return this.repository.findByRank(rank);
  }

  findRankings(): Hunter[] {
    return this.repository.findRankings();
  }
}
