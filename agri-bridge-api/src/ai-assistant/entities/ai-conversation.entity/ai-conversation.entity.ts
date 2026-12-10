
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { User } from '../../../users/entities/user.entity';
import { AssistantLanguage } from '../../dto/ask-ai-assistant.dto/ask-ai-assistant.dto';

@Entity('ai_conversations')
@Index(['userId', 'createdAt'])
export class AiConversation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column('uuid')
  userId: string;

  @Column({ type: 'text' })
  question: string;

  @Column({ type: 'text' })
  answer: string;

  @Column({
    type: 'varchar',
    length: 20,
    default: AssistantLanguage.ENGLISH,
  })
  language: AssistantLanguage;

  @Column({ type: 'varchar', length: 50 })
  provider: string;

  @Column({ type: 'varchar', length: 100 })
  model: string;

  @Column({ default: true })
  isSimulated: boolean;

  @CreateDateColumn()
  createdAt: Date;
}
