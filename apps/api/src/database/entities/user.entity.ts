import { Column, Entity, Index } from 'typeorm';
import { BaseEntityWithTimestamps } from './base.entity';

@Entity('users')
@Index('IDX_users_email', ['email'], { unique: true })
export class UserEntity extends BaseEntityWithTimestamps {
  @Column({ type: 'varchar', length: 160 })
  email!: string;

  @Column({ type: 'varchar', length: 120 })
  fullName!: string;

  @Column({ type: 'varchar', length: 200 })
  passwordHash!: string;

  @Column({ type: 'text', array: true, default: '{admin}' })
  roles!: string[];

  @Column({ type: 'boolean', default: true })
  active!: boolean;
}
