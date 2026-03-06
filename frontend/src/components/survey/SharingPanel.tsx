import { useState, useEffect, useCallback } from 'react';
import {
    Box, Typography, Card, CardContent, Divider, TextField, Button,
    Select, MenuItem, FormControl, InputLabel, CircularProgress,
    Table, TableBody, TableCell, TableHead, TableRow, IconButton,
    Dialog, DialogTitle, DialogContent, DialogActions, DialogContentText
} from '@mui/material';
import { Delete as DeleteIcon, Share as ShareIcon } from '@mui/icons-material';
import { toast } from 'react-toastify';
import {
    shareSurvey, getSurveyShares, updateSurveySharePermission, deleteSurveyShare
} from '@/services/surveyApi';
import type { SurveyShare, ShareSurveyInput } from '@/services/surveyApi';

interface SharingPanelProps {
    surveyId: string;
}

export default function SharingPanel({ surveyId }: SharingPanelProps) {
    const [shares, setShares] = useState<SurveyShare[]>([]);
    const [loading, setLoading] = useState(true);
    const [isSharing, setIsSharing] = useState(false);

    // Form state
    const [email, setEmail] = useState('');
    const [permission, setPermission] = useState<'VIEW' | 'EDIT'>('VIEW');

    // Delete dialog state
    const [shareToDelete, setShareToDelete] = useState<SurveyShare | null>(null);

    const fetchShares = useCallback(async () => {
        try {
            setLoading(true);
            const data = await getSurveyShares(surveyId);
            setShares(data);
        } catch (err: any) {
            toast.error(err.message || 'Failed to load shared users');
        } finally {
            setLoading(false);
        }
    }, [surveyId]);

    useEffect(() => {
        fetchShares();
    }, [fetchShares]);

    const handleShare = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email.trim() || !email.includes('@')) {
            toast.error('Please enter a valid email address');
            return;
        }

        try {
            setIsSharing(true);
            const input: ShareSurveyInput = { userEmail: email.trim(), permission };
            await shareSurvey(surveyId, input);
            toast.success('Survey shared successfully');
            setEmail('');
            setPermission('VIEW');
            fetchShares();
        } catch (err: any) {
            toast.error(err.message || 'Failed to share survey');
        } finally {
            setIsSharing(false);
        }
    };

    const handleUpdatePermission = async (shareId: string, newPermission: 'VIEW' | 'EDIT') => {
        try {
            await updateSurveySharePermission(surveyId, shareId, { permission: newPermission });
            toast.success('Permission updated');
            fetchShares();
        } catch (err: any) {
            toast.error(err.message || 'Failed to update permission');
        }
    };

    const confirmDelete = async () => {
        if (!shareToDelete) return;
        try {
            await deleteSurveyShare(surveyId, shareToDelete.shareId);
            toast.success('Access removed');
            fetchShares();
        } catch (err: any) {
            toast.error(err.message || 'Failed to remove access');
        } finally {
            setShareToDelete(null);
        }
    };

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" p={4}>
                <CircularProgress size={30} />
            </Box>
        );
    }

    return (
        <Card variant="outlined" sx={{ borderRadius: 3, mt: 4 }}>
            <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
                <Box display="flex" alignItems="center" gap={1.5} mb={2}>
                    <ShareIcon color="primary" />
                    <Typography variant="h6" fontWeight={700}>Share Survey</Typography>
                </Box>
                <Divider sx={{ mb: 3 }} />

                {/* Share Form */}
                <form onSubmit={handleShare}>
                    <Box display="flex" gap={2} flexWrap="wrap" alignItems="flex-start" mb={4}>
                        <TextField
                            label="User Email"
                            variant="outlined"
                            size="small"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            sx={{ flex: 1, minWidth: 220 }}
                            placeholder="user@example.com"
                        />
                        <FormControl size="small" sx={{ width: 140 }}>
                            <InputLabel>Permission</InputLabel>
                            <Select
                                value={permission}
                                label="Permission"
                                onChange={(e) => setPermission(e.target.value as 'VIEW' | 'EDIT')}
                            >
                                <MenuItem value="VIEW">View</MenuItem>
                                <MenuItem value="EDIT">Edit</MenuItem>
                            </Select>
                        </FormControl>
                        <Button
                            type="submit"
                            variant="contained"
                            disabled={isSharing || !email}
                            sx={{ borderRadius: 2, textTransform: 'none', height: 40, px: 3, fontWeight: 600 }}
                        >
                            {isSharing ? <CircularProgress size={20} color="inherit" /> : 'Share'}
                        </Button>
                    </Box>
                </form>

                {/* Shared Users List */}
                <Typography variant="subtitle2" color="text.secondary" fontWeight={700} gutterBottom textTransform="uppercase" letterSpacing={1}>
                    Shared Users ({shares.length})
                </Typography>

                {shares.length === 0 ? (
                    <Box p={3} textAlign="center" bgcolor="#f9f9f9" borderRadius={2} border="1px dashed #e0e0e0">
                        <Typography variant="body2" color="text.disabled">This survey hasn't been shared with anyone yet.</Typography>
                    </Box>
                ) : (
                    <Table size="small">
                        <TableHead>
                            <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                                <TableCell sx={{ fontWeight: 700 }}>User</TableCell>
                                <TableCell sx={{ fontWeight: 700 }}>Access Level</TableCell>
                                <TableCell sx={{ fontWeight: 700, width: 100 }}>Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {shares.map((share) => (
                                <TableRow key={share.shareId} hover>
                                    <TableCell>
                                        <Typography variant="body2" fontWeight={600}>{share.fullName}</Typography>
                                        <Typography variant="caption" color="text.secondary">{share.email}</Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Select
                                            size="small"
                                            value={share.permission}
                                            onChange={(e) => handleUpdatePermission(share.shareId, e.target.value as 'VIEW' | 'EDIT')}
                                            sx={{
                                                fontSize: '0.8rem',
                                                height: 30,
                                                '.MuiOutlinedInput-notchedOutline': { border: 'none' },
                                                bgcolor: share.permission === 'EDIT' ? '#fff3e0' : '#e3f2fd',
                                                color: share.permission === 'EDIT' ? '#ed6c02' : '#0288d1',
                                                fontWeight: 700,
                                                borderRadius: 1.5,
                                            }}
                                        >
                                            <MenuItem value="VIEW" sx={{ fontSize: '0.85rem' }}>View</MenuItem>
                                            <MenuItem value="EDIT" sx={{ fontSize: '0.85rem' }}>Edit</MenuItem>
                                        </Select>
                                    </TableCell>
                                    <TableCell>
                                        <IconButton size="small" color="error" onClick={() => setShareToDelete(share)}>
                                            <DeleteIcon fontSize="small" />
                                        </IconButton>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                )}
            </CardContent>

            {/* Confirm Delete Dialog */}
            <Dialog open={!!shareToDelete} onClose={() => setShareToDelete(null)}>
                <DialogTitle>Remove Access</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Are you sure you want to remove <strong>{shareToDelete?.fullName}</strong> ({shareToDelete?.email})'s access to this survey?
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setShareToDelete(null)}>Cancel</Button>
                    <Button onClick={confirmDelete} color="error" variant="contained" disableElevation>Remove</Button>
                </DialogActions>
            </Dialog>
        </Card>
    );
}
