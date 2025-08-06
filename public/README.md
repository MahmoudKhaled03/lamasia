# La Masia Store Website

A Next.js e-commerce website for selling sports merchandise built with Next.js, TypeScript, and Tailwind CSS.

## Features

### Customer-Facing
- **Product Browsing**: View products by category, with detailed product information
- **Product Details**: View multiple images, description, select size and quantity
- **Shopping Cart**: Add products to cart, update quantities, and remove items
- **Checkout**: Enter delivery and payment information
- **Responsive Design**: Works on mobile, tablet, and desktop

### Admin
- **Admin Dashboard**: Overview of store statistics
- **Product Management**: CRUD operations for products
- **Order Management**: View and manage orders, update order status

## Tech Stack
- **Frontend**: Next.js, TypeScript, React, Tailwind CSS
- **State Management**: React hooks and localStorage (for demo purposes)
- **Styling**: Tailwind CSS with custom theme

## Project Structure
- `/src/app`: Next.js 13 App Router pages
- `/src/components`: Reusable UI components
- `/src/lib`: Utility functions and data
- `/src/types`: TypeScript type definitions

## Running the Project
Since this is a simple Next.js project without server-side dependencies, you can run it locally with:

```bash
npm install
npm run dev
```

## Notes
This is a demonstration project with the following limitations:
- Data is stored in localStorage for demo purposes
- No actual payment processing
- No user authentication (besides admin login)

## Future Improvements
- Add user authentication
- Implement real database storage
- Add payment gateway integration
- Implement server-side validation
- Add more product filters
- Improve SEO optimization 