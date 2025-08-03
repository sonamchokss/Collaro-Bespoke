# Design Choices & Technical Decisions

## 1. How did I manage app state?

I used **React's built-in state management** with hooks rather than external libraries like Redux or Zustand. Here's my approach:

### Local Component State
- **CustomerTable**: Manages customers list, pagination, sorting, and search parameters
- **CustomerRow**: Handles individual row state (expanded/collapsed, editing modes, temporary values)

### State Structure
\`\`\`typescript
// Main table state
const [customers, setCustomers] = useState<Customer[]>([])
const [page, setPage] = useState(0)
const [orderBy, setOrderBy] = useState<keyof Customer>('name')
const [order, setOrder] = useState<'asc' | 'desc'>('asc')

// Row-level state
const [editingStatus, setEditingStatus] = useState(false)
const [tempStatus, setTempStatus] = useState(customer.status)
const [editingSize, setEditingSize] = useState<string | null>(null)
\`\`\`

### Why This Approach?
- **Simplicity**: No additional dependencies or boilerplate
- **Performance**: Local state prevents unnecessary re-renders
- **Maintainability**: Easy to understand and debug
- **Scope**: Perfect for this dashboard's complexity level

## 2. Why separate customer/order API endpoints?

I designed two distinct API routes following REST principles:

### \`/api/customers\`
- **Purpose**: List customers with pagination, search, and sorting
- **Optimized for**: Table display and navigation
- **Data**: Customer summary information only

### \`/api/customers/[id]/orders\`
- **Purpose**: Detailed order history for specific customer
- **Optimized for**: On-demand loading when rows expand
- **Data**: Complete order details with items and custom sizes

### Benefits of Separation:

1. **Performance**: 
   - Initial page load only fetches customer summaries
   - Order details loaded lazily when needed
   - Reduces initial payload size significantly

2. **Caching Strategy**:
   - Customer list can be cached differently than order details
   - Orders can be cached per customer ID

3. **Scalability**:
   - Easy to add different pagination/filtering for orders
   - Can optimize each endpoint independently
   - Follows single responsibility principle

4. **Real-world Alignment**:
   - Mirrors typical database query patterns
   - Separates concerns between customer management and order history

## 3. What was the hardest part of inline editing and how I solved it?

### The Challenge: **Managing Multiple Edit States**

The most complex aspect was handling simultaneous editing of:
- Customer status (one per row)
- Multiple custom sizes (multiple per expanded row)
- Maintaining temporary values during editing
- Proper state cleanup on save/cancel

### My Solution:

#### 1. **Granular State Management**
\`\`\`typescript
// Separate states for different edit modes
const [editingStatus, setEditingStatus] = useState(false)
const [editingSize, setEditingSize] = useState<string | null>(null)
const [tempSizes, setTempSizes] = useState<{[key: string]: CustomSize}>({})
\`\`\`

#### 2. **Unique Identifiers**
- Used \`orderItemId\` to track which size is being edited
- Prevented conflicts when editing multiple items

#### 3. **Temporary Value Pattern**
- Store original values separately from temporary edit values
- Only commit changes on explicit save action
- Reset to original on cancel

#### 4. **State Isolation**
- Each CustomerRow manages its own edit state
- No interference between different customers' edit modes

### Key Learnings:
- **Immutable Updates**: Always create new objects when updating nested state
- **Defensive Programming**: Handle edge cases like rapid clicking
- **UX Considerations**: Clear visual feedback for edit/save/cancel states

## 4. What would I improve with 1 extra day?

### High Priority Improvements:

#### 1. **Enhanced Error Handling**
- Retry mechanisms for failed API calls
- Better error messages with actionable feedback
- Offline state detection and handling
- Form validation for size inputs (min/max values)

#### 2. **Performance Optimizations**
- **React.memo** for CustomerRow components to prevent unnecessary re-renders
- **Debounced search** to reduce API calls while typing
- **Virtual scrolling** for large customer lists
- **Optimistic updates** for better perceived performance

#### 3. **Advanced Features**
- **Bulk operations**: Select multiple customers for status updates
- **Export functionality**: CSV/PDF export of customer data
- **Advanced filtering**: Date ranges, revenue brackets, status combinations
- **Real-time updates**: WebSocket integration for live data

#### 4. **User Experience**
- **Keyboard navigation**: Tab through editable fields
- **Undo/Redo**: For accidental changes
- **Confirmation dialogs**: For destructive actions
- **Loading skeletons**: Better loading states than spinners

#### 5. **Code Quality**
- **Unit tests**: Jest/React Testing Library for components
- **Integration tests**: API endpoint testing
- **Error boundaries**: Graceful error handling
- **Accessibility**: ARIA labels, keyboard support, screen reader compatibility

#### 6. **Data Management**
- **Caching layer**: React Query or SWR for better data management
- **Persistence**: Save edit states to localStorage
- **Data validation**: Zod schemas for type-safe API responses

### Implementation Priority:
1. Error handling & validation (critical for production)
2. Performance optimizations (user experience)
3. Advanced features (business value)
4. Testing & accessibility (long-term maintainability)

The current implementation provides a solid foundation that could be enhanced incrementally based on user feedback and business requirements.
