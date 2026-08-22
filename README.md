# Biba Crochet E-Shop

make  a website for me 
{
  "project": {
    "name": "Biba Crochet",
    "slogan": "We made with love",
    "type": "ecommerce_website"
  },

  "frontend": {
    "technology": ["HTML", "CSS", "JavaScript", "React"],
    "pages": [
      "Home",
      "Product Details",
      "Cart",
      "Checkout",
      "Order Confirmation"
    ],
    "features": {
      "product_actions": ["add_to_cart", "remove_from_cart"],
      "checkout_form": ["name", "phone", "address"],
      "buttons": ["place_order", "order_via_whatsapp"]
    }
  },

  "admin_panel": {
    "features": [
      "add_product",
      "edit_product",
      "delete_product",
      "view_orders"
    ]
  },

  "backend": {
    "technology": ["Node.js", "Express"],
    "modules": [
      "product_management",
      "order_management",
      "email_service",
      "whatsapp_integration"
    ]
  },

  "database": {
    "type": "MongoDB",
    "collections": {
      "products": {
        "fields": [
          "id",
          "name",
          "price",
          "image",
          "description",
          "stock"
        ]
      },
      "orders": {
        "fields": [
          "order_id",
          "customer_name",
          "phone",
          "address",
          "product_list",
          "total_price",
          "order_date"
        ]
      }
    }
  },

  "order_flow": [
    "user_selects_product",
    "add_to_cart",
    "fill_checkout_form",
    "click_place_order",
    "store_order_in_database",
    "send_email_to_retailer",
    "optional_whatsapp_redirect"
  ],

  "email_service": {
    "provider": "SMTP",
    "tool": "Nodemailer",
    "recipient": "mte.tayyab@mail.com",
    "trigger": "on_order_placed",
    "content_fields": [
      "customer_name",
      "phone",
      "address",
      "product_list",
      "total_price"
    ]
  },

  "whatsapp_integration": {
    "enabled": true,
    "base_url": "https://wa.me/",
    "message_template": "Order from Biba Crochet - We made with love:\nName: {name}\nProduct: {product}\nAddress: {address}"
  },

  "branding": {
    "header": "Biba Crochet - We made with love",
    "footer": "We made with love",
    "confirmation_message": "Thank you for your order! ❤️"
  }
}

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://biba-crochet.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/bf1bbb57-9897-4359-b798-77e1bd9cba72).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
