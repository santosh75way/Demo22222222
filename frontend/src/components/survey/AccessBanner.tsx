import { Alert, Box } from '@mui/material';

type AccessLevel = 'VIEW' | 'EDIT' | 'OWNER' | 'NONE';

interface AccessBannerProps {
    accessLevel: AccessLevel;
}

export default function AccessBanner({ accessLevel }: AccessBannerProps) {
    if (accessLevel === 'OWNER' || accessLevel === 'NONE') return null;

    if (accessLevel === 'VIEW') {
        return (
            <Box mb={3}>
                <Alert severity="info" variant="filled" sx={{ borderRadius: 2 }}>
                    <strong>View-only access:</strong> You can view this survey and its results, but you cannot make any changes.
                </Alert>
            </Box>
        );
    }

    if (accessLevel === 'EDIT') {
        return (
            <Box mb={3}>
                <Alert severity="warning" variant="filled" sx={{ borderRadius: 2, color: '#fff', bgcolor: '#ed6c02' }}>
                    <strong>Edit access:</strong> You can modify questions and conditions, but you cannot publish, close, or delete the survey.
                </Alert>
            </Box>
        );
    }

    return null;
}
