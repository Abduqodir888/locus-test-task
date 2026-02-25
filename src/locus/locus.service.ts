import type { DataSource } from "typeorm";
import { RncLocus } from "../entities/rnc-locus.entity";
import type { UserRole } from "../config/users";

export const allowedSortBy = [
  "id",
  "assemblyId",
  "locusName",
  "publicLocusName",
  "locusStart",
  "locusStop",
  "memberCount",
] as const;

export type LocusSortBy = (typeof allowedSortBy)[number];

export type LocusFilters = {
  ids?: number[];
  assemblyId?: string;
  regionIds?: number[];
  membershipStatus?: string;
  includeMembers: boolean;
  limit: number;
  offset: number;
  sortBy?: LocusSortBy;
  sortOrder?: "asc" | "desc";
};

const sortColumnMap: Record<LocusSortBy, string> = {
  id: "locus.id",
  assemblyId: "locus.assembly_id",
  locusName: "locus.locus_name",
  publicLocusName: "locus.public_locus_name",
  locusStart: "locus.locus_start",
  locusStop: "locus.locus_stop",
  memberCount: "locus.member_count",
};

const limitedRegionIds = [86118093, 86696489, 88186467];

export class LocusService {
  constructor(private readonly dataSource: DataSource) {}

  async getLocus(filters: LocusFilters, role: UserRole): Promise<RncLocus[]> {
    const repo = this.dataSource.getRepository(RncLocus);
    const qb = repo.createQueryBuilder("locus");

    const needsMemberJoin =
      filters.includeMembers ||
      Boolean(filters.regionIds?.length) ||
      Boolean(filters.membershipStatus) ||
      role === "limited";

    if (filters.includeMembers) {
      qb.leftJoinAndSelect("locus.locusMembers", "member");
    } else if (needsMemberJoin) {
      qb.innerJoin("locus.locusMembers", "member");
    }

    if (filters.ids?.length) {
      qb.andWhere("locus.id IN (:...ids)", { ids: filters.ids });
    }

    if (filters.assemblyId) {
      qb.andWhere("locus.assembly_id = :assemblyId", { assemblyId: filters.assemblyId });
    }

    if (filters.regionIds?.length) {
      qb.andWhere("member.region_id IN (:...regionIds)", { regionIds: filters.regionIds });
    }

    if (filters.membershipStatus) {
      qb.andWhere("member.membership_status = :membershipStatus", {
        membershipStatus: filters.membershipStatus,
      });
    }

    if (role === "limited") {
      qb.andWhere("member.region_id IN (:...limitedRegionIds)", { limitedRegionIds });
    }

    if (filters.sortBy) {
      qb.orderBy(sortColumnMap[filters.sortBy], (filters.sortOrder ?? "asc").toUpperCase() as "ASC" | "DESC");
    }

    qb.take(filters.limit).skip(filters.offset).distinct(true);

    return qb.getMany();
  }
}

export const limitedRegions = limitedRegionIds;
