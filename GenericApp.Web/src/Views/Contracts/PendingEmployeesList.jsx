import React from 'react';
import { Box, Button, Card, CardContent, Skeleton, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography, useMediaQuery, useTheme } from '@mui/material';
import NoteAddIcon from '@mui/icons-material/NoteAdd';
import EmptyData from '@layout/EmptyData';

const PendingEmployeesList = ({ employees, loading, t, rowsPerPage, isSearch, onNewContract, canCreateContract }) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const name = employee => `${employee.nombre || ''} ${employee.apellidoPaterno || ''} ${employee.apellidoMaterno || ''}`.trim();
    const action = employee => (
        <Button variant="contained" startIcon={<NoteAddIcon />} disabled={!canCreateContract} onClick={() => onNewContract(employee)}>
            {t('newContract')}
        </Button>
    );

    if (loading) return <Skeleton variant="rounded" height={65 * Math.min(rowsPerPage, 10)} />;
    if (employees.length === 0) {
        return <EmptyData message={isSearch ? t('no_results_found') : t('noPendingEmployees')} description={isSearch ? t('try_another_search_term') : ''} />;
    }

    if (isMobile) {
        return <Box>{employees.map(employee => (
            <Card key={employee.idEmployee} variant="outlined" sx={{ mb: 1.5, borderRadius: 2 }}>
                <CardContent>
                    <Typography sx={{ fontWeight: 600 }}>{name(employee)}</Typography>
                    <Typography variant="caption" color="text.secondary">{employee.clave}</Typography>
                    <Typography variant="body2" color="text.secondary">{employee.position || '-'}</Typography>
                    <Stack direction="row" justifyContent="flex-end">{action(employee)}</Stack>
                </CardContent>
            </Card>
        ))}</Box>;
    }

    return (
        <TableContainer sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
            <Table>
                <TableHead sx={{ bgcolor: 'action.hover' }}><TableRow>
                    <TableCell>{t('employeeName')}</TableCell>
                    <TableCell>{t('position')}</TableCell>
                    <TableCell align="center">{t('actions')}</TableCell>
                </TableRow></TableHead>
                <TableBody>{employees.map(employee => (
                    <TableRow key={employee.idEmployee}>
                        <TableCell><Typography variant="body2" sx={{ fontWeight: 600 }}>{name(employee)}</Typography><Typography variant="caption" color="text.secondary">{employee.clave}</Typography></TableCell>
                        <TableCell>{employee.position || '-'}</TableCell>
                        <TableCell align="center">{action(employee)}</TableCell>
                    </TableRow>
                ))}</TableBody>
            </Table>
        </TableContainer>
    );
};

export default PendingEmployeesList;
