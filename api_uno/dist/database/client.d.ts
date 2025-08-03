import { PrismaClient } from "@prisma/client";
export declare const prisma: PrismaClient<{
    log: ("info" | "query" | "warn" | "error")[];
}, never, import("@prisma/client/runtime/library").DefaultArgs>;
export declare const disconnectDatabase: () => Promise<void>;
export declare const checkDatabaseConnection: () => Promise<boolean>;
//# sourceMappingURL=client.d.ts.map