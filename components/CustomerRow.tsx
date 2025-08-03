import React, { useState } from 'react';
import {
  TableRow, TableCell, IconButton, Collapse, CircularProgress, Alert, Stack
} from '@mui/material';
import { KeyboardArrowDown, KeyboardArrowUp } from '@mui/icons-material';
import { Customer, Order } from '../utils/types';
import OrdersTable from './OrdersTable';
import EditableChip from './EditableChip';

const STATUS_OPTIONS = ['Active', 'Inactive', 'VIP'];

type Props = {
  customer: Customer;
};

export default function CustomerRow({ customer }: Props) {
  const [open, setOpen] = useState(false);
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState(customer.status);

  const handleExpand = async () => {
    setOpen(o => !o);
    if (!orders && !loading && !error) {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/customers/${customer.id}/orders`);
        if (!res.ok) throw new Error('Failed to fetch orders');
        const data = await res.json();
        setOrders(data.data);
      } catch (e: any) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <>
      <TableRow hover>
        <TableCell>
          <IconButton size="small" onClick={handleExpand}>
            {open ? <KeyboardArrowUp /> : <KeyboardArrowDown />}
          </IconButton>
        </TableCell>
        <TableCell>{customer.name}</TableCell>
        <TableCell>
          <EditableChip
            value={status}
            options={STATUS_OPTIONS}
            onSave={newStatus => {
              setStatus(newStatus);
              // Log the result
              console.log('Status updated:', customer.id, newStatus);
            }}
          />
        </TableCell>
        <TableCell>{customer.email}</TableCell>
        <TableCell>{customer.orderCount}</TableCell>
        <TableCell>
          ${customer.revenue?.toLocaleString?.() ?? 0}
        </TableCell>
      </TableRow>
      <TableRow>
        <TableCell colSpan={6} sx={{ p: 0, border: 0 }}>
          <Collapse in={open} timeout="auto" unmountOnExit>
            <Stack sx={{ m: 2 }}>
              {loading && <CircularProgress />}
              {error && <Alert severity="error">{error}</Alert>}
              {orders && <OrdersTable orders={orders} />}
            </Stack>
          </Collapse>
        </TableCell>
      </TableRow>
    </>
  );
}