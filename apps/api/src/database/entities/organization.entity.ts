import { Column, Entity, OneToMany } from 'typeorm';
import { BaseEntityWithTimestamps } from './base.entity';
import { ContactEntity } from './contact.entity';

export enum OrganizationCommercialStatus {
  NEW = 'new',
  QUALIFIED = 'qualified',
  ENGAGED = 'engaged',
  NEGOTIATION = 'negotiation',
  WON = 'won',
  LOST = 'lost'
}

@Entity('organizations')
export class OrganizationEntity extends BaseEntityWithTimestamps {
  @Column({ type: 'varchar', length: 160 })
  name!: string;

  @Column({ type: 'varchar', length: 80, nullable: true })
  region?: string;

  @Column({ type: 'varchar', length: 80, nullable: true })
  comuna?: string;

  @Column({ type: 'varchar', length: 80, nullable: true })
  dependency?: string;

  @Column({ type: 'varchar', length: 180, nullable: true })
  website?: string;

  @Column({ type: 'int', nullable: true })
  estimatedSize?: number;

  @Column({ type: 'text', nullable: true })
  observations?: string;

  @Column({
    type: 'enum',
    enum: OrganizationCommercialStatus,
    default: OrganizationCommercialStatus.NEW
  })
  commercialStatus!: OrganizationCommercialStatus;

  @OneToMany(() => ContactEntity, (contact) => contact.organization)
  contacts!: ContactEntity[];
}
