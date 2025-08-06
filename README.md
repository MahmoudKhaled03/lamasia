# La Masia Store - Order Management System

This repository contains a Next.js-based e-commerce site for La Masia Store, with a complete end-to-end order management system.

## Features

- Product catalog with images, descriptions, and pricing
- Shopping cart functionality
- Checkout process with customer information collection
- Order placement with persistent storage in a database
- Admin dashboard for order management
- Order status updates (Pending, Processing, Shipped, Delivered, Cancelled)

## Technology Stack

- **Frontend**: Next.js, React, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: SQLite (via Prisma ORM)
- **State Management**: Custom React hooks and context
- **Data Service**: Centralized data service for API interactions

## Setup Instructions

1. **Install Dependencies**

```bash
npm install
```

2. **Set Up the Database**

```bash
# Generate Prisma client
npm run prisma:generate

# Create database and run migrations
npm run prisma:migrate

# Seed the database with test data
npm run db:seed
```

3. **Run the Development Server**

```bash
npm run dev
```

4. **Access the Application**

- **Store Frontend**: http://localhost:3000
- **Admin Dashboard**: http://localhost:3000/admin
- **Orders Management**: http://localhost:3000/admin/orders

## Testing the Order Flow

1. **Browse Products**
   - Visit the home page and navigate to the Products section
   - Click on a product to view details

2. **Add to Cart**
   - Select a size and quantity
   - Click "Add to Cart"
   - You can add multiple items to your cart

3. **Checkout**
   - Go to your cart by clicking the cart icon
   - Click "Checkout" to proceed
   - Fill in the customer information form with all required fields
   - Choose a payment method
   - Click "Place Order"

4. **Admin Order Management**
   - Go to the admin dashboard at `/admin`
   - Navigate to "Orders" to see all placed orders
   - Click on an order to view details
   - Update the order status as needed

## Database Schema

### Products
- `id`: Unique identifier
- `name`: Product name
- `description`: Product description
- `price`: Product price
- `images`: Array of image URLs
- `sizes`: Available sizes
- `category`: Product category
- `inStock`: Availability status

### Orders
- `id`: Unique identifier
- `customer`: Relation to customer
- `items`: Relation to order items
- `subtotal`: Order subtotal
- `shipping`: Shipping cost
- `total`: Total order amount
- `status`: Order status (pending, processing, shipped, delivered, cancelled)
- `paymentMethod`: Payment method used
- `createdAt`: Order creation timestamp
- `updatedAt`: Last update timestamp

### Customers
- `id`: Unique identifier
- `name`: Customer name
- `phone`: Customer phone number
- `address`: Customer address
- `city`: Customer city
- `postalCode`: Customer postal code
- `country`: Customer country
- `fullAddress`: Combined address string

## API Routes

### Orders
- `GET /api/orders`: Get all orders
- `POST /api/orders`: Create a new order
- `GET /api/orders/[id]`: Get a specific order
- `PATCH /api/orders/[id]`: Update order status

## Troubleshooting

- If you encounter issues with database access, ensure your Prisma schema is properly configured and migrations have been run.
- For issues with order creation, check the server logs for detailed error messages.

## Database Setup

The project uses PostgreSQL (Neon) as the database. To set up locally:

1. Create a Neon project and get your connection string
2. Add the connection string to `.env.local`:
   ```
   DATABASE_URL="postgres://user:password@host:5432/neondb?sslmode=require"
   ```
3. Apply the schema:
   ```bash
   npx prisma migrate dev --name init
   ``` 