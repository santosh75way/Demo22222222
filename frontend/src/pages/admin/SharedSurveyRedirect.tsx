import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, CircularProgress, Typography, Paper } from '@mui/material';
import { verifySurveyShare } from '../../services/surveyApi';
import { toast } from 'react-toastify';

export const SharedSurveyRedirect: React.FC = () => {
    const { token } = useParams<{ token: string }>();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const verifyToken = async () => {
            if (!token) {
                toast.error('Invalid share link.');
                navigate('/dashboard', { replace: true });
                return;
            }

            try {
                const result = await verifySurveyShare(token);
                toast.success('Survey access verified!');

                // Redirect to the admin dashboard with the specific survey selected
                navigate(`/admin/dashboard?surveyId=${result.surveyId}`, { replace: true });
            } catch (error: any) {
                console.error('Failed to verify share token:', error);
                toast.error(error.message || 'Invalid or expired share link.');
                navigate('/dashboard', { replace: true });
            } finally {
                setLoading(false);
            }
        };

        verifyToken();
    }, [token, navigate]);

    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: 'background.default',
                p: 2,
            }}
        >
            <Paper
                elevation={3}
                sx={{
                    p: 4,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 2,
                    maxWidth: 400,
                    textAlign: 'center',
                }}
            >
                {loading ? (
                    <>
                        <CircularProgress />
                        <Typography variant="h6">Verifying your access...</Typography>
                        <Typography variant="body2" color="text.secondary">
                            Please wait while we confirm your survey permissions.
                        </Typography>
                    </>
                ) : (
                    <Typography variant="h6" color="error">
                        Redirecting...
                    </Typography>
                )}
            </Paper>
        </Box>
    );
};
