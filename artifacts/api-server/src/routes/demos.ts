import { Router, type IRouter } from "express";
import { db, demosTable } from "@workspace/db";
import { eq, and, gte, lte, sql } from "drizzle-orm";
import {
  GetDemoParams,
  UpdateDemoParams,
  DeleteDemoParams,
  ListDemosQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

function isOverdue(expectedReturnDate: string, status: string): boolean {
  if (status === "received_back") return false;
  const today = new Date().toISOString().split("T")[0];
  return expectedReturnDate < today;
}

function normalizeStatus(status: string): "dispatched" | "received_back" {
  if (status === "received_back") return "received_back";
  return "dispatched";
}

function formatDemo(demo: typeof demosTable.$inferSelect) {
  return {
    id: demo.id,
    clientName: demo.clientName,
    contactPerson: demo.contactPerson,
    contactPhone: demo.contactPhone,
    address: demo.address ?? null,
    chairModel: demo.chairModel,
    chairId: demo.chairId,
    dispatchDate: demo.dispatchDate,
    expectedReturnDate: demo.expectedReturnDate,
    actualReturnDate: demo.actualReturnDate ?? null,
    status: normalizeStatus(demo.status),
    notes: demo.notes ?? null,
    isOverdue: isOverdue(demo.expectedReturnDate, demo.status),
    createdAt: demo.createdAt.toISOString(),
    updatedAt: demo.updatedAt.toISOString(),
  };
}

router.get("/demos/stats/summary", async (_req, res) => {
  try {
    const all = await db.select().from(demosTable);
    const today = new Date().toISOString().split("T")[0];
    const stats = {
      total: all.length,
      dispatched: all.filter((d) => d.status !== "received_back").length,
      receivedBack: all.filter((d) => d.status === "received_back").length,
      overdue: all.filter(
        (d) => d.status !== "received_back" && d.expectedReturnDate < today
      ).length,
    };
    res.json(stats);
  } catch (err) {
    console.error("Stats error:", String(err));
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/demos", async (req, res) => {
  try {
    const query = ListDemosQueryParams.parse(req.query);
    let conditions = [];

    if (query.status === "received_back") {
      conditions.push(eq(demosTable.status, "received_back"));
    } else if (query.status === "dispatched") {
      conditions.push(sql`${demosTable.status} != 'received_back'`);
    }

    if (query.fromDate) {
      conditions.push(gte(demosTable.dispatchDate, query.fromDate));
    }
    if (query.toDate) {
      conditions.push(lte(demosTable.dispatchDate, query.toDate));
    }

    let demos;
    if (conditions.length > 0) {
      demos = await db
        .select()
        .from(demosTable)
        .where(and(...conditions))
        .orderBy(sql`${demosTable.dispatchDate} DESC`);
    } else {
      demos = await db
        .select()
        .from(demosTable)
        .orderBy(sql`${demosTable.dispatchDate} DESC`);
    }

    let result = demos.map(formatDemo);

    if (query.clientName) {
      const search = query.clientName.toLowerCase();
      result = result.filter((d) =>
        d.clientName.toLowerCase().includes(search)
      );
    }

    res.json(result);
  } catch (err) {
    console.error("List demos error:", String(err));
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/demos", async (req, res) => {
  try {
    const b = req.body;
    if (!b.clientName || !b.contactPerson || !b.contactPhone || !b.chairModel || !b.chairId || !b.dispatchDate || !b.expectedReturnDate) {
      res.status(400).json({ error: "Missing required fields" });
      return;
    }
    const [created] = await db
      .insert(demosTable)
      .values({
        clientName: String(b.clientName),
        contactPerson: String(b.contactPerson),
        contactPhone: String(b.contactPhone),
        address: b.address ? String(b.address) : null,
        chairModel: String(b.chairModel),
        chairId: String(b.chairId),
        dispatchDate: String(b.dispatchDate),
        expectedReturnDate: String(b.expectedReturnDate),
        notes: b.notes ? String(b.notes) : null,
        status: "dispatched",
      })
      .returning();
    res.status(201).json(formatDemo(created));
  } catch (err) {
    console.error("Create demo error:", String(err));
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/demos/:id", async (req, res) => {
  try {
    const { id } = GetDemoParams.parse(req.params);
    const [demo] = await db
      .select()
      .from(demosTable)
      .where(eq(demosTable.id, id));
    if (!demo) {
      res.status(404).json({ error: "Demo not found" });
      return;
    }
    res.json(formatDemo(demo));
  } catch (err) {
    console.error("Get demo error:", String(err));
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/demos/:id", async (req, res) => {
  try {
    const { id } = UpdateDemoParams.parse(req.params);
    const b = req.body;

    const [existing] = await db
      .select()
      .from(demosTable)
      .where(eq(demosTable.id, id));
    if (!existing) {
      res.status(404).json({ error: "Demo not found" });
      return;
    }

    const updateData: Partial<typeof demosTable.$inferInsert> = {
      updatedAt: new Date(),
    };

    if (b.clientName !== undefined) updateData.clientName = String(b.clientName);
    if (b.contactPerson !== undefined) updateData.contactPerson = String(b.contactPerson);
    if (b.contactPhone !== undefined) updateData.contactPhone = String(b.contactPhone);
    if (b.address !== undefined) updateData.address = b.address ? String(b.address) : null;
    if (b.chairModel !== undefined) updateData.chairModel = String(b.chairModel);
    if (b.chairId !== undefined) updateData.chairId = String(b.chairId);
    if (b.dispatchDate !== undefined) updateData.dispatchDate = String(b.dispatchDate);
    if (b.expectedReturnDate !== undefined) updateData.expectedReturnDate = String(b.expectedReturnDate);
    if (b.actualReturnDate !== undefined) updateData.actualReturnDate = b.actualReturnDate ? String(b.actualReturnDate) : null;
    if (b.status !== undefined) {
      const normalized = b.status === "received_back" ? "received_back" : "dispatched";
      updateData.status = normalized as any;
    }
    if (b.notes !== undefined) updateData.notes = b.notes ? String(b.notes) : null;

    const [updated] = await db
      .update(demosTable)
      .set(updateData)
      .where(eq(demosTable.id, id))
      .returning();

    res.json(formatDemo(updated));
  } catch (err) {
    console.error("Update demo error:", String(err));
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/demos/:id", async (req, res) => {
  try {
    const { id } = DeleteDemoParams.parse(req.params);
    const [deleted] = await db
      .delete(demosTable)
      .where(eq(demosTable.id, id))
      .returning();
    if (!deleted) {
      res.status(404).json({ error: "Demo not found" });
      return;
    }
    res.status(204).send();
  } catch (err) {
    console.error("Delete demo error:", String(err));
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
