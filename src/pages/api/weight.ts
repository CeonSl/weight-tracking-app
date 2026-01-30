import type { APIRoute } from "astro";
import pool, { initDatabase } from "@/lib/db";

// Inicializar la base de datos al cargar el módulo
initDatabase().catch(console.error);

export const GET: APIRoute = async () => {
  try {
    const result = await pool.query(
      "SELECT id, weight, date, notes FROM weight_entries ORDER BY date DESC LIMIT 30",
    );

    return new Response(JSON.stringify(result.rows), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
      },
    });
  } catch (error) {
    console.error("Error fetching weight entries:", error);
    return new Response(
      JSON.stringify({ error: "Failed to fetch weight entries" }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
        },
      },
    );
  }
};

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const { weight, date, notes } = body;

    if (!weight || !date) {
      return new Response(
        JSON.stringify({ error: "Weight and date are required" }),
        {
          status: 400,
          headers: {
            "Content-Type": "application/json",
          },
        },
      );
    }

    const result = await pool.query(
      "INSERT INTO weight_entries (weight, date, notes) VALUES ($1, $2, $3) ON CONFLICT (date) DO UPDATE SET weight = $1, notes = $3 RETURNING *",
      [weight, date, notes || null],
    );

    return new Response(JSON.stringify(result.rows[0]), {
      status: 201,
      headers: {
        "Content-Type": "application/json",
      },
    });
  } catch (error) {
    console.error("Error creating weight entry:", error);
    return new Response(
      JSON.stringify({ error: "Failed to create weight entry" }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
        },
      },
    );
  }
};

export const DELETE: APIRoute = async ({ request }) => {
  try {
    const url = new URL(request.url);
    const id = url.searchParams.get("id");

    if (!id) {
      return new Response(JSON.stringify({ error: "ID is required" }), {
        status: 400,
        headers: {
          "Content-Type": "application/json",
        },
      });
    }

    await pool.query("DELETE FROM weight_entries WHERE id = $1", [id]);

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
      },
    });
  } catch (error) {
    console.error("Error deleting weight entry:", error);
    return new Response(
      JSON.stringify({ error: "Failed to delete weight entry" }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
        },
      },
    );
  }
};
