import { Column, Entity, ManyToOne, PrimaryColumn, JoinColumn } from "typeorm";
import { RncLocus } from "./rnc-locus.entity";

@Entity({ name: "rnc_locus_members" })
export class RncLocusMember {
  @PrimaryColumn({ name: "locus_member_id", type: "int" })
  locusMemberId!: number;

  @Column({ name: "region_id", type: "int" })
  regionId!: number;

  @Column({ name: "locus_id", type: "int" })
  locusId!: number;

  @Column({ name: "membership_status", type: "varchar" })
  membershipStatus!: string;

  @ManyToOne(() => RncLocus, (locus) => locus.locusMembers)
  @JoinColumn({ name: "locus_id" })
  locus!: RncLocus;
}
