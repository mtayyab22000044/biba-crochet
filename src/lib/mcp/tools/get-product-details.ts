import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";

import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "get_product_details",
  title: "Get product details",
  description: "Retrieve the publicly visible description, price, category, and stock for a product ID.",
  inputSchema: {
    product_id: z.string().uuid().describe("Product ID returned by list_products."),
  },
  annotations: { readOnlyHint: true, openWorldHint: false, untrustedContentHint: true },
  handler: async ({ product_id }, ctx) => {
    if (!ctx.isAuthenticated()) {
      return {
        content: [{ type: "text", text: "Sign in to Biba Crochet to use shop tools." }],
        isError: true,
      };
    }

    const { data, error } = await supabaseForUser(ctx)
      .from("products")
      .select("id, name, price, image_url, description, stock, category, sale_price, sale_active")
      .eq("id", product_id)
      .maybeSingle();
    if (error) {
      return {
        content: [{ type: "text", text: "Could not load this product right now." }],
        isError: true,
      };
    }
    if (!data) {
      return {
        content: [{ type: "text", text: "That product is not available." }],
        isError: true,
      };
    }

    const product = {
      id: data.id,
      name: data.name,
      price: Number(data.price),
      sale_price: data.sale_active ? Number(data.sale_price ?? data.price) : null,
      image_url: data.image_url,
      description: data.description,
      stock: data.stock,
      category: data.category,
    };

    return {
      content: [{
        type: "text",
        text: `${product.name} — Rs ${product.price}; ${product.stock} in stock. ${product.description ?? ""}`,
      }],
      structuredContent: { product },
    };
  },
});