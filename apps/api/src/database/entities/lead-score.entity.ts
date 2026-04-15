import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntityWithTimestamps } from './base.entity';
import { ContactEntity } from './contact.entity';

@Entity('lead_scores')
export class LeadScoreEntity extends BaseEntityWithTimestamps {
  @Column({ type: 'uuid' })
  contactId!: string;

  @ManyToOne(() => ContactEntity, (contact) => contact.leadScores, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'contactId' })
  contact!: ContactEntity;

  @Column({ type: 'varchar', length: 40 })
  modelVersion!: string;

  @Column({ type: 'numeric', precision: 5, scale: 2 })
  score!: string;

  @Column({ type: 'numeric', precision: 5, scale: 2, default: 0 })
  fitScore!: string;

  @Column({ type: 'numeric', precision: 5, scale: 2, default: 0 })
  intentScore!: string;

  @Column({ type: 'numeric', precision: 5, scale: 2, default: 0 })
  engagementScore!: string;

  @Column({ type: 'text', nullable: true })
  rationale?: string;
}
