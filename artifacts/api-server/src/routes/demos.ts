import { Router, type IRouter } from "express";
import { db, demosTable } from "@workspace/db";
import { eq, and, gte, lte, sql } from "drizzle-orm";
import {
  CreateDemoBody,
  UpdateDemoBody,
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

function formatDemo(demo: typeof demosTable.$inferSelect) {
  return {
    id: demo.id,
    clientName: demo.clientName,
    contactPerson: demo.contactPerson,
    contactEmail: demo.contactEmail,
    contactPhone: demo.contactPhone,
    chairModel: demo.chairModel,
    chairId: demo.chairId,
    dispatchDate: demo.dispatchDate,
    expectedReturnDate: demo.expectedReturnDate,
    actualReturnDate: demo.actualReturnDate ?? null,
    status: demo.status,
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
      dispatched: all.filter((d) => d.status === "dispatched").length,
      withClient: all.filter((d) => d.status === "with_client").length,
      returnInitiated: all.filter((d) => d.status === "return_initiated").length,
      receivedBack: all.filter((d) => d.status === "received_back").length,
      overdue: all.filter(
        (d) => d.status !== "received_back" && d.expectedReturnDate < today
      ).length,
    };
    res.json(stats);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/demos", async (req, res) => {
  try {
    const query = ListDemosQueryParams.parse(req.query);
    let conditions = [];

    if (query.status) {
      conditions.push(eq(demosTable.status, query.status));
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
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/demos", async (req, res) => {
  try {
    const body = CreateDemoBody.parse(req.body);
    const [created] = await db
      .insert(demosTable)
      .values({
        clientName: body.clientName,
        contactPerson: body.contactPerson,
        contactEmail: body.contactEmail,
        contactPhone: body.contactPhone,
        chairModel: body.chairModel,
        chairId: body.chairId,
        dispatchDate: body.dispatchDate,
        expectedReturnDate: body.expectedReturnDate,
        notes: body.notes ?? null,
        status: "dispatched",
      })
      .returning();
    res.status(201).json(formatDemo(created));
  } catch (err: unknown) {
    console.error(err);
    if (err && typeof err === "object" && "issues" in err) {
      res.status(400).json({ error: "Validation error", details: String(err) });
    } else {
      res.status(500).json({ error: "Internal server error" });
    }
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
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/demos/:id", async (req, res) => {
  try {
    const { id } = UpdateDemoParams.parse(req.params);
    const body = UpdateDemoBody.parse(req.body);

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

    if (body.clientName !== undefined) updateData.clientName = body.clientName;
    if (body.contactPerson !== undefined) updateData.contactPerson = body.contactPerson;
    if (body.contactEmail !== undefined) updateData.contactEmail = body.contactEmail;
    if (body.contactPhone !== undefined) updateData.contactPhone = body.contactPhone;
    if (body.chairModel !== undefined) updateData.chairModel = body.chairModel;
    if (body.chairId !== undefined) updateData.chairId = body.chairId;
    if (body.dispatchDate !== undefined) updateData.dispatchDate = body.dispatchDate;
    if (body.expectedReturnDate !== undefined) updateData.expectedReturnDate = body.expectedReturnDate;
    if (body.actualReturnDate !== undefined) updateData.actualReturnDate = body.actualReturnDate ?? null;
    if (body.status !== undefined) updateData.status = body.status;
    if (body.notes !== undefined) updateData.notes = body.notes ?? null;

    const [updated] = await db
      .update(demosTable)
      .set(updateData)
      .where(eq(demosTable.id, id))
      .returning();

    res.json(formatDemo(updated));
  } catch (err) {
    console.error(err);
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
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
