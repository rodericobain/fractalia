import { IsDateString } from 'class-validator';

export class RescheduleMeetingDto {
  @IsDateString()
  startAt!: string;

  @IsDateString()
  endAt!: string;
}
