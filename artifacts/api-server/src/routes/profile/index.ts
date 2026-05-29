import { Router, type Request } from "express";
import { db, users, userKundlis } from "@workspace/db";
import { and, eq } from "drizzle-orm";
import { requireAuth, type JwtPayload } from "../../middleware/auth.js";

const router = Router();

type AuthRequest = Request & { user: JwtPayload };

// PUT /api/profile  — update display name
router.put("/", requireAuth, async (req, res) => {
  const { userId } = (req as AuthRequest).user;
  const { name } = req.body as { name?: string };
  if (!name?.trim()) { res.status(400).json({ error: "name required" }); return; }

  const [updated] = await db
    .update(users)
    .set({ name: name.trim() })
    .where(eq(users.id, userId))
    .returning();

  res.json({ user: { id: updated.id, phone: updated.phone, name: updated.name } });
});

// GET /api/profile/kundlis  — list saved kundlis
router.get("/kundlis", requireAuth, async (req, res) => {
  const { userId } = (req as AuthRequest).user;
  const kundlis = await db
    .select()
    .from(userKundlis)
    .where(eq(userKundlis.userId, userId))
    .orderBy(userKundlis.createdAt);
  res.json({ kundlis });
});

// POST /api/profile/kundlis  — save a new kundli
router.post("/kundlis", requireAuth, async (req, res) => {
  const { userId } = (req as AuthRequest).user;
  const { name, dob, birthTime, birthPlace } = req.body as {
    name?: string; dob?: string; birthTime?: string; birthPlace?: string;
  };
  if (!name || !dob || !birthTime || !birthPlace) {
    res.status(400).json({ error: "name, dob, birthTime, birthPlace required" });
    return;
  }
  const [kundli] = await db
    .insert(userKundlis)
    .values({ userId, name, dob, birthTime, birthPlace })
    .returning();
  res.status(201).json({ kundli });
});

// DELETE /api/profile/kundlis/:id
router.delete("/kundlis/:id", requireAuth, async (req, res) => {
  const { userId } = (req as AuthRequest).user;
  const id = Number(req.params.id);
  const deleted = await db
    .delete(userKundlis)
    .where(and(eq(userKundlis.id, id), eq(userKundlis.userId, userId)))
    .returning();
  if (deleted.length === 0) {
    res.status(404).json({ error: "Kundli not found" });
    return;
  }
  res.json({ success: true });
});

export default router;
