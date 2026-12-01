import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";

import { PRODUCT_CATEGORIES } from "@/lib/shop";

import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "list_products",
  title: "Browse shop products",
  description: "List Biba Crochet products, optionally filtered to one product category.",
  inputSchema: {
    category: z.enum(PRODUCT_CATEGORIES).optional().describe("Optional category to browse."),
  },
  annotations: { readOnlyHint: true, openWorldHint: false, untrustedContentHint: true },
  handler: async ({ category }, ctx) => {
    if (!ctx.isAuthenticated()) {
      return {
        content: [{ type: "text", text: "Sign in to Biba Crochet to use shop tools." }],
        isError: true,
      };
    }

    const supabase = supabaseForUser(ctx);
    let query = supabase
      .from("products")
      .select("id, name, price, image_url, description, stock, category, sale_price, sale_active")
      .order("created_at", { ascending: true })
      .limit(100);
    if (category) query = query.eq("category", category);

    const { data, error } = await query;
    if (error) {
      return {
        content: [{ type: "text", text: "Could not load products right now." }],
        isError: true,
      };
    }

    const products = (data ?? []).map((product) => ({
      id: product.id,
      name: product.name,
      price: Number(product.price),
      sale_price: product.sale_active ? Number(product.sale_price ?? product.price) : null,
      image_url: product.image_url,
      description: product.description,
      stock: product.stock,
      category: product.category,
    }));
    const summary = products.length
      ? products.map((product) => `${product.id}: ${product.name} — Rs ${product.price}`).join("\n")
      : "No products found in that category.";

    return {
      content: [{ type: "text", text: summary }],
      structuredContent: { products },
    };
  },
});