import React from 'react';
import {
    Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
    Paper, IconButton, Tooltip, Pagination, Typography, CircularProgress,
} from '@mui/material';
import { EditRounded, DeleteRounded, VisibilityRounded } from '@mui/icons-material';

export default function DataTable({
    columns, data, loading, page, totalPages,
    onPageChange, onEdit, onDelete, onView,
}) {
    if (loading && data.length === 0) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box>
            <TableContainer component={Paper} elevation={0} className="glass-card" sx={{ mb: 2 }}>
                <Table>
                    <TableHead>
                        <TableRow>
                            {columns.map((col) => (
                                <TableCell key={col.id} align={col.align || 'left'}>
                                    {col.label}
                                </TableCell>
                            ))}
                            {(onEdit || onDelete || onView) && (
                                <TableCell align="right">Actions</TableCell>
                            )}
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {data.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={columns.length + 1} align="center" sx={{ py: 3 }}>
                                    <Typography variant="body2" sx={{ color: '#adb5bd' }}>
                                        No records found.
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        ) : (
                            data.map((row) => (
                                <TableRow key={row._id}>
                                    {columns.map((col) => (
                                        <TableCell key={`${row._id}-${col.id}`} align={col.align || 'left'}>
                                            {col.render ? col.render(row) : row[col.id]}
                                        </TableCell>
                                    ))}
                                    {(onEdit || onDelete || onView) && (
                                        <TableCell align="right">
                                            {onView && (
                                                <Tooltip title="View">
                                                    <IconButton onClick={() => onView(row)} size="small" sx={{ color: '#ffffff', mr: 1 }}>
                                                        <VisibilityRounded fontSize="small" />
                                                    </IconButton>
                                                </Tooltip>
                                            )}
                                            {onEdit && (
                                                <Tooltip title="Edit">
                                                    <IconButton onClick={() => onEdit(row)} size="small" sx={{ color: '#ced4da', mr: 1 }}>
                                                        <EditRounded fontSize="small" />
                                                    </IconButton>
                                                </Tooltip>
                                            )}
                                            {onDelete && (
                                                <Tooltip title="Delete">
                                                    <IconButton onClick={() => onDelete(row)} size="small" sx={{ color: '#6c757d' }}>
                                                        <DeleteRounded fontSize="small" />
                                                    </IconButton>
                                                </Tooltip>
                                            )}
                                        </TableCell>
                                    )}
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            {totalPages > 1 && (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
                    <Pagination
                        count={totalPages}
                        page={page}
                        onChange={(e, val) => onPageChange(val)}
                        color="primary"
                        shape="rounded"
                    />
                </Box>
            )}
        </Box>
    );
}
