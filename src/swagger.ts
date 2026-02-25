import swaggerJSDoc from "swagger-jsdoc";

export const swaggerSpec = swaggerJSDoc({
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Locus API",
      version: "1.0.0",
      description: "Test task API for /locus",
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
      schemas: {
        LoginRequest: {
          type: "object",
          required: ["username", "password"],
          properties: {
            username: { type: "string" },
            password: { type: "string" },
          },
        },
        LoginResponse: {
          type: "object",
          properties: {
            token: { type: "string" },
            user: {
              type: "object",
              properties: {
                username: { type: "string" },
                role: { type: "string", enum: ["admin", "normal", "limited"] },
              },
            },
          },
        },
        Locus: {
          type: "object",
          properties: {
            id: { type: "integer" },
            assemblyId: { type: "string" },
            locusName: { type: "string" },
            publicLocusName: { type: "string" },
            chromosome: { type: "string" },
            strand: { type: "string" },
            locusStart: { type: "integer" },
            locusStop: { type: "integer" },
            memberCount: { type: "integer" },
            locusMembers: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  locusMemberId: { type: "integer" },
                  regionId: { type: "integer" },
                  locusId: { type: "integer" },
                  membershipStatus: { type: "string" },
                },
              },
            },
          },
        },
      },
    },
    paths: {
      "/auth/login": {
        post: {
          tags: ["Auth"],
          summary: "Login and get a JWT token",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/LoginRequest" },
              },
            },
          },
          responses: {
            200: {
              description: "Authenticated",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/LoginResponse" },
                },
              },
            },
            401: { description: "Invalid credentials" },
          },
        },
      },
      "/locus": {
        get: {
          tags: ["Locus"],
          summary: "Get locus data",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "id", in: "query", schema: { type: "string" }, description: "Comma-separated IDs" },
            { name: "assemblyId", in: "query", schema: { type: "string" } },
            { name: "regionId", in: "query", schema: { type: "string" }, description: "Comma-separated IDs" },
            { name: "membershipStatus", in: "query", schema: { type: "string" } },
            {
              name: "sideload",
              in: "query",
              schema: { type: "string", enum: ["locusMembers"] },
            },
            { name: "limit", in: "query", schema: { type: "integer", default: 1000 } },
            { name: "offset", in: "query", schema: { type: "integer", default: 0 } },
            {
              name: "sortBy",
              in: "query",
              schema: {
                type: "string",
                enum: ["id", "assemblyId", "locusName", "publicLocusName", "locusStart", "locusStop", "memberCount"],
              },
            },
            { name: "sortOrder", in: "query", schema: { type: "string", enum: ["asc", "desc"] } },
          ],
          responses: {
            200: {
              description: "List of locus rows",
              content: {
                "application/json": {
                  schema: {
                    type: "array",
                    items: { $ref: "#/components/schemas/Locus" },
                  },
                },
              },
            },
            401: { description: "Unauthorized" },
            403: { description: "Forbidden" },
          },
        },
      },
    },
  },
  apis: [],
});
