import { Router } from "express";
import type { Request, Response } from "express";
import { LocusService, allowedSortBy, limitedRegions } from "./locus.service";

const allowedSortOrder = ["asc", "desc"] as const;

function getQueryString(value: unknown): string | undefined {
  if (typeof value === "string") {
    return value;
  }
  if (Array.isArray(value) && typeof value[0] === "string") {
    return value[0];
  }
  return undefined;
}

function parseNumberList(value?: string): number[] | undefined {
  if (!value) {
    return undefined;
  }
  const items = value.split(",").map((item) => item.trim()).filter(Boolean);
  if (!items.length) {
    return undefined;
  }
  const numbers = items.map((item) => Number(item));
  if (numbers.some((num) => Number.isNaN(num) || !Number.isInteger(num))) {
    throw new Error("Invalid number list");
  }
  return numbers;
}

function parsePagination(value: string | undefined, fallback: number): number {
  if (!value) {
    return fallback;
  }
  const parsed = Number(value);
  if (Number.isNaN(parsed) || parsed < 0) {
    throw new Error("Invalid pagination");
  }
  return parsed;
}

export function createLocusRouter(locusService: LocusService): Router {
  const router = Router();

  router.get("/locus", async (req: Request, res: Response) => {
    const { user } = req;
    if (!user) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const query = {
      id: getQueryString(req.query.id),
      assemblyId: getQueryString(req.query.assemblyId),
      regionId: getQueryString(req.query.regionId),
      membershipStatus: getQueryString(req.query.membershipStatus),
      sideload: getQueryString(req.query.sideload),
      limit: getQueryString(req.query.limit),
      offset: getQueryString(req.query.offset),
      sortBy: getQueryString(req.query.sortBy),
      sortOrder: getQueryString(req.query.sortOrder),
    };

    if (user.role === "normal") {
      if (query.sideload) {
        res.status(403).json({ message: "Sideloading is not allowed for this role" });
        return;
      }
      if (query.regionId || query.membershipStatus) {
        res.status(403).json({ message: "Filtering by locus members is not allowed for this role" });
        return;
      }
    }

    let ids: number[] | undefined;
    let regionIds: number[] | undefined;
    try {
      ids = parseNumberList(query.id);
      regionIds = parseNumberList(query.regionId);
    } catch (error) {
      res.status(400).json({ message: "Invalid numeric list filter" });
      return;
    }

    const filteredRegionIds = regionIds;

    if (user.role === "limited" && filteredRegionIds?.length) {
      const hasDisallowed = filteredRegionIds.some((value) => !limitedRegions.includes(value));
      if (hasDisallowed) {
        res.status(403).json({ message: "Limited user can only access approved regionId values" });
        return;
      }
    }

    let limit = 1000;
    let offset = 0;
    try {
      limit = Math.min(parsePagination(query.limit, 1000), 5000);
      offset = parsePagination(query.offset, 0);
    } catch (error) {
      res.status(400).json({ message: "Invalid pagination parameters" });
      return;
    }

    let includeMembers = false;
    if (query.sideload) {
      if (query.sideload !== "locusMembers") {
        res.status(400).json({ message: "Invalid sideload value" });
        return;
      }
      includeMembers = true;
    }

    let sortBy: (typeof allowedSortBy)[number] | undefined;
    if (query.sortBy) {
      if (!allowedSortBy.includes(query.sortBy as (typeof allowedSortBy)[number])) {
        res.status(400).json({ message: "Invalid sortBy value" });
        return;
      }
      sortBy = query.sortBy as (typeof allowedSortBy)[number];
    }

    let sortOrder: (typeof allowedSortOrder)[number] | undefined;
    if (query.sortOrder) {
      if (!allowedSortOrder.includes(query.sortOrder as (typeof allowedSortOrder)[number])) {
        res.status(400).json({ message: "Invalid sortOrder value" });
        return;
      }
      sortOrder = query.sortOrder as (typeof allowedSortOrder)[number];
    }

    try {
      const data = await locusService.getLocus(
        {
          ids,
          assemblyId: query.assemblyId,
          regionIds: filteredRegionIds,
          membershipStatus: query.membershipStatus,
          includeMembers,
          limit,
          offset,
          sortBy,
          sortOrder,
        },
        user.role,
      );

      res.json(data);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch locus data" });
    }
  });

  return router;
}
