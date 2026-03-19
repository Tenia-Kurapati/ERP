import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Box, Typography, Chip, MenuItem, TextField } from '@mui/material';
import { fetchUsers, updateUser } from '../store/slices/userSlice';
import DataTable from '../components/common/DataTable';

const ROLE_COLORS = { admin: 'error', sales: 'success', purchase: 'info', inventory: 'warning' };

export default function UserManagement() {
    const dispatch = useDispatch();
    const { items, pagination, loading } = useSelector((state) => state.users);
    const [page, setPage] = useState(1);

    useEffect(() => {
        dispatch(fetchUsers({ page, limit: 10 }));
    }, [page, dispatch]);

    const handleRoleChange = (id, newRole) => {
        dispatch(updateUser({ id, role: newRole }));
    };

    const handleStatusChange = (id, isActive) => {
        dispatch(updateUser({ id, isActive }));
    };

    const columns = [
        { id: 'name', label: 'Full Name' },
        { id: 'email', label: 'Email Address' },
        {
            id: 'role', label: 'Access Role', render: (row) => (
                <TextField select size="small" value={row.role} onChange={(e) => handleRoleChange(row._id, e.target.value)}>
                    <MenuItem value="admin">Admin</MenuItem>
                    <MenuItem value="sales">Sales</MenuItem>
                    <MenuItem value="purchase">Purchase</MenuItem>
                    <MenuItem value="inventory">Inventory</MenuItem>
                </TextField>
            )
        },
        {
            id: 'isActive', label: 'Status', render: (row) => (
                <Chip
                    label={row.isActive ? 'ACTIVE' : 'INACTIVE'}
                    size="small"
                    color={row.isActive ? 'success' : 'error'}
                    onClick={() => handleStatusChange(row._id, !row.isActive)}
                    sx={{ cursor: 'pointer' }}
                />
            )
        },
        { id: 'lastLogin', label: 'Last Login', render: (row) => row.lastLogin ? new Date(row.lastLogin).toLocaleString() : 'Never' }
    ];

    return (
        <Box className="fade-in">
            <Box sx={{ mb: 4 }}>
                <Typography variant="h4" sx={{ fontWeight: 800 }}>User Management</Typography>
                <Typography variant="body2" sx={{ color: '#adb5bd' }}>Control access and permissions for all staff members.</Typography>
            </Box>

            <DataTable
                columns={columns}
                data={items}
                loading={loading}
                page={pagination.page || 1}
                totalPages={pagination.pages || 1}
                onPageChange={setPage}
            />
        </Box>
    );
}
