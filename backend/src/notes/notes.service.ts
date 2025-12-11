import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Note } from './note.entity';
import { CreateNoteDto } from './dto/create-note.dto';
import { UpdateNoteDto } from './dto/update-note.dto';
import { Tag } from 'src/tags/tag.entity';

@Injectable()
export class NotesService {
  constructor(
    @InjectRepository(Note)
    private notesRepository: Repository<Note>,

    @InjectRepository(Tag)
    private tagRepository: Repository<Tag>,
  ) {}

  async create(dto: CreateNoteDto): Promise<Note> {
    const note = this.notesRepository.create({
      title: dto.title,
      content: dto.content,
      archived: false,
    });

    if (dto.tags?.length) {
      const tags = await this.tagRepository.findBy({
        id: In(dto.tags),
      });
      note.tags = tags;
    }

    return this.notesRepository.save(note);
  }

  async update(id: string, dto: UpdateNoteDto): Promise<Note> {
    const note = await this.notesRepository.findOne({
      where: { id },
      relations: ['tags'],
    });
    if (!note) throw new NotFoundException('Note not found');

    note.title = dto.title ?? note.title;
    note.content = dto.content ?? note.content;

    if (dto.tags) {
      const tags = await this.tagRepository.findBy({
        id: In(dto.tags),
      });
      note.tags = tags;
    }

    return this.notesRepository.save(note);
  }

  findActive(): Promise<Note[]> {
    return this.notesRepository.find({
      where: { archived: false },
      order: { createdAt: 'DESC' },
      relations: ['tags'],
    });
  }

  findArchived(): Promise<Note[]> {
    return this.notesRepository.find({
      where: { archived: true },
      order: { createdAt: 'DESC' },
      relations: ['tags'],
    });
  }

  async findByFilter(tagId?: string): Promise<Note[]> {
    if (tagId) {
      return this.notesRepository.find({
        where: {
          archived: false,
          tags: { id: tagId },
        },
        relations: ['tags'],
        order: { createdAt: 'DESC' },
      });
    }

    return this.findActive();
  }

  async archive(id: string): Promise<Note> {
    const note = await this.notesRepository.findOne({ where: { id } });
    if (!note) throw new NotFoundException('Note not found');

    note.archived = true;
    return this.notesRepository.save(note);
  }

  async unarchive(id: string): Promise<Note> {
    const note = await this.notesRepository.findOne({ where: { id } });
    if (!note) throw new NotFoundException('Note not found');

    note.archived = false;
    return this.notesRepository.save(note);
  }

  async remove(id: string): Promise<void> {
    const res = await this.notesRepository.delete(id);
    if (res.affected === 0) throw new NotFoundException('Note not found');
  }
}
