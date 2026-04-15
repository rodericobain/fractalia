import {
  BadRequestException,
  Injectable,
  NotFoundException
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { parse } from 'csv-parse/sync';
import { Repository } from 'typeorm';
import * as XLSX from 'xlsx';
import {
  CommunicationChannel,
  ContactEntity,
  LeadScoreEntity,
  LeadStatus,
  OrganizationCommercialStatus,
  OrganizationEntity
} from '../../database/entities';
import { CreateLeadDto } from './dto/create-lead.dto';

@Injectable()
export class LeadsService {
  constructor(
    @InjectRepository(ContactEntity)
    private readonly contactRepository: Repository<ContactEntity>,
    @InjectRepository(LeadScoreEntity)
    private readonly leadScoreRepository: Repository<LeadScoreEntity>,
    @InjectRepository(OrganizationEntity)
    private readonly organizationRepository: Repository<OrganizationEntity>
  ) {}

  list() {
    return this.contactRepository.find({
      relations: { organization: true },
      order: { createdAt: 'DESC' }
    });
  }

  async create(dto: CreateLeadDto): Promise<ContactEntity> {
    const { lead } = await this.createOrFind(dto);
    return lead;
  }

  async import(file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Archivo no adjunto');
    }

    const extension = file.originalname.split('.').pop()?.toLowerCase();
    if (extension !== 'csv' && extension !== 'xlsx') {
      throw new BadRequestException('Formato no soportado. Usa CSV o XLSX');
    }

    const rows = extension === 'xlsx' ? this.parseXlsx(file.buffer) : this.parseCsv(file.buffer);

    let imported = 0;
    let deduplicated = 0;
    const errors: Array<{ row: number; reason: string }> = [];

    for (let index = 0; index < rows.length; index += 1) {
      const row = rows[index] as Record<string, string>;

      const firstName = this.readRowValue(row, ['firstName', 'nombre', 'nombres']) ?? '';
      const lastName = this.readRowValue(row, ['lastName', 'apellido', 'apellidos']);
      const role = this.readRowValue(row, ['role', 'cargo']);
      const email = this.readRowValue(row, ['email', 'correo', 'mail']);
      const phone = this.readRowValue(row, ['phone', 'telefono', 'teléfono', 'celular', 'movil', 'móvil']);
      const organizationName = this.readRowValue(row, ['organization', 'organizacion', 'organización', 'colegio']);
      const source = this.readRowValue(row, ['source', 'fuente']) ?? 'import';
      const preferredChannelInput = this.readRowValue(row, ['preferredChannel', 'canal', 'canalPreferido']);
      const preferredChannel =
        preferredChannelInput?.toLowerCase() === CommunicationChannel.WHATSAPP
          ? CommunicationChannel.WHATSAPP
          : CommunicationChannel.EMAIL;

      try {
        const result = await this.createOrFind({
          firstName,
          lastName,
          role,
          email,
          phone,
          organizationName,
          source,
          preferredChannel
        });

        if (result.deduplicated) {
          deduplicated += 1;
        } else {
          imported += 1;
        }
      } catch (error) {
        errors.push({
          row: index + 2,
          reason: error instanceof Error ? error.message : 'Error desconocido'
        });
      }
    }

    return {
      totalRows: rows.length,
      imported,
      deduplicated,
      errors
    };
  }

  private async createOrFind(dto: CreateLeadDto): Promise<{ lead: ContactEntity; deduplicated: boolean }> {
    const organization = dto.organizationName
      ? await this.findOrCreateOrganization(dto.organizationName)
      : undefined;

    const normalizedFirstName = dto.firstName?.trim();
    if (!normalizedFirstName) {
      throw new BadRequestException('Lead requiere firstName');
    }

    const normalizedEmail = dto.email?.trim().toLowerCase();
    const normalizedPhone = this.normalizePhone(dto.phone);

    if (!normalizedEmail && !normalizedPhone) {
      throw new BadRequestException('Lead requiere email o teléfono válido');
    }

    const existingLead = await this.findDuplicatedLead(normalizedEmail, normalizedPhone, organization?.id);
    if (existingLead) {
      return {
        lead: existingLead,
        deduplicated: true
      };
    }

    const score = this.computeScore(dto);

    const lead = this.contactRepository.create({
      firstName: normalizedFirstName,
      lastName: dto.lastName?.trim(),
      role: dto.role?.trim(),
      email: normalizedEmail,
      phone: dto.phone,
      normalizedPhone,
      source: dto.source ?? 'manual',
      leadStatus: dto.leadStatus ?? LeadStatus.IMPORTED,
      preferredChannel: dto.preferredChannel ?? CommunicationChannel.EMAIL,
      organizationId: organization?.id,
      score: score.toFixed(2),
      metadata: {
        normalizedAt: new Date().toISOString()
      }
    });

    const savedLead = await this.contactRepository.save(lead);

    await this.leadScoreRepository.save(
      this.leadScoreRepository.create({
        contactId: savedLead.id,
        modelVersion: 'v1.0.0',
        score: score.toFixed(2),
        fitScore: (score * 0.5).toFixed(2),
        intentScore: (score * 0.3).toFixed(2),
        engagementScore: (score * 0.2).toFixed(2),
        rationale: 'Scoring inicial basado en rol, canal y completitud de datos'
      })
    );

    return {
      lead: savedLead,
      deduplicated: false
    };
  }

  async updateStatus(id: string, leadStatus: LeadStatus): Promise<ContactEntity> {
    const lead = await this.contactRepository.findOne({ where: { id } });
    if (!lead) {
      throw new NotFoundException('Lead no encontrado');
    }

    lead.leadStatus = leadStatus;
    return this.contactRepository.save(lead);
  }

  private async findDuplicatedLead(
    email?: string,
    normalizedPhone?: string,
    organizationId?: string
  ): Promise<ContactEntity | null> {
    if (email) {
      const byEmail = await this.contactRepository.findOne({
        where: {
          email,
          organizationId
        }
      });
      if (byEmail) return byEmail;
    }

    if (normalizedPhone) {
      const byPhone = await this.contactRepository.findOne({
        where: {
          normalizedPhone,
          organizationId
        }
      });
      if (byPhone) return byPhone;
    }

    return null;
  }

  private async findOrCreateOrganization(name: string): Promise<OrganizationEntity> {
    const normalizedName = name.trim();
    const existing = await this.organizationRepository.findOne({ where: { name: normalizedName } });
    if (existing) {
      return existing;
    }

    return this.organizationRepository.save(
      this.organizationRepository.create({
        name: normalizedName,
        commercialStatus: OrganizationCommercialStatus.NEW
      })
    );
  }

  private parseCsv(buffer: Buffer): Record<string, string>[] {
    const rows = parse(buffer.toString('utf-8'), {
      columns: true,
      skip_empty_lines: true,
      trim: true
    });

    return rows as Record<string, string>[];
  }

  private parseXlsx(buffer: Buffer): Record<string, string>[] {
    const workbook = XLSX.read(buffer, { type: 'buffer' });
    const firstSheetName = workbook.SheetNames[0];
    if (!firstSheetName) {
      throw new BadRequestException('XLSX sin hojas');
    }

    const worksheet = workbook.Sheets[firstSheetName];
    return XLSX.utils.sheet_to_json(worksheet) as Record<string, string>[];
  }

  private readRowValue(row: Record<string, string>, aliases: string[]): string | undefined {
    const normalize = (value: string) => value.trim().toLowerCase().replace(/[\s_]/g, '');
    const normalizedAliases = aliases.map(normalize);

    for (const [key, value] of Object.entries(row)) {
      if (value === undefined || value === null) continue;
      if (!normalizedAliases.includes(normalize(key))) continue;

      const parsed = String(value).trim();
      if (parsed.length === 0) return undefined;
      return parsed;
    }

    return undefined;
  }

  private normalizePhone(phone?: string): string | undefined {
    if (!phone) return undefined;
    const digits = phone.replace(/[^\d+]/g, '');
    if (!digits.startsWith('+56') && digits.length >= 9) {
      return `+56${digits.slice(-9)}`;
    }
    return digits;
  }

  private computeScore(dto: CreateLeadDto): number {
    let score = 45;
    if (dto.role?.toLowerCase().includes('director')) score += 20;
    if (dto.role?.toLowerCase().includes('utp')) score += 15;
    if (dto.preferredChannel === CommunicationChannel.WHATSAPP) score += 5;
    if (dto.email) score += 10;
    if (dto.phone) score += 10;
    return Math.min(100, score);
  }
}
