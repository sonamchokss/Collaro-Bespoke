# Bespoke Clothing Customer Dashboard

A Next.js application for managing customers and orders for a fictional bespoke clothing company.

## Features

- **Customer Management**: View, search, and sort customers
- **Order Details**: Expandable rows showing detailed order history
- **Inline Editing**: Edit customer status and custom clothing sizes
- **Client-side Operations**: Pagination, sorting, and search (optimized for v0 environment)
- **Mock Data**: 100+ generated customers with realistic data

## Installation & Setup

1. **Clone and install dependencies:**
 \`\`\`bash
 npm install
 \`\`\`

2. **Run the development server:**
 \`\`\`bash
 npm run dev
 \`\`\`

3. **Open your browser:**
 Navigate to [http://localhost:3000](http://localhost:3000)

## Project Structure

\`\`\`
├── components/
│   └── CustomerTable.tsx    # Main table component with expandable rows
├── lib/
│   └── mockData.ts         # Mock data generation using Faker.js
├── pages/
│   ├── _app.tsx           # App wrapper with MUI theme
│   └── index.tsx          # Main page
├── types/
│   └── index.ts           # TypeScript interfaces
└── package.json
\`\`\`

## Key Features

### 1. Customer Table
- Client-side pagination using MUI TablePagination
- Client-side sorting with TableSortLabel
- Search functionality across name and email
- Status indicators with colored chips

### 2. Expandable Rows
- Click chevron to expand and view order details
- Simulated loading of order data
- Loading states and error handling
- Nested table showing order items with custom sizes

### 3. Inline Editing
- **Customer Status**: Click edit to change status (Active/Inactive/Pending)
- **Custom Sizes**: Edit chest, waist, and hip measurements for each clothing item
- Save/Cancel functionality with console logging

## Technologies Used

- **Next.js 14**: React framework
- **Material-UI (MUI)**: Component library and theming
- **TypeScript**: Type safety and better development experience
- **Faker.js**: Realistic mock data generation
- **date-fns**: Date formatting and manipulation

## Development Notes

- All data is mocked - no database required
- State management uses React hooks (useState, useEffect)
- Client-side data processing for v0 compatibility
- Responsive design with MUI breakpoints
- Console logging for edit operations (as requested)
