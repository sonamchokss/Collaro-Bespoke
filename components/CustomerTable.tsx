"use client"

import type React from "react"
import { useState, useEffect } from "react"
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TableSortLabel,
  Paper,
  Chip,
  IconButton,
  Collapse,
  Box,
  Typography,
  TextField,
  CircularProgress,
  Alert,
  Select,
  MenuItem,
  FormControl,
  Container,
  Grid,
  Button,
  Avatar,
  Divider,
  Menu,
  // Remove: Popper, ClickAwayListener, Grow, MenuList
} from "@mui/material"
import {
  KeyboardArrowDown,
  KeyboardArrowUp,
  Edit,
  Save,
  Cancel,
  ArrowForward,
  Star,
  TrendingUp,
  People,
  ShoppingBag,
  EmojiEvents,
  Phone,
  Email,
  LocationOn,
  Instagram,
  Twitter,
  Facebook,
} from "@mui/icons-material"
import type { Customer, Order, CustomerListResponse } from "../types"
import { format } from "date-fns"
import { mockCustomers, mockOrders } from "../lib/mockData"

interface CustomerRowProps {
  customer: Customer
  onStatusUpdate: (customerId: string, newStatus: string) => void
}

function CustomerRow({ customer, onStatusUpdate }: CustomerRowProps) {
  const [open, setOpen] = useState(false)
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [editingStatus, setEditingStatus] = useState(false)
  const [tempStatus, setTempStatus] = useState(customer.status)
  const [editingSize, setEditingSize] = useState<string | null>(null)
  const [tempSizes, setTempSizes] = useState<{ [key: string]: { chest: number; waist: number; hips: number } }>({})

  const handleExpandClick = async () => {
    if (!open && orders.length === 0) {
      setLoading(true)
      setError(null)
      try {
        await new Promise((resolve) => setTimeout(resolve, 500))
        const customerOrders = mockOrders[customer.id] || []
        setOrders(customerOrders)
      } catch (err) {
        console.error("Error fetching orders:", err)
        setError("Failed to load orders")
      } finally {
        setLoading(false)
      }
    }
    setOpen(!open)
  }

  const handleStatusSave = () => {
    onStatusUpdate(customer.id, tempStatus)
    setEditingStatus(false)
    console.log(`Updated customer ${customer.id} status to ${tempStatus}`)
  }

  const handleStatusCancel = () => {
    setTempStatus(customer.status)
    setEditingStatus(false)
  }

  const handleSizeEdit = (orderItemId: string, currentSize: { chest: number; waist: number; hips: number }) => {
    setEditingSize(orderItemId)
    setTempSizes({
      ...tempSizes,
      [orderItemId]: currentSize,
    })
  }

  const handleSizeSave = (orderItemId: string) => {
    console.log(`Updated item ${orderItemId} size:`, tempSizes[orderItemId])
    setEditingSize(null)
  }

  const handleSizeCancel = () => {
    setEditingSize(null)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "success"
      case "inactive":
        return "error"
      case "pending":
        return "warning"
      default:
        return "default"
    }
  }

  return (
    <>
      <TableRow sx={{ "&:hover": { backgroundColor: "rgba(0,0,0,0.02)" } }}>
        <TableCell>
          <IconButton
            size="small"
            onClick={handleExpandClick}
            sx={{
              transition: "all 0.3s ease",
              "&:hover": { backgroundColor: "rgba(25,118,210,0.1)" },
            }}
          >
            {open ? <KeyboardArrowUp /> : <KeyboardArrowDown />}
          </IconButton>
        </TableCell>
        <TableCell>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Avatar sx={{ width: 32, height: 32, backgroundColor: "#1976d2" }}>{customer.name.charAt(0)}</Avatar>
            <Typography variant="body1" sx={{ fontWeight: 500 }}>
              {customer.name}
            </Typography>
          </Box>
        </TableCell>
        <TableCell>
          {editingStatus ? (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <FormControl size="small">
                <Select value={tempStatus} onChange={(e) => setTempStatus(e.target.value as any)}>
                  <MenuItem value="active">Active</MenuItem>
                  <MenuItem value="inactive">Inactive</MenuItem>
                  <MenuItem value="pending">Pending</MenuItem>
                </Select>
              </FormControl>
              <IconButton size="small" onClick={handleStatusSave}>
                <Save />
              </IconButton>
              <IconButton size="small" onClick={handleStatusCancel}>
                <Cancel />
              </IconButton>
            </Box>
          ) : (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Chip
                label={customer.status}
                color={getStatusColor(customer.status) as any}
                size="small"
                sx={{ fontWeight: 500 }}
              />
              <IconButton size="small" onClick={() => setEditingStatus(true)}>
                <Edit />
              </IconButton>
            </Box>
          )}
        </TableCell>
        <TableCell>{customer.email}</TableCell>
        <TableCell>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <ShoppingBag sx={{ fontSize: 16, color: "#666" }} />
            {customer.orderCount}
          </Box>
        </TableCell>
        <TableCell>
          <Typography variant="body1" sx={{ fontWeight: 600, color: "#1976d2" }}>
            ${customer.revenue.toLocaleString()}
          </Typography>
        </TableCell>
      </TableRow>
      <TableRow>
        <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={6}>
          <Collapse in={open} timeout="auto" unmountOnExit>
            <Box sx={{ margin: 1 }}>
              <Typography variant="h6" gutterBottom component="div">
                Order History
              </Typography>
              {loading && (
                <Box sx={{ display: "flex", justifyContent: "center", p: 2 }}>
                  <CircularProgress />
                </Box>
              )}
              {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {error}
                </Alert>
              )}
              {orders.length > 0 && (
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Order ID</TableCell>
                      <TableCell>Order Date</TableCell>
                      <TableCell>Total Amount</TableCell>
                      <TableCell>Items</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {orders.map((order) => (
                      <TableRow key={order.orderId}>
                        <TableCell>{order.orderId.slice(0, 8)}...</TableCell>
                        <TableCell>{format(new Date(order.orderDate), "MMM dd, yyyy")}</TableCell>
                        <TableCell>${order.totalAmount.toLocaleString()}</TableCell>
                        <TableCell>
                          {order.items.map((item) => (
                            <Box key={item.orderItemId} sx={{ mb: 1, p: 1, border: "1px solid #eee", borderRadius: 1 }}>
                              <Typography variant="body2">
                                <strong>{item.itemName}</strong> - ${item.price}
                              </Typography>
                              {editingSize === item.orderItemId ? (
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mt: 1 }}>
                                  <TextField
                                    size="small"
                                    label="Chest"
                                    type="number"
                                    value={tempSizes[item.orderItemId]?.chest || item.customSize.chest}
                                    onChange={(e) =>
                                      setTempSizes({
                                        ...tempSizes,
                                        [item.orderItemId]: {
                                          ...tempSizes[item.orderItemId],
                                          chest: Number.parseInt(e.target.value),
                                        },
                                      })
                                    }
                                    sx={{ width: 80 }}
                                  />
                                  <TextField
                                    size="small"
                                    label="Waist"
                                    type="number"
                                    value={tempSizes[item.orderItemId]?.waist || item.customSize.waist}
                                    onChange={(e) =>
                                      setTempSizes({
                                        ...tempSizes,
                                        [item.orderItemId]: {
                                          ...tempSizes[item.orderItemId],
                                          waist: Number.parseInt(e.target.value),
                                        },
                                      })
                                    }
                                    sx={{ width: 80 }}
                                  />
                                  <TextField
                                    size="small"
                                    label="Hips"
                                    type="number"
                                    value={tempSizes[item.orderItemId]?.hips || item.customSize.hips}
                                    onChange={(e) =>
                                      setTempSizes({
                                        ...tempSizes,
                                        [item.orderItemId]: {
                                          ...tempSizes[item.orderItemId],
                                          hips: Number.parseInt(e.target.value),
                                        },
                                      })
                                    }
                                    sx={{ width: 80 }}
                                  />
                                  <IconButton size="small" onClick={() => handleSizeSave(item.orderItemId)}>
                                    <Save />
                                  </IconButton>
                                  <IconButton size="small" onClick={handleSizeCancel}>
                                    <Cancel />
                                  </IconButton>
                                </Box>
                              ) : (
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                  <Typography variant="caption">
                                    Size (C/W/H): {item.customSize.chest}/{item.customSize.waist}/{item.customSize.hips}
                                  </Typography>
                                  <IconButton
                                    size="small"
                                    onClick={() => handleSizeEdit(item.orderItemId, item.customSize)}
                                  >
                                    <Edit />
                                  </IconButton>
                                </Box>
                              )}
                            </Box>
                          ))}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>
    </>
  )
}

// Client-side functions remain the same
function filterAndSortCustomers(
  customers: Customer[],
  search: string,
  sortBy: keyof Customer,
  order: "asc" | "desc",
): Customer[] {
  let filtered = customers

  if (search.trim()) {
    const searchTerm = search.toLowerCase().trim()
    filtered = customers.filter(
      (customer) =>
        customer.name.toLowerCase().includes(searchTerm) || customer.email.toLowerCase().includes(searchTerm),
    )
  }

  filtered.sort((a, b) => {
    let aValue: any = a[sortBy]
    let bValue: any = b[sortBy]

    if (typeof aValue === "string") {
      aValue = aValue.toLowerCase()
      bValue = bValue.toLowerCase()
    }

    if (order === "desc") {
      return aValue < bValue ? 1 : -1
    }
    return aValue > bValue ? 1 : -1
  })

  return filtered
}

function paginateCustomers(customers: Customer[], page: number, limit: number): CustomerListResponse {
  const startIndex = page * limit
  const endIndex = startIndex + limit
  const paginatedCustomers = customers.slice(startIndex, endIndex)

  return {
    customers: paginatedCustomers,
    total: customers.length,
    page: page + 1,
    limit,
  }
}

export default function CustomerTable() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [total, setTotal] = useState(0)
  const [orderBy, setOrderBy] = useState<keyof Customer>("name")
  const [order, setOrder] = useState<"asc" | "desc">("asc")
  const [search, setSearch] = useState("")
  const [showNewCustomerDialog, setShowNewCustomerDialog] = useState(false)
  const [showExportDialog, setShowExportDialog] = useState(false)

  const [navMenus, setNavMenus] = useState<{ [key: string]: HTMLElement | null }>({
    dashboard: null,
    analytics: null,
    settings: null,
  })

  const fetchCustomers = async () => {
    setLoading(true)
    try {
      await new Promise((resolve) => setTimeout(resolve, 300))
      const filteredAndSorted = filterAndSortCustomers(mockCustomers, search, orderBy, order)
      const result = paginateCustomers(filteredAndSorted, page, rowsPerPage)
      setCustomers(result.customers)
      setTotal(result.total)
    } catch (error) {
      console.error("Failed to fetch customers:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCustomers()
  }, [page, rowsPerPage, orderBy, order, search])

  const handleRequestSort = (property: keyof Customer) => {
    const isAsc = orderBy === property && order === "asc"
    setOrder(isAsc ? "desc" : "asc")
    setOrderBy(property)
    setPage(0)
  }

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage)
  }

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(Number.parseInt(event.target.value, 10))
    setPage(0)
  }

  const handleStatusUpdate = (customerId: string, newStatus: string) => {
    setCustomers(
      customers.map((customer) => (customer.id === customerId ? { ...customer, status: newStatus as any } : customer)),
    )
  }

  const handleNewCustomer = () => {
    setShowNewCustomerDialog(true)
    console.log("Opening new customer dialog")
  }

  const handleExportData = () => {
    // Create CSV data
    const csvData = customers.map((customer) => ({
      name: customer.name,
      email: customer.email,
      status: customer.status,
      orders: customer.orderCount,
      revenue: customer.revenue,
      created: customer.createdAt,
      lastOrder: customer.lastOrderDate,
    }))

    // Convert to CSV string
    const csvString = [
      ["Name", "Email", "Status", "Orders", "Revenue", "Created", "Last Order"],
      ...csvData.map((row) => Object.values(row)),
    ]
      .map((row) => row.map((cell) => `"${cell}"`).join(","))
      .join("\n")

    // Download CSV
    const blob = new Blob([csvString], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `collaro-customers-${new Date().toISOString().split("T")[0]}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)

    console.log("Exporting customer data as CSV")
  }

  const handleScheduleConsultation = () => {
    // Open consultation scheduling
    window.open("tel:+15551234567", "_self")
    console.log("Opening phone dialer for consultation")
  }

  const handleNavClick = (navItem: string, event: React.MouseEvent<HTMLElement>) => {
    setNavMenus((prev) => ({ ...prev, [navItem]: event.currentTarget }))
  }

  const handleNavClose = (navItem: string) => {
    setNavMenus((prev) => ({ ...prev, [navItem]: null }))
  }

  const scrollToSection = (sectionId: string) => {
    try {
      const element = document.getElementById(sectionId)
      if (element) {
        element.scrollIntoView({
          behavior: "smooth",
          block: "start",
        })
      }
    } catch (error) {
      console.error("Error scrolling to section:", error)
    }
    handleNavClose("dashboard")
  }

  return (
    <>
      {/* Enhanced Hero Section */}
      <Box
        id="hero-section"
        sx={{
          background: "linear-gradient(135deg, #0f0f23 0%, #1a1a2e 25%, #16213e 50%, #0f3460 75%, #533483 100%)",
          py: { xs: 8, md: 12 },
          px: 4,
          mb: 0,
          position: "relative",
          overflow: "hidden",
          color: "white",
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
        }}
      >
        {/* Animated Background Elements */}
        <Box
          sx={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: `
              radial-gradient(circle at 20% 80%, rgba(120, 119, 198, 0.3) 0%, transparent 50%),
              radial-gradient(circle at 80% 20%, rgba(255, 119, 198, 0.15) 0%, transparent 50%),
              radial-gradient(circle at 40% 40%, rgba(120, 219, 255, 0.1) 0%, transparent 50%)
            `,
            animation: "float 20s ease-in-out infinite",
            "@keyframes float": {
              "0%, 100%": { transform: "translateY(0px) rotate(0deg)" },
              "50%": { transform: "translateY(-20px) rotate(180deg)" },
            },
          }}
        />

        <Container maxWidth="lg" sx={{ position: "relative", zIndex: 2 }}>
          {/* Enhanced Navigation Bar */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              mb: 8,
              pb: 3,
              borderBottom: "1px solid rgba(255,255,255,0.1)",
              backdropFilter: "blur(10px)",
              backgroundColor: "rgba(255,255,255,0.05)",
              borderRadius: "20px",
              px: 4,
              py: 2,
            }}
          >
            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                letterSpacing: "0.3em",
                fontSize: "1.1rem",
                textTransform: "uppercase",
                background: "linear-gradient(45deg, #fff, #e0e0e0)",
                backgroundClip: "text",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Collaro
            </Typography>
            <Box sx={{ display: "flex", gap: 4 }}>
              {/* Dashboard Dropdown */}
              <Box>
                <Typography
                  variant="body2"
                  onClick={(e) => handleNavClick("dashboard", e)}
                  sx={{
                    opacity: 0.8,
                    cursor: "pointer",
                    transition: "all 0.3s ease",
                    position: "relative",
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    "&:hover": {
                      opacity: 1,
                      transform: "translateY(-2px)",
                    },
                    "&::after": {
                      content: '""',
                      position: "absolute",
                      bottom: -4,
                      left: 0,
                      width: Boolean(navMenus.dashboard) ? "100%" : 0,
                      height: 2,
                      backgroundColor: "#fff",
                      transition: "width 0.3s ease",
                    },
                    "&:hover::after": {
                      width: "100%",
                    },
                  }}
                >
                  Dashboard
                  <KeyboardArrowDown
                    sx={{
                      fontSize: 16,
                      transform: Boolean(navMenus.dashboard) ? "rotate(180deg)" : "rotate(0deg)",
                      transition: "transform 0.3s ease",
                    }}
                  />
                </Typography>
                <Menu
                  anchorEl={navMenus.dashboard}
                  open={Boolean(navMenus.dashboard)}
                  onClose={() => handleNavClose("dashboard")}
                  PaperProps={{
                    sx: {
                      background: "rgba(255,255,255,0.95)",
                      backdropFilter: "blur(20px)",
                      borderRadius: "16px",
                      border: "1px solid rgba(255,255,255,0.3)",
                      boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
                      mt: 1,
                      minWidth: 200,
                    },
                  }}
                >
                  {[
                    { label: "Hero Section", id: "hero-section" },
                    { label: "Services", id: "services-section" },
                    { label: "Statistics", id: "statistics-section" },
                    { label: "Testimonials", id: "testimonials-section" },
                    { label: "Customer Table", id: "customer-table-section" },
                  ].map((item) => (
                    <MenuItem
                      key={item.id}
                      onClick={() => scrollToSection(item.id)}
                      sx={{
                        px: 3,
                        py: 1.5,
                        color: "#333",
                        fontSize: "0.9rem",
                        fontWeight: 500,
                        "&:hover": {
                          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                          color: "white",
                          borderRadius: "8px",
                          mx: 1,
                        },
                      }}
                    >
                      {item.label}
                    </MenuItem>
                  ))}
                </Menu>
              </Box>

              {/* Analytics Dropdown */}
              <Box>
                <Typography
                  variant="body2"
                  onClick={(e) => handleNavClick("analytics", e)}
                  sx={{
                    opacity: 0.8,
                    cursor: "pointer",
                    transition: "all 0.3s ease",
                    position: "relative",
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    "&:hover": {
                      opacity: 1,
                      transform: "translateY(-2px)",
                    },
                    "&::after": {
                      content: '""',
                      position: "absolute",
                      bottom: -4,
                      left: 0,
                      width: Boolean(navMenus.analytics) ? "100%" : 0,
                      height: 2,
                      backgroundColor: "#fff",
                      transition: "width 0.3s ease",
                    },
                    "&:hover::after": {
                      width: "100%",
                    },
                  }}
                >
                  Analytics
                  <KeyboardArrowDown
                    sx={{
                      fontSize: 16,
                      transform: Boolean(navMenus.analytics) ? "rotate(180deg)" : "rotate(0deg)",
                      transition: "transform 0.3s ease",
                    }}
                  />
                </Typography>
                <Menu
                  anchorEl={navMenus.analytics}
                  open={Boolean(navMenus.analytics)}
                  onClose={() => handleNavClose("analytics")}
                  PaperProps={{
                    sx: {
                      background: "rgba(255,255,255,0.95)",
                      backdropFilter: "blur(20px)",
                      borderRadius: "16px",
                      border: "1px solid rgba(255,255,255,0.3)",
                      boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
                      mt: 1,
                      minWidth: 200,
                    },
                  }}
                >
                  {[
                    { label: "Revenue Reports", action: () => console.log("Opening Revenue Reports") },
                    { label: "Customer Insights", action: () => console.log("Opening Customer Insights") },
                    { label: "Order Analytics", action: () => console.log("Opening Order Analytics") },
                    { label: "Performance Metrics", action: () => console.log("Opening Performance Metrics") },
                    { label: "Export Reports", action: () => handleExportData() },
                  ].map((item) => (
                    <MenuItem
                      key={item.label}
                      onClick={() => {
                        item.action()
                        handleNavClose("analytics")
                      }}
                      sx={{
                        px: 3,
                        py: 1.5,
                        color: "#333",
                        fontSize: "0.9rem",
                        fontWeight: 500,
                        "&:hover": {
                          background: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
                          color: "white",
                          borderRadius: "8px",
                          mx: 1,
                        },
                      }}
                    >
                      {item.label}
                    </MenuItem>
                  ))}
                </Menu>
              </Box>

              {/* Settings Dropdown */}
              <Box>
                <Typography
                  variant="body2"
                  onClick={(e) => handleNavClick("settings", e)}
                  sx={{
                    opacity: 0.8,
                    cursor: "pointer",
                    transition: "all 0.3s ease",
                    position: "relative",
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    "&:hover": {
                      opacity: 1,
                      transform: "translateY(-2px)",
                    },
                    "&::after": {
                      content: '""',
                      position: "absolute",
                      bottom: -4,
                      left: 0,
                      width: Boolean(navMenus.settings) ? "100%" : 0,
                      height: 2,
                      backgroundColor: "#fff",
                      transition: "width 0.3s ease",
                    },
                    "&:hover::after": {
                      width: "100%",
                    },
                  }}
                >
                  Settings
                  <KeyboardArrowDown
                    sx={{
                      fontSize: 16,
                      transform: Boolean(navMenus.settings) ? "rotate(180deg)" : "rotate(0deg)",
                      transition: "transform 0.3s ease",
                    }}
                  />
                </Typography>
                <Menu
                  anchorEl={navMenus.settings}
                  open={Boolean(navMenus.settings)}
                  onClose={() => handleNavClose("settings")}
                  PaperProps={{
                    sx: {
                      background: "rgba(255,255,255,0.95)",
                      backdropFilter: "blur(20px)",
                      borderRadius: "16px",
                      border: "1px solid rgba(255,255,255,0.3)",
                      boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
                      mt: 1,
                      minWidth: 200,
                    },
                  }}
                >
                  {[
                    { label: "Account Settings", action: () => console.log("Opening Account Settings") },
                    { label: "User Management", action: () => console.log("Opening User Management") },
                    { label: "Notifications", action: () => console.log("Opening Notifications") },
                    { label: "Privacy & Security", action: () => console.log("Opening Privacy Settings") },
                    { label: "System Preferences", action: () => console.log("Opening System Preferences") },
                  ].map((item) => (
                    <MenuItem
                      key={item.label}
                      onClick={() => {
                        item.action()
                        handleNavClose("settings")
                      }}
                      sx={{
                        px: 3,
                        py: 1.5,
                        color: "#333",
                        fontSize: "0.9rem",
                        fontWeight: 500,
                        "&:hover": {
                          background: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
                          color: "white",
                          borderRadius: "8px",
                          mx: 1,
                        },
                      }}
                    >
                      {item.label}
                    </MenuItem>
                  ))}
                </Menu>
              </Box>
            </Box>
          </Box>

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexDirection: { xs: "column", lg: "row" },
              gap: 8,
            }}
          >
            {/* Enhanced Left Content */}
            <Box sx={{ flex: 1, maxWidth: { lg: "55%" } }}>
              <Box sx={{ mb: 4 }}>
                <Typography
                  variant="body2"
                  sx={{
                    color: "rgba(255,255,255,0.7)",
                    textTransform: "uppercase",
                    letterSpacing: "0.2em",
                    fontSize: "0.8rem",
                    mb: 3,
                    fontWeight: 500,
                  }}
                >
                  ✨ Premium Customer Management System
                </Typography>

                <Typography
                  variant="h1"
                  sx={{
                    fontSize: { xs: "3.5rem", md: "6rem", lg: "7rem" },
                    fontWeight: 900,
                    letterSpacing: "-0.04em",
                    lineHeight: 0.8,
                    mb: 2,
                    background:
                      "linear-gradient(135deg, #ffffff 0%, #f0f0f0 25%, #e0e0e0 50%, #d0d0d0 75%, #c0c0c0 100%)",
                    backgroundClip: "text",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    textShadow: "0 0 30px rgba(255,255,255,0.5)",
                  }}
                >
                  COLLARO
                </Typography>

                <Typography
                  variant="h2"
                  sx={{
                    fontSize: { xs: "2.5rem", md: "4rem", lg: "5rem" },
                    fontWeight: 300,
                    letterSpacing: "0.08em",
                    lineHeight: 0.9,
                    mb: 5,
                    background: "linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.6) 100%)",
                    backgroundClip: "text",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  BESPOKE
                </Typography>
              </Box>

              <Typography
                variant="h6"
                sx={{
                  fontSize: "1.2rem",
                  fontWeight: 300,
                  color: "rgba(255,255,255,0.8)",
                  mb: 6,
                  lineHeight: 1.8,
                  maxWidth: "520px",
                }}
              >
                Elevate your bespoke tailoring business with our sophisticated customer management platform. Track
                measurements, manage orders, and cultivate lasting relationships with discerning clientele.
              </Typography>

              {/* Ultra-Modern Search Bar */}
              <Box sx={{ position: "relative", maxWidth: "580px", mb: 6 }}>
                <TextField
                  fullWidth
                  placeholder="Search customers, orders, or measurements..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value)
                    setPage(0)
                  }}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      backgroundColor: "rgba(255,255,255,0.08)",
                      backdropFilter: "blur(20px)",
                      borderRadius: "20px",
                      fontSize: "1.1rem",
                      border: "1px solid rgba(255,255,255,0.2)",
                      boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
                      "& fieldset": {
                        border: "none",
                      },
                      "&:hover": {
                        backgroundColor: "rgba(255,255,255,0.12)",
                        border: "1px solid rgba(255,255,255,0.3)",
                        transform: "translateY(-2px)",
                        boxShadow: "0 12px 40px rgba(0,0,0,0.15)",
                      },
                      "&.Mui-focused": {
                        backgroundColor: "rgba(255,255,255,0.15)",
                        border: "1px solid rgba(255,255,255,0.4)",
                        transform: "translateY(-2px)",
                        boxShadow: "0 12px 40px rgba(0,0,0,0.2)",
                      },
                      transition: "all 0.3s ease",
                    },
                    "& .MuiOutlinedInput-input": {
                      py: 3,
                      px: 4,
                      color: "white",
                      "&::placeholder": {
                        color: "rgba(255,255,255,0.6)",
                      },
                    },
                  }}
                  InputProps={{
                    startAdornment: (
                      <Box sx={{ mr: 2, color: "rgba(255,255,255,0.6)" }}>
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5S13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
                        </svg>
                      </Box>
                    ),
                  }}
                />
              </Box>

              {/* Enhanced Action Buttons */}
              <Box sx={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
                <Button
                  variant="contained"
                  onClick={handleNewCustomer}
                  sx={{
                    px: 6,
                    py: 2,
                    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                    borderRadius: "50px",
                    fontSize: "0.9rem",
                    fontWeight: 600,
                    textTransform: "none",
                    boxShadow: "0 8px 25px rgba(102, 126, 234, 0.4)",
                    transition: "all 0.3s ease",
                    "&:hover": {
                      transform: "translateY(-3px)",
                      boxShadow: "0 12px 35px rgba(102, 126, 234, 0.6)",
                      background: "linear-gradient(135deg, #764ba2 0%, #667eea 100%)",
                    },
                  }}
                >
                  New Customer
                </Button>
                <Button
                  variant="outlined"
                  onClick={handleExportData}
                  sx={{
                    px: 6,
                    py: 2,
                    border: "2px solid rgba(255,255,255,0.3)",
                    borderRadius: "50px",
                    color: "white",
                    fontSize: "0.9rem",
                    fontWeight: 600,
                    textTransform: "none",
                    backdropFilter: "blur(10px)",
                    backgroundColor: "rgba(255,255,255,0.05)",
                    transition: "all 0.3s ease",
                    "&:hover": {
                      backgroundColor: "rgba(255,255,255,0.15)",
                      borderColor: "rgba(255,255,255,0.5)",
                      transform: "translateY(-3px)",
                      boxShadow: "0 8px 25px rgba(255,255,255,0.2)",
                    },
                  }}
                >
                  Export Data
                </Button>
              </Box>
            </Box>

            {/* Enhanced Right Visual Element */}
            <Box
              sx={{
                flex: 1,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                position: "relative",
                minHeight: "500px",
              }}
            >
              {/* Main Enhanced Circle */}
              <Box
                sx={{
                  width: { xs: 350, md: 420 },
                  height: { xs: 350, md: 420 },
                  background: "linear-gradient(135deg, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0.05) 100%)",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  position: "relative",
                  border: "2px solid rgba(255,255,255,0.2)",
                  backdropFilter: "blur(30px)",
                  boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
                  animation: "pulse 4s ease-in-out infinite",
                  "@keyframes pulse": {
                    "0%, 100%": { transform: "scale(1)" },
                    "50%": { transform: "scale(1.05)" },
                  },
                  "&::before": {
                    content: '""',
                    position: "absolute",
                    width: "120%",
                    height: "120%",
                    background: "linear-gradient(135deg, rgba(102, 126, 234, 0.1), rgba(118, 75, 162, 0.1))",
                    borderRadius: "50%",
                    zIndex: -1,
                    animation: "rotate 20s linear infinite",
                    "@keyframes rotate": {
                      "0%": { transform: "rotate(0deg)" },
                      "100%": { transform: "rotate(360deg)" },
                    },
                  },
                }}
              >
                <Box sx={{ textAlign: "center", p: 4 }}>
                  <Typography
                    variant="h1"
                    sx={{
                      fontWeight: 900,
                      mb: 2,
                      color: "white",
                      fontSize: "3rem",
                      textShadow: "0 0 20px rgba(255,255,255,0.5)",
                    }}
                  >
                    {mockCustomers.length}
                  </Typography>
                  <Typography
                    variant="h5"
                    sx={{
                      opacity: 0.9,
                      mb: 1,
                      color: "white",
                      fontWeight: 600,
                      letterSpacing: "0.1em",
                    }}
                  >
                    Customers
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{
                      opacity: 0.7,
                      color: "white",
                      fontSize: "0.9rem",
                    }}
                  >
                    Active Accounts
                  </Typography>
                </Box>
              </Box>

              {/* Enhanced Floating Stats Cards */}
              {[
                {
                  value: `$${Math.round(mockCustomers.reduce((sum, c) => sum + c.revenue, 0) / 1000)}K`,
                  label: "Revenue",
                  position: { top: "10%", right: { xs: "0%", md: "10%" } },
                  icon: <TrendingUp />,
                  gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                },
                {
                  value: mockCustomers.reduce((sum, c) => sum + c.orderCount, 0),
                  label: "Orders",
                  position: { bottom: "10%", left: { xs: "0%", md: "10%" } },
                  icon: <ShoppingBag />,
                  gradient: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
                },
                {
                  value: mockCustomers.filter((c) => c.status === "active").length,
                  label: "Active",
                  position: { top: "50%", right: { xs: "-10%", md: "-5%" } },
                  icon: <People />,
                  gradient: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
                },
              ].map((stat, index) => (
                <Box
                  key={index}
                  sx={{
                    position: "absolute",
                    ...stat.position,
                    background: stat.gradient,
                    backdropFilter: "blur(20px)",
                    borderRadius: "24px",
                    p: 3,
                    border: "1px solid rgba(255,255,255,0.2)",
                    minWidth: "160px",
                    boxShadow: "0 15px 35px rgba(0,0,0,0.2)",
                    transition: "all 0.3s ease",
                    "&:hover": {
                      transform: "translateY(-8px) scale(1.05)",
                      boxShadow: "0 20px 45px rgba(0,0,0,0.3)",
                    },
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 1 }}>
                    <Box sx={{ color: "white", opacity: 0.9 }}>{stat.icon}</Box>
                    <Typography
                      variant="h4"
                      sx={{
                        fontWeight: 800,
                        color: "white",
                        textShadow: "0 2px 10px rgba(0,0,0,0.3)",
                      }}
                    >
                      {stat.value}
                    </Typography>
                  </Box>
                  <Typography
                    variant="caption"
                    sx={{
                      color: "rgba(255,255,255,0.9)",
                      textTransform: "uppercase",
                      letterSpacing: "0.15em",
                      fontWeight: 600,
                    }}
                  >
                    {stat.label}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>
        </Container>
      </Box>

      {/* Ultra-Modern Services Section */}
      <Box id="services-section" sx={{ py: 12, background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)" }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: "center", mb: 10 }}>
            <Typography
              variant="body2"
              sx={{
                color: "#666",
                textTransform: "uppercase",
                letterSpacing: "0.2em",
                fontSize: "0.8rem",
                mb: 3,
                fontWeight: 600,
              }}
            >
              ✨ Our Premium Services
            </Typography>
            <Typography
              variant="h2"
              sx={{
                fontSize: { xs: "3rem", md: "5rem" },
                fontWeight: 900,
                letterSpacing: "-0.03em",
                lineHeight: 0.85,
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                backgroundClip: "text",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                mb: 4,
              }}
            >
              BESPOKE
              <br />
              EXCELLENCE
            </Typography>
            <Typography
              variant="h6"
              sx={{
                color: "#555",
                maxWidth: "700px",
                mx: "auto",
                lineHeight: 1.8,
                fontSize: "1.1rem",
              }}
            >
              From initial consultation to final fitting, we provide comprehensive tailoring services that exceed
              expectations and redefine luxury craftsmanship.
            </Typography>
          </Box>

          <Grid container spacing={5}>
            {[
              {
                title: "Custom Suits",
                description:
                  "Handcrafted suits tailored to perfection with premium fabrics and meticulous attention to detail.",
                price: "From $2,500",
                icon: "👔",
                gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              },
              {
                title: "Formal Wear",
                description: "Elegant evening wear and formal attire for special occasions and black-tie events.",
                price: "From $1,800",
                icon: "🎩",
                gradient: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
              },
              {
                title: "Casual Wear",
                description: "Sophisticated casual pieces that blend comfort with refined style for everyday elegance.",
                price: "From $800",
                icon: "👕",
                gradient: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
              },
              {
                title: "Alterations",
                description: "Expert alterations and adjustments to ensure the perfect fit for all your garments.",
                price: "From $150",
                icon: "✂️",
                gradient: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
              },
            ].map((service, index) => (
              <Grid item xs={12} md={6} key={index}>
                <Box
                  sx={{
                    p: 5,
                    background: "rgba(255,255,255,0.9)",
                    backdropFilter: "blur(20px)",
                    borderRadius: "32px",
                    height: "100%",
                    border: "1px solid rgba(255,255,255,0.3)",
                    boxShadow: "0 20px 60px rgba(0,0,0,0.1)",
                    transition: "all 0.4s ease",
                    position: "relative",
                    overflow: "hidden",
                    "&:hover": {
                      transform: "translateY(-12px) scale(1.02)",
                      boxShadow: "0 30px 80px rgba(0,0,0,0.15)",
                    },
                    "&::before": {
                      content: '""',
                      position: "absolute",
                      top: 0,
                      left: 0,
                      right: 0,
                      height: "4px",
                      background: service.gradient,
                    },
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "center", gap: 3, mb: 3 }}>
                    <Typography variant="h3" sx={{ fontSize: "2.5rem" }}>
                      {service.icon}
                    </Typography>
                    <Typography
                      variant="h4"
                      sx={{
                        fontWeight: 800,
                        color: "#1a1a1a",
                        fontSize: "1.5rem",
                      }}
                    >
                      {service.title}
                    </Typography>
                  </Box>
                  <Typography
                    variant="body1"
                    sx={{
                      color: "#666",
                      mb: 4,
                      lineHeight: 1.7,
                      fontSize: "1rem",
                    }}
                  >
                    {service.description}
                  </Typography>
                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <Typography
                      variant="h5"
                      sx={{
                        background: service.gradient,
                        backgroundClip: "text",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                        fontWeight: 700,
                      }}
                    >
                      {service.price}
                    </Typography>
                    <Button
                      variant="outlined"
                      onClick={() => {
                        console.log(`Learning more about ${service.title}`)
                        // You could open a modal or navigate to a detail page
                        alert(`${service.title} - ${service.description}`)
                      }}
                      sx={{
                        borderRadius: "20px",
                        px: 3,
                        py: 1,
                        borderColor: "rgba(102, 126, 234, 0.3)",
                        color: "#667eea",
                        "&:hover": {
                          background: service.gradient,
                          color: "white",
                          borderColor: "transparent",
                        },
                      }}
                    >
                      Learn More
                    </Button>
                  </Box>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Revolutionary Statistics Section */}
      <Box
        id="statistics-section"
        sx={{ py: 12, background: "linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)", color: "white" }}
      >
        <Container maxWidth="lg">
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexDirection: { xs: "column", md: "row" },
              gap: 8,
            }}
          >
            <Box sx={{ flex: 1, textAlign: { xs: "center", md: "left" } }}>
              <Typography
                variant="h1"
                sx={{
                  fontSize: { xs: "4rem", md: "6rem" },
                  fontWeight: 900,
                  letterSpacing: "-0.03em",
                  lineHeight: 0.8,
                  mb: 4,
                  textShadow: "0 0 30px rgba(255,255,255,0.3)",
                }}
              >
                PERFECT
                <br />
                <span
                  style={{
                    background: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
                    backgroundClip: "text",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  MATCH
                </span>
              </Typography>
              <Typography
                variant="h6"
                sx={{
                  color: "rgba(255,255,255,0.8)",
                  mb: 5,
                  lineHeight: 1.8,
                  maxWidth: "500px",
                  fontSize: "1.1rem",
                }}
              >
                Every garment is crafted with precision, ensuring the perfect fit and style that reflects your unique
                personality and preferences. Experience the art of bespoke tailoring.
              </Typography>
            </Box>

            <Box sx={{ flex: 1, display: "flex", justifyContent: "center" }}>
              <Grid container spacing={4} sx={{ maxWidth: "500px" }}>
                {[
                  {
                    value: `${mockCustomers.length}+`,
                    label: "Happy Customers",
                    icon: <People sx={{ fontSize: 40 }} />,
                    gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                  },
                  {
                    value: "15+",
                    label: "Years Experience",
                    icon: <EmojiEvents sx={{ fontSize: 40 }} />,
                    gradient: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
                  },
                  {
                    value: "98%",
                    label: "Satisfaction Rate",
                    icon: <Star sx={{ fontSize: 40 }} />,
                    gradient: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
                  },
                  {
                    value: mockCustomers.reduce((sum, c) => sum + c.orderCount, 0),
                    label: "Garments Crafted",
                    icon: <TrendingUp sx={{ fontSize: 40 }} />,
                    gradient: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
                  },
                ].map((stat, index) => (
                  <Grid item xs={6} key={index}>
                    <Box
                      sx={{
                        textAlign: "center",
                        p: 4,
                        background: "rgba(255,255,255,0.1)",
                        backdropFilter: "blur(20px)",
                        borderRadius: "24px",
                        border: "1px solid rgba(255,255,255,0.2)",
                        transition: "all 0.3s ease",
                        "&:hover": {
                          transform: "translateY(-8px)",
                          background: "rgba(255,255,255,0.15)",
                        },
                      }}
                    >
                      <Box
                        sx={{
                          background: stat.gradient,
                          borderRadius: "50%",
                          width: 80,
                          height: 80,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          mx: "auto",
                          mb: 2,
                          color: "white",
                        }}
                      >
                        {stat.icon}
                      </Box>
                      <Typography
                        variant="h2"
                        sx={{
                          fontWeight: 900,
                          mb: 1,
                          textShadow: "0 0 20px rgba(255,255,255,0.3)",
                        }}
                      >
                        {stat.value}
                      </Typography>
                      <Typography
                        variant="body1"
                        sx={{
                          color: "rgba(255,255,255,0.8)",
                          textTransform: "uppercase",
                          letterSpacing: "0.1em",
                          fontWeight: 600,
                        }}
                      >
                        {stat.label}
                      </Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </Box>
          </Box>
        </Container>
      </Box>

      {/* Next-Gen Testimonials Section */}
      <Box id="testimonials-section" sx={{ py: 12, background: "linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)" }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: "center", mb: 10 }}>
            <Typography
              variant="h2"
              sx={{
                fontSize: { xs: "3rem", md: "5rem" },
                fontWeight: 900,
                letterSpacing: "-0.03em",
                lineHeight: 0.85,
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                backgroundClip: "text",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                mb: 4,
              }}
            >
              CLIENT
              <br />
              TESTIMONIALS
            </Typography>
            <Typography
              variant="h6"
              sx={{
                color: "#555",
                maxWidth: "600px",
                mx: "auto",
                lineHeight: 1.8,
              }}
            >
              Hear from our distinguished clientele about their exceptional experiences
            </Typography>
          </Box>

          <Grid container spacing={5}>
            {[
              {
                name: "James Morrison",
                role: "CEO, Morrison Industries",
                testimonial:
                  "Exceptional craftsmanship and attention to detail. Every suit fits perfectly and exceeds my expectations. The team's dedication to perfection is unmatched.",
                rating: 5,
                avatar: "JM",
                gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              },
              {
                name: "Sarah Chen",
                role: "Fashion Director",
                testimonial:
                  "The quality and service are unmatched. Collaro Bespoke has become my go-to for all formal wear needs. Absolutely revolutionary approach to tailoring.",
                rating: 5,
                avatar: "SC",
                gradient: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
              },
              {
                name: "Michael Rodriguez",
                role: "Investment Banker",
                testimonial:
                  "Professional service from consultation to delivery. The team understands exactly what I need and delivers beyond expectations every single time.",
                rating: 5,
                avatar: "MR",
                gradient: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
              },
            ].map((testimonial, index) => (
              <Grid item xs={12} md={4} key={index}>
                <Box
                  sx={{
                    p: 5,
                    background: "rgba(255,255,255,0.9)",
                    backdropFilter: "blur(20px)",
                    borderRadius: "32px",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    border: "1px solid rgba(255,255,255,0.3)",
                    boxShadow: "0 20px 60px rgba(0,0,0,0.1)",
                    transition: "all 0.4s ease",
                    position: "relative",
                    overflow: "hidden",
                    "&:hover": {
                      transform: "translateY(-12px)",
                      boxShadow: "0 30px 80px rgba(0,0,0,0.15)",
                    },
                    "&::before": {
                      content: '""',
                      position: "absolute",
                      top: 0,
                      left: 0,
                      right: 0,
                      height: "4px",
                      background: testimonial.gradient,
                    },
                  }}
                >
                  <Box sx={{ display: "flex", mb: 3, gap: 1 }}>
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} sx={{ color: "#ffd700", fontSize: "1.5rem" }} />
                    ))}
                  </Box>
                  <Typography
                    variant="body1"
                    sx={{
                      color: "#555",
                      mb: 4,
                      lineHeight: 1.8,
                      flex: 1,
                      fontSize: "1rem",
                      fontStyle: "italic",
                    }}
                  >
                    "{testimonial.testimonial}"
                  </Typography>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 3 }}>
                    <Avatar
                      sx={{
                        width: 60,
                        height: 60,
                        background: testimonial.gradient,
                        fontSize: "1.2rem",
                        fontWeight: 700,
                      }}
                    >
                      {testimonial.avatar}
                    </Avatar>
                    <Box>
                      <Typography
                        variant="h6"
                        sx={{
                          fontWeight: 700,
                          color: "#1a1a1a",
                          mb: 0.5,
                        }}
                      >
                        {testimonial.name}
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{
                          color: "#666",
                          fontSize: "0.9rem",
                        }}
                      >
                        {testimonial.role}
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Futuristic Footer Section */}
      <Box
        sx={{ py: 12, background: "linear-gradient(135deg, #0c0c0c 0%, #1a1a1a 50%, #2d2d2d 100%)", color: "white" }}
      >
        <Container maxWidth="lg">
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexDirection: { xs: "column", md: "row" },
              gap: 6,
              mb: 8,
            }}
          >
            <Box sx={{ textAlign: { xs: "center", md: "left" } }}>
              <Typography
                variant="h2"
                sx={{
                  fontSize: { xs: "3rem", md: "4.5rem" },
                  fontWeight: 900,
                  letterSpacing: "-0.03em",
                  lineHeight: 0.85,
                  mb: 3,
                  textShadow: "0 0 30px rgba(255,255,255,0.3)",
                }}
              >
                BEYOND
                <br />
                <span
                  style={{
                    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                    backgroundClip: "text",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  BOUNDARIES
                </span>
              </Typography>
              <Typography
                variant="h6"
                sx={{
                  color: "rgba(255,255,255,0.8)",
                  maxWidth: "500px",
                  lineHeight: 1.8,
                  fontSize: "1.1rem",
                }}
              >
                Redefining bespoke tailoring with innovative techniques and timeless craftsmanship. Experience the
                future of luxury fashion.
              </Typography>
            </Box>

            <Box sx={{ textAlign: { xs: "center", md: "right" } }}>
              <Button
                variant="contained"
                endIcon={<ArrowForward />}
                onClick={handleScheduleConsultation}
                sx={{
                  background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                  px: 6,
                  py: 2.5,
                  borderRadius: "50px",
                  fontSize: "1rem",
                  fontWeight: 600,
                  textTransform: "none",
                  boxShadow: "0 10px 30px rgba(102, 126, 234, 0.4)",
                  transition: "all 0.3s ease",
                  "&:hover": {
                    transform: "translateY(-3px)",
                    boxShadow: "0 15px 40px rgba(102, 126, 234, 0.6)",
                    background: "linear-gradient(135deg, #764ba2 0%, #667eea 100%)",
                  },
                }}
              >
                Schedule Consultation
              </Button>
            </Box>
          </Box>

          {/* Enhanced Contact Information */}
          <Grid container spacing={6} sx={{ mb: 8 }}>
            <Grid item xs={12} md={4}>
              <Box
                sx={{
                  textAlign: "center",
                  cursor: "pointer",
                  "&:hover": { transform: "translateY(-2px)" },
                }}
                onClick={() => window.open("tel:+15551234567", "_self")}
              >
                <Box
                  sx={{
                    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                    borderRadius: "50%",
                    width: 60,
                    height: 60,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    mx: "auto",
                    mb: 2,
                  }}
                >
                  <Phone sx={{ color: "white" }} />
                </Box>
                <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>
                  Call Us
                </Typography>
                <Typography variant="body1" sx={{ color: "rgba(255,255,255,0.8)" }}>
                  +1 (555) 123-4567
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} md={4}>
              <Box
                sx={{
                  textAlign: "center",
                  cursor: "pointer",
                  "&:hover": { transform: "translateY(-2px)" },
                }}
                onClick={() => window.open("mailto:hello@collarobespoke.com", "_self")}
              >
                <Box
                  sx={{
                    background: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
                    borderRadius: "50%",
                    width: 60,
                    height: 60,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    mx: "auto",
                    mb: 2,
                  }}
                >
                  <Email sx={{ color: "white" }} />
                </Box>
                <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>
                  Email Us
                </Typography>
                <Typography variant="body1" sx={{ color: "rgba(255,255,255,0.8)" }}>
                  hello@collarobespoke.com
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} md={4}>
              <Box
                sx={{
                  textAlign: "center",
                  cursor: "pointer",
                  "&:hover": { transform: "translateY(-2px)" },
                }}
                onClick={() => window.open("https://maps.google.com/?q=123+Fashion+Ave+NYC", "_blank")}
              >
                <Box
                  sx={{
                    background: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
                    borderRadius: "50%",
                    width: 60,
                    height: 60,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    mx: "auto",
                    mb: 2,
                  }}
                >
                  <LocationOn sx={{ color: "white" }} />
                </Box>
                <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>
                  Visit Us
                </Typography>
                <Typography variant="body1" sx={{ color: "rgba(255,255,255,0.8)" }}>
                  123 Fashion Ave, NYC
                </Typography>
              </Box>
            </Grid>
          </Grid>

          <Divider sx={{ backgroundColor: "rgba(255,255,255,0.1)", mb: 6 }} />

          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexDirection: { xs: "column", md: "row" },
              gap: 4,
            }}
          >
            <Typography
              variant="h5"
              sx={{
                fontWeight: 700,
                letterSpacing: "0.3em",
                fontSize: "1.2rem",
                background: "linear-gradient(135deg, #fff 0%, #e0e0e0 100%)",
                backgroundClip: "text",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              COLLARO BESPOKE
            </Typography>

            <Box sx={{ display: "flex", gap: 4 }}>
              {[
                { name: "Privacy Policy", href: "#" },
                { name: "Terms of Service", href: "#" },
                { name: "Contact Us", href: "#" },
              ].map((link) => (
                <Typography
                  key={link.name}
                  variant="body2"
                  sx={{
                    opacity: 0.8,
                    cursor: "pointer",
                    transition: "all 0.3s ease",
                    position: "relative",
                    "&:hover": {
                      opacity: 1,
                      transform: "translateY(-2px)",
                    },
                    "&::after": {
                      content: '""',
                      position: "absolute",
                      bottom: -4,
                      left: 0,
                      width: 0,
                      height: 2,
                      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                      transition: "width 0.3s ease",
                    },
                    "&:hover::after": {
                      width: "100%",
                    },
                  }}
                >
                  {link.name}
                </Typography>
              ))}
            </Box>

            <Box sx={{ display: "flex", gap: 3 }}>
              {[
                {
                  icon: <Instagram />,
                  gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                  url: "https://instagram.com/collarobespoke",
                },
                {
                  icon: <Twitter />,
                  gradient: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
                  url: "https://twitter.com/collarobespoke",
                },
                {
                  icon: <Facebook />,
                  gradient: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
                  url: "https://facebook.com/collarobespoke",
                },
              ].map((social, index) => (
                <Box
                  key={index}
                  onClick={() => window.open(social.url, "_blank")}
                  sx={{
                    width: 45,
                    height: 45,
                    borderRadius: "50%",
                    background: social.gradient,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    transition: "all 0.3s ease",
                    "&:hover": {
                      transform: "translateY(-3px) scale(1.1)",
                      boxShadow: "0 10px 25px rgba(0,0,0,0.3)",
                    },
                  }}
                >
                  {social.icon}
                </Box>
              ))}
            </Box>
          </Box>
        </Container>
      </Box>

      {/* Enhanced Customer Table Section */}
      <Box id="customer-table-section" sx={{ py: 8, background: "linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)" }}>
        <Container maxWidth="xl">
          <Box sx={{ textAlign: "center", mb: 6 }}>
            <Typography
              variant="h3"
              sx={{
                fontSize: { xs: "2rem", md: "3rem" },
                fontWeight: 900,
                letterSpacing: "-0.02em",
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                backgroundClip: "text",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                mb: 2,
              }}
            >
              Customer Management
            </Typography>
            <Typography variant="h6" sx={{ color: "#666", maxWidth: "600px", mx: "auto" }}>
              Comprehensive customer data with advanced management capabilities
            </Typography>
          </Box>

          <Paper
            sx={{
              width: "100%",
              overflow: "hidden",
              borderRadius: "24px",
              boxShadow: "0 20px 60px rgba(0,0,0,0.1)",
              border: "1px solid rgba(255,255,255,0.3)",
              backdropFilter: "blur(20px)",
              background: "rgba(255,255,255,0.95)",
            }}
          >
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ backgroundColor: "rgba(102, 126, 234, 0.05)" }}>
                    <TableCell />
                    <TableCell>
                      <TableSortLabel
                        active={orderBy === "name"}
                        direction={orderBy === "name" ? order : "asc"}
                        onClick={() => handleRequestSort("name")}
                        sx={{ fontWeight: 600, fontSize: "0.95rem" }}
                      >
                        Customer
                      </TableSortLabel>
                    </TableCell>
                    <TableCell>
                      <Typography sx={{ fontWeight: 600, fontSize: "0.95rem" }}>Status</Typography>
                    </TableCell>
                    <TableCell>
                      <TableSortLabel
                        active={orderBy === "email"}
                        direction={orderBy === "email" ? order : "asc"}
                        onClick={() => handleRequestSort("email")}
                        sx={{ fontWeight: 600, fontSize: "0.95rem" }}
                      >
                        Email
                      </TableSortLabel>
                    </TableCell>
                    <TableCell>
                      <TableSortLabel
                        active={orderBy === "orderCount"}
                        direction={orderBy === "orderCount" ? order : "asc"}
                        onClick={() => handleRequestSort("orderCount")}
                        sx={{ fontWeight: 600, fontSize: "0.95rem" }}
                      >
                        Orders
                      </TableSortLabel>
                    </TableCell>
                    <TableCell>
                      <TableSortLabel
                        active={orderBy === "revenue"}
                        direction={orderBy === "revenue" ? order : "asc"}
                        onClick={() => handleRequestSort("revenue")}
                        sx={{ fontWeight: 600, fontSize: "0.95rem" }}
                      >
                        Revenue
                      </TableSortLabel>
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center" sx={{ py: 8 }}>
                        <CircularProgress size={40} sx={{ color: "#667eea" }} />
                      </TableCell>
                    </TableRow>
                  ) : (
                    customers.map((customer) => (
                      <CustomerRow key={customer.id} customer={customer} onStatusUpdate={handleStatusUpdate} />
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            <TablePagination
              rowsPerPageOptions={[5, 10, 25]}
              component="div"
              count={total}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              sx={{
                borderTop: "1px solid rgba(0,0,0,0.05)",
                backgroundColor: "rgba(102, 126, 234, 0.02)",
                "& .MuiTablePagination-toolbar": {
                  px: 3,
                },
              }}
            />
          </Paper>
        </Container>
      </Box>
    </>
  )
}
