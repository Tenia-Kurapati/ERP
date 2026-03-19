import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    AppBar, Toolbar, IconButton, Typography, Box, Avatar, Menu, MenuItem,
    Divider, ListItemIcon, Chip, Tooltip,
} from '@mui/material';
import {
    MenuRounded, NotificationsRounded, LogoutRounded, PersonRounded,
    SettingsRounded, KeyboardArrowDownRounded,
} from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../store/slices/authSlice';

const ROLE_COLORS = {
    admin: '#ffffff', sales: '#ced4da', purchase: '#adb5bd', inventory: '#6c757d',
};

export default function Topbar({ drawerWidth, onMenuClick }) {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { user } = useSelector((state) => state.auth);
    const [anchorEl, setAnchorEl] = useState(null);

    const handleMenuOpen = (e) => setAnchorEl(e.currentTarget);
    const handleMenuClose = () => setAnchorEl(null);

    const handleLogout = () => {
        handleMenuClose();
        dispatch(logout());
        navigate('/login');
    };

    return (
        <AppBar
            position="fixed"
            sx={{
                width: { md: `calc(100% - ${drawerWidth}px)` },
                ml: { md: `${drawerWidth}px` },
                zIndex: (theme) => theme.zIndex.drawer - 1,
            }}
        >
            <Toolbar sx={{ justifyContent: 'space-between', px: { xs: 2, sm: 3 } }}>
                {/* Left Side */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <IconButton
                        onClick={onMenuClick}
                        sx={{ display: { md: 'none' }, color: '#f8f9fa' }}
                    >
                        <MenuRounded />
                    </IconButton>
                    <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
                        <Typography variant="h6" sx={{ fontWeight: 700, color: '#f8f9fa', fontSize: '1rem' }}>
                            Welcome back, {user?.name?.split(' ')[0]} 👋
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#adb5bd' }}>
                            {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                        </Typography>
                    </Box>
                </Box>

                {/* Right Side */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Tooltip title="Notifications">
                        <IconButton sx={{ color: '#adb5bd', '&:hover': { color: '#ffffff' } }}>
                            <NotificationsRounded />
                        </IconButton>
                    </Tooltip>

                    {/* User Menu */}
                    <Box
                        onClick={handleMenuOpen}
                        sx={{
                            display: 'flex', alignItems: 'center', gap: 1, cursor: 'pointer',
                            p: '6px 12px', borderRadius: 2,
                            border: '1px solid rgba(255,255,255,0.08)',
                            transition: 'all 0.2s',
                            '&:hover': { background: 'rgba(255,255,255,0.05)', borderColor: 'rgba(255,255,255,0.2)' },
                        }}
                    >
                        <Avatar sx={{
                            width: 32, height: 32, fontSize: '0.75rem', fontWeight: 700,
                            background: 'linear-gradient(135deg, #adb5bd, #e9ecef)',
                            color: '#121212'
                        }}>
                            {user?.name?.charAt(0)?.toUpperCase()}
                        </Avatar>
                        <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
                            <Typography variant="body2" sx={{ fontWeight: 600, color: '#f8f9fa', lineHeight: 1.2 }}>
                                {user?.name}
                            </Typography>
                            <Typography variant="caption" sx={{ color: ROLE_COLORS[user?.role] || '#adb5bd', fontWeight: 600, fontSize: '0.65rem' }}>
                                {user?.role?.toUpperCase()}
                            </Typography>
                        </Box>
                        <KeyboardArrowDownRounded sx={{ color: '#adb5bd', fontSize: 18 }} />
                    </Box>

                    <Menu
                        anchorEl={anchorEl}
                        open={Boolean(anchorEl)}
                        onClose={handleMenuClose}
                        PaperProps={{
                            sx: {
                                mt: 1, minWidth: 200,
                                background: '#1e1e1e',
                                border: '1px solid rgba(255,255,255,0.1)',
                                borderRadius: 2,
                            },
                        }}
                        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                    >
                        <Box sx={{ px: 2, py: 1.5 }}>
                            <Typography variant="body2" sx={{ fontWeight: 700, color: '#f8f9fa' }}>{user?.name}</Typography>
                            <Typography variant="caption" sx={{ color: '#adb5bd' }}>{user?.email}</Typography>
                        </Box>
                        <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)' }} />
                        <MenuItem onClick={handleMenuClose} sx={{ py: 1.2 }}>
                            <ListItemIcon><PersonRounded fontSize="small" sx={{ color: '#ffffff' }} /></ListItemIcon>
                            <Typography variant="body2">Profile</Typography>
                        </MenuItem>
                        <MenuItem onClick={handleMenuClose} sx={{ py: 1.2 }}>
                            <ListItemIcon><SettingsRounded fontSize="small" sx={{ color: '#ffffff' }} /></ListItemIcon>
                            <Typography variant="body2">Settings</Typography>
                        </MenuItem>
                        <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)' }} />
                        <MenuItem onClick={handleLogout} sx={{ py: 1.2, '&:hover': { bgcolor: 'rgba(255,255,255,0.05)' } }}>
                            <ListItemIcon><LogoutRounded fontSize="small" sx={{ color: '#adb5bd' }} /></ListItemIcon>
                            <Typography variant="body2" sx={{ color: '#adb5bd', fontWeight: 600 }}>Logout</Typography>
                        </MenuItem>
                    </Menu>
                </Box>
            </Toolbar>
        </AppBar>
    );
}
