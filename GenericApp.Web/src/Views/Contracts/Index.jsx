import React, { useState, useEffect, useMemo, useContext } from 'react';
import {
    Box,
    Typography,
    TextField,
    MenuItem,
    Button,
    TablePagination,
    useMediaQuery,
    useTheme,
    LinearProgress,
    Skeleton,
    Paper,
    Avatar,
    IconButton,
    Tooltip,
    Tabs,
    Tab,
    Stack,
    Alert
} from '@mui/material';
import Grid from '@mui/material/Grid';
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import EditDocumentIcon from '@mui/icons-material/EditDocument';
import CloseIcon from '@mui/icons-material/Close';
import EventNoteIcon from '@mui/icons-material/EventNote';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import TaskAltIcon from '@mui/icons-material/TaskAlt';
import PeopleIcon from '@mui/icons-material/People';
import FolderZipIcon from '@mui/icons-material/FolderZip';
import { AppContext } from '@helpers/AppContext';
import { DataAPIContractsService } from '@data/Contracts/Data';
import { useTranslation } from 'react-i18next';
import { ShowMessage } from '@helpers/NotificationService';
import ConfirmationModal from '@layout/ConfirmationModal';
import ContractsCardList from '@views/Contracts/ContractsCardList';
import ContractsTableList from '@views/Contracts/ContractsTableList';
import ContractWizardModal from '@views/Contracts/ContractWizardModal';
import PendingEmployeesList from '@views/Contracts/PendingEmployeesList';

const EMP_CACHE_KEY = 'contracts_emp_filters';

function ContractsIndex() {
    const { t } = useTranslation();
    const { companySelected } = useContext(AppContext);
    const contractDataService = useMemo(() => DataAPIContractsService(), []);

    const [activeTab, setActiveTab] = useState(0);

    // --- Tab 1: Employees ---
    const [employees, setEmployees] = useState([]);
    const [empPage, setEmpPage] = useState(0);
    const [empRowsPerPage, setEmpRowsPerPage] = useState(() => {
        try { return JSON.parse(localStorage.getItem(EMP_CACHE_KEY))?.rowsPerPage ?? 10; } catch { return 10; }
    });
    const [empTotal, setEmpTotal] = useState(0);
    const [empSearchTerm, setEmpSearchTerm] = useState(() => {
        try { return JSON.parse(localStorage.getItem(EMP_CACHE_KEY))?.searchTerm ?? ''; } catch { return ''; }
    });
    const [empDebouncedSearch, setEmpDebouncedSearch] = useState(empSearchTerm);
    const [seasonSummary, setSeasonSummary] = useState(null);
    const [empError, setEmpError] = useState(false);
    const [empLoading, setEmpLoading] = useState(true);
    const [empRefreshKey, setEmpRefreshKey] = useState(0);
    const [wizardEmployee, setWizardEmployee] = useState(null);
    const [wizardInitialStep, setWizardInitialStep] = useState(0);

    // --- Tab 2: Contracts ---
    const [contracts, setContracts] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [totalContracts, setTotalContracts] = useState(0);
    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(searchTerm);
    const [contractSeasons, setContractSeasons] = useState({ companyId: null, data: [], loaded: false, error: false });
    const [seasonSelection, setSeasonSelection] = useState({ companyId: null, id: null });
    const [seasonRefreshKey, setSeasonRefreshKey] = useState(0);
    const seasonsReady = contractSeasons.companyId === companySelected?.idCompany && contractSeasons.loaded;
    const openSeason = seasonsReady ? contractSeasons.data.find(season => season.isClosed === false) : null;
    const defaultSeason = openSeason?.idSeason ?? (seasonsReady ? contractSeasons.data[0]?.idSeason : null) ?? '';
    const chosenSeason = seasonSelection.companyId === companySelected?.idCompany ? seasonSelection.id : null;
    const selectedSeason = chosenSeason !== null && contractSeasons.data.some(season => season.idSeason === chosenSeason)
        ? chosenSeason : defaultSeason;
    const seasonsLoading = Boolean(companySelected?.idCompany && !seasonsReady &&
        !(contractSeasons.companyId === companySelected.idCompany && contractSeasons.error));
    const summaryLoading = seasonsLoading || Boolean(selectedSeason && !empError &&
        (empLoading || seasonSummary?.season?.idSeason !== selectedSeason));
    const canCreateContract = Boolean(seasonsReady && !contractSeasons.error && openSeason && selectedSeason === openSeason.idSeason);
    const [contractDateFrom, setContractDateFrom] = useState('');
    const [contractDateTo, setContractDateTo] = useState('');
    const [loading, setLoading] = useState(true);
    const [contractsError, setContractsError] = useState(false);
    const [isWizardOpen, setIsWizardOpen] = useState(false);
    const [isConfirmDeleteModalOpen, setIsConfirmDeleteModalOpen] = useState(false);
    const [contractToDelete, setContractToDelete] = useState(null);
    const [deletingId, setDeletingId] = useState(null);
    const ANIMATION_DURATION = 500;
    const [isPdfLoading, setIsPdfLoading] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);
    const [selectedContractIds, setSelectedContractIds] = useState([]);
    const [isZipLoading, setIsZipLoading] = useState(false);

    const theme = useTheme();
    const isSmallScreen = useMediaQuery(theme.breakpoints.down('md'));

    // Persist employee filters
    useEffect(() => {
        localStorage.setItem(EMP_CACHE_KEY, JSON.stringify({
            searchTerm: empSearchTerm,
            rowsPerPage: empRowsPerPage,
        }));
    }, [empSearchTerm, empRowsPerPage]);

    // Debounce search terms
    useEffect(() => {
        const id = setTimeout(() => setDebouncedSearchTerm(searchTerm), 500);
        return () => clearTimeout(id);
    }, [searchTerm]);

    useEffect(() => {
        const id = setTimeout(() => setEmpDebouncedSearch(empSearchTerm), 500);
        return () => clearTimeout(id);
    }, [empSearchTerm]);

    // Load active seasons for the selected company, including closed seasons.
    useEffect(() => {
        const companyId = companySelected?.idCompany;
        let cancelled = false;
        if (!companyId) return;
        setContractSeasons(previous => ({
            companyId,
            data: previous.companyId === companyId ? previous.data : [],
            loaded: false,
            error: false
        }));
        const load = async () => {
            try {
                const response = await contractDataService.getContractSeasons(companyId);
                if (!response?.success || !Array.isArray(response.data) ||
                    response.data.some(season => !Number.isInteger(season.idSeason) ||
                        (season.isClosed !== true && season.isClosed !== false && season.isClosed !== null))) {
                    throw new Error('Invalid contract seasons response');
                }
                if (!cancelled) setContractSeasons({ companyId, data: response.data, loaded: true, error: false });
            } catch (error) {
                if (cancelled) return;
                console.error('Error loading contract seasons:', error);
                setContractSeasons(previous => ({
                    companyId,
                    data: previous.companyId === companyId ? previous.data : [],
                    loaded: previous.companyId === companyId && previous.loaded,
                    error: true
                }));
            }
        };
        load();
        return () => { cancelled = true; };
    }, [companySelected?.idCompany, seasonRefreshKey, contractDataService]);

    // Load contracts (tab 2)
    useEffect(() => {
        let cancelled = false;
        const load = async () => {
            if (!companySelected?.idCompany || !seasonsReady || !selectedSeason) {
                setContracts([]);
                setTotalContracts(0);
                setSelectedContractIds([]);
                setContractsError(false);
                setLoading(Boolean(companySelected?.idCompany && !seasonsReady && !contractSeasons.error));
                return;
            }
            try {
                setLoading(true);
                setContractsError(false);
                const response = await contractDataService.getDataPagination(
                    page + 1, rowsPerPage, debouncedSearchTerm,
                    companySelected.idCompany,
                    contractDateFrom || null,
                    contractDateTo || null,
                    selectedSeason
                );
                if (!response?.success || !Array.isArray(response.data?.data) || !Number.isInteger(response.data.totalCount)) {
                    throw new Error('Invalid signed contracts response');
                }
                if (cancelled) return;
                setContracts(response.data.data);
                setTotalContracts(response.data.totalCount);
                setSelectedContractIds([]);
            } catch (error) {
                if (cancelled) return;
                console.error('Error loading contracts:', error);
                setContracts([]);
                setTotalContracts(0);
                setSelectedContractIds([]);
                setContractsError(true);
            } finally {
                if (!cancelled) setLoading(false);
            }
        };
        load();
        return () => { cancelled = true; };
    }, [page, rowsPerPage, debouncedSearchTerm, companySelected?.idCompany, refreshKey, contractDateFrom, contractDateTo, selectedSeason, seasonsReady, contractSeasons.error, contractDataService]);

    // Load pending employees and totals for the selected season.
    useEffect(() => {
        let cancelled = false;
        const load = async () => {
            if (!companySelected?.idCompany || !seasonsReady || !selectedSeason) {
                setSeasonSummary(null);
                setEmployees([]);
                setEmpTotal(0);
                setEmpError(false);
                setEmpLoading(Boolean(companySelected?.idCompany && !seasonsReady && !contractSeasons.error));
                return;
            }
            try {
                setEmpLoading(true);
                setEmpError(false);
                const response = await contractDataService.getPendingEmployees(
                    empPage + 1, empRowsPerPage, empDebouncedSearch, companySelected.idCompany, selectedSeason
                );
                if (!response?.success || !response.data || response.data.season?.idSeason !== selectedSeason || !Array.isArray(response.data.data) ||
                    !Number.isInteger(response.data.totalCount) || !Number.isInteger(response.data.pendingCount) ||
                    !Number.isInteger(response.data.signedCount)) throw new Error('Invalid pending employees response');
                if (cancelled) return;
                setSeasonSummary(response.data);
                setEmployees(response.data.data);
                setEmpTotal(response.data.totalCount);
            } catch (error) {
                if (cancelled) return;
                console.error('Error loading pending employees:', error);
                setSeasonSummary(null);
                setEmployees([]);
                setEmpTotal(0);
                setEmpError(true);
            } finally {
                if (!cancelled) setEmpLoading(false);
            }
        };
        load();
        return () => { cancelled = true; };
    }, [empPage, empRowsPerPage, empDebouncedSearch, companySelected?.idCompany, selectedSeason, seasonsReady, contractSeasons.error, empRefreshKey, contractDataService]);

    useEffect(() => {
        setEmpPage(0);
        setPage(0);
        setSelectedContractIds([]);
        setSeasonSelection({ companyId: companySelected?.idCompany, id: null });
    }, [companySelected?.idCompany]);

    const handlePageChange = (event, newPage) => setPage(newPage);
    const handleRowsPerPageChange = (event) => { setRowsPerPage(parseInt(event.target.value, 10)); setPage(0); };
    const handleSearchChange = (event) => { setSearchTerm(event.target.value); setPage(0); };

    const handleOpenWizardForEmployee = (employee) => {
        if (!canCreateContract) return;
        setWizardEmployee(employee);
        setWizardInitialStep(1);
        setIsWizardOpen(true);
    };

    const handleToggleContractStatus = async (contract) => {
        const isActiveNow = contract.isActive;
        try {
            let dataResult;
            if (isActiveNow) {
                dataResult = await contractDataService.disableData(contract.idContract);
                if (dataResult.success) ShowMessage(t('recordDisabled'), 'success');
            } else {
                dataResult = await contractDataService.enableData(contract.idContract);
                if (dataResult.success) ShowMessage(t('recordEnabled'), 'success');
            }
            if (dataResult.success) {
                setContracts(prev =>
                    prev.map(item =>
                        item.idContract === contract.idContract ? { ...item, isActive: !isActiveNow } : item
                    )
                );
            }
        } catch (error) {
            ShowMessage(t('error'), 'error');
        }
    };

    const handleOpenDeleteConfirmation = (contract) => { setContractToDelete(contract); setIsConfirmDeleteModalOpen(true); };

    const handleDeleteContract = async () => {
        setIsConfirmDeleteModalOpen(false);
        if (!contractToDelete) return;
        const idToDelete = contractToDelete.idContract;
        try {
            setDeletingId(idToDelete);
            const dataResult = await contractDataService.deleteData(idToDelete);
            if (dataResult.success) {
                ShowMessage(t('recordDeleted'), 'success');
                setTimeout(() => {
                    setDeletingId(null);
                    setPage(0);
                    setRefreshKey(prev => prev + 1);
                    setEmpPage(0);
                    setEmpRefreshKey(prev => prev + 1);
                }, ANIMATION_DURATION);
            } else {
                ShowMessage(dataResult.message || t('errorDeletingRecord'), 'error');
                setDeletingId(null);
            }
        } catch (error) {
            ShowMessage(t('error'), 'error');
            setDeletingId(null);
        } finally {
            setContractToDelete(null);
        }
    };

    const handleCloseDeleteConfirmation = () => { setIsConfirmDeleteModalOpen(false); setContractToDelete(null); };

    const handleOpenWizard = () => {
        if (!canCreateContract) return;
        setWizardEmployee(null); setWizardInitialStep(0); setIsWizardOpen(true);
    };
    const handleCloseWizard = () => { setIsWizardOpen(false); setWizardEmployee(null); setWizardInitialStep(0); };

    const handleWizardComplete = () => {
        ShowMessage(t('contractWizardCompleted') || 'Datos recopilados correctamente', 'success');
        setPage(0);
        setRefreshKey(prev => prev + 1);
        setEmpPage(0);
        setEmpRefreshKey(prev => prev + 1);
    };

    const handleOpenPdf = async (contract) => {
        try {
            setIsPdfLoading(true);
            ShowMessage(t('generatingPdf'), 'info');
            const response = await contractDataService.getPdfById(contract.idContract);
            const fileData = response.data ? response.data : response;
            const blob = new Blob([fileData], { type: 'application/pdf' });
            window.open(window.URL.createObjectURL(blob), '_blank');
        } catch (error) {
            ShowMessage(t('error'), 'error');
        } finally {
            setIsPdfLoading(false);
        }
    };

    const handleToggleSelect = (idContract) => {
        setSelectedContractIds(prev =>
            prev.includes(idContract) ? prev.filter(id => id !== idContract) : [...prev, idContract]
        );
    };

    const handleToggleSelectAll = (checked) => {
        if (checked) {
            setSelectedContractIds(contracts.map(c => c.idContract));
        } else {
            setSelectedContractIds([]);
        }
    };

    const handleDownloadZip = async () => {
        if (selectedContractIds.length === 0) return;
        try {
            setIsZipLoading(true);
            const response = await contractDataService.downloadZip(selectedContractIds);
            const fileData = response.data ? response.data : response;
            const blob = new Blob([fileData], { type: 'application/zip' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `Contratos_${crypto.randomUUID()}.zip`;
            a.click();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            ShowMessage(t('error'), 'error');
        } finally {
            setIsZipLoading(false);
        }
    };

    const commonListProps = {
        contracts,
        loading: loading || isPdfLoading,
        t,
        handleToggleContractStatus,
        handleOpenDeleteConfirmation,
        handleOpenPreview: handleOpenPdf,
        deletingId,
        isSearch: searchTerm !== '',
        rowsPerPage,
        selectedIds: selectedContractIds,
        onToggleSelect: handleToggleSelect,
        onToggleSelectAll: handleToggleSelectAll
    };

    return (
        <Box>
            <Paper
                elevation={0}
                sx={{
                    p: 2,
                    mb: 2,
                    borderRadius: 2,
                    border: '1px solid',
                    borderColor: 'divider',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 2,
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar sx={{ bgcolor: 'primary.light', color: 'white', width: 45, height: 45, borderRadius: 2 }}>
                        <EditDocumentIcon />
                    </Avatar>
                    <Box>
                        <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                            {t('contracts')}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ display: { xs: 'none', sm: 'block' } }}>
                            {t('contracts_description')}
                        </Typography>
                    </Box>
                </Box>
                <Button
                    variant="contained"
                    disableElevation
                    endIcon={<AddIcon />}
                    onClick={handleOpenWizard}
                    disabled={!canCreateContract}
                    sx={{ whiteSpace: 'nowrap' }}
                >
                    {t('newContract')}
                </Button>
            </Paper>

            {contractSeasons.companyId === companySelected?.idCompany && contractSeasons.error && (
                <Alert severity="error" sx={{ mb: 2 }} action={
                    <Button color="inherit" size="small" onClick={() => setSeasonRefreshKey(key => key + 1)}>{t('refresh')}</Button>
                }>{t('contractSeasonsLoadError')}</Alert>
            )}
            {seasonsReady && !contractSeasons.error && !openSeason && <Alert severity="info" sx={{ mb: 2 }}>{t('noOpenContractSeason')}</Alert>}
            {seasonsReady && !contractSeasons.error && openSeason && selectedSeason && !canCreateContract && <Alert severity="info" sx={{ mb: 2 }}>{t('closedContractSeason')}</Alert>}
            {empError && <Alert severity="error" sx={{ mb: 2 }}>{t('pendingEmployeesLoadError')}</Alert>}
            <Grid container spacing={2} sx={{ mb: 2 }}>
                <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
                    <Paper elevation={0} aria-busy={seasonsLoading} sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '100%', gap: 1 }}>
                        {seasonsLoading ? (
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                                <Skeleton variant="text" width="50%" />
                                <Skeleton variant="text" width="80%" height={32} />
                            </Box>
                        ) : seasonsReady && contractSeasons.data.length > 1 ? (
                            <TextField
                                select
                                size="small"
                                fullWidth
                                label={t('season')}
                                value={selectedSeason}
                                disabled={contractSeasons.error}
                                onChange={e => {
                                    setSeasonSelection({ companyId: companySelected.idCompany, id: Number(e.target.value) });
                                    setEmpPage(0);
                                    setPage(0);
                                    setSeasonSummary(null);
                                    setEmpLoading(true);
                                    setLoading(true);
                                    setSelectedContractIds([]);
                                }}
                                sx={{ minWidth: 0 }}
                            >
                                {contractSeasons.data.map(season => (
                                    <MenuItem key={season.idSeason} value={season.idSeason}>
                                        {season.name}{season.isClosed ? ` (${t('closed')})` : ''}
                                    </MenuItem>
                                ))}
                            </TextField>
                        ) : (
                            <Box sx={{ minWidth: 0 }}>
                                <Typography variant="subtitle2" color="text.secondary">{t('season')}</Typography>
                                <Typography variant="h6" sx={{ fontWeight: 'bold', overflowWrap: 'anywhere' }}>
                                    {seasonsReady && selectedSeason ? contractSeasons.data[0]?.name : '-'}
                                </Typography>
                            </Box>
                        )}
                        <Avatar sx={{ bgcolor: 'action.hover', width: 64, height: 64, flexShrink: 0, '& .MuiSvgIcon-root': { fontSize: 36 } }}><EventNoteIcon color="primary" /></Avatar>
                    </Paper>
                </Grid>
                {[
                    { title: t('totalEmployees'), value: seasonSummary?.pendingCount + seasonSummary?.signedCount, icon: <PeopleIcon color="primary" /> },
                    { title: t('pendingSignatures'), value: seasonSummary?.pendingCount, icon: <HourglassEmptyIcon color="warning" /> },
                    { title: t('signedEmployees'), value: seasonSummary?.signedCount, icon: <TaskAltIcon color="success" /> },
                ].map(card => (
                    <Grid key={card.title} size={{ xs: 12, sm: 6, lg: 3 }}>
                        <Paper elevation={0} aria-busy={summaryLoading} sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '100%', gap: 1 }}>
                            <Box sx={{ minWidth: 0 }}>
                                <Typography variant="subtitle2" color="text.secondary">{card.title}</Typography>
                                {summaryLoading ? (
                                    <Skeleton variant="text" width={64} height={36} sx={{ mt: 0.5 }} />
                                ) : (
                                    <Typography variant="h5" sx={{ fontWeight: 'bold', mt: 0.5, overflowWrap: 'anywhere' }}>{seasonSummary?.season?.idSeason === selectedSeason ? card.value : '-'}</Typography>
                                )}
                            </Box>
                            <Avatar sx={{ bgcolor: 'action.hover', width: 64, height: 64, flexShrink: 0, '& .MuiSvgIcon-root': { fontSize: 36 } }}>{card.icon}</Avatar>
                        </Paper>
                    </Grid>
                ))}
            </Grid>

            <Paper elevation={0} sx={{ borderRadius: 2, border: '1px solid', borderColor: 'divider', mb: 2 }}>
                <Tabs value={activeTab} onChange={(_, v) => setActiveTab(v)} sx={{ borderBottom: '1px solid', borderColor: 'divider', px: 2 }}>
                    <Tab icon={<PeopleIcon fontSize="small" />} iconPosition="start" label={t('pendingContracts')} />
                    <Tab icon={<EditDocumentIcon fontSize="small" />} iconPosition="start" label={t('sigened_contracts') } />
                </Tabs>

                {/* TAB 1: EMPLOYEES */}
                {activeTab === 0 && (
                    <Box sx={{ p: 2 }}>
                        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }} sx={{ mb: 2 }} flexWrap="wrap">
                            <Box sx={{
                                display: 'flex',
                                flexDirection: 'row-reverse',
                                alignItems: 'center',
                                bgcolor: 'action.hover',
                                borderRadius: 10,
                                px: 1,
                                width: '260px',
                                maxWidth: '100%',
                                height: '42px',
                                border: '1px solid',
                                borderColor: 'primary.main',
                                overflow: 'hidden'
                            }}>
                                {empSearchTerm !== '' ? (
                                    <Tooltip title={t('sigweb_clear')}>
                                        <IconButton aria-label={t('sigweb_clear')} onClick={() => { setEmpSearchTerm(''); setEmpPage(0); }} size="small" sx={{ color: 'primary.main', flexShrink: 0, width: '42px', height: '42px' }}>
                                            <CloseIcon />
                                        </IconButton>
                                    </Tooltip>
                                ) : <SearchIcon sx={{ color: 'primary.main', mx: '9px', flexShrink: 0 }} />}
                                <TextField
                                    placeholder={t('search')}
                                    variant="standard"
                                    fullWidth
                                    value={empSearchTerm}
                                    onChange={e => { setEmpSearchTerm(e.target.value); setEmpPage(0); }}
                                    inputProps={{ 'aria-label': t('search') }}
                                    InputProps={{ disableUnderline: true, sx: { ml: 1, fontSize: '0.9rem' } }}
                                />
                            </Box>
                        </Stack>

                        {empLoading && <LinearProgress sx={{ mb: 2, borderRadius: 1 }} />}

                        {(empLoading || (!empError && seasonSummary?.season)) && <PendingEmployeesList
                            employees={employees}
                            loading={empLoading}
                            t={t}
                            rowsPerPage={empRowsPerPage}
                            isSearch={empSearchTerm !== ''}
                            onNewContract={handleOpenWizardForEmployee}
                            canCreateContract={canCreateContract}
                        />}

                        {!empError && seasonSummary?.season && <TablePagination
                            rowsPerPageOptions={[10, 50, 100, 500, 1000]}
                            component="div"
                            count={empTotal}
                            rowsPerPage={empRowsPerPage}
                            page={empPage}
                            onPageChange={(_, p) => setEmpPage(p)}
                            onRowsPerPageChange={e => { setEmpRowsPerPage(parseInt(e.target.value, 10)); setEmpPage(0); }}
                            labelRowsPerPage={t('rows_perPage')}
                            labelDisplayedRows={({ from, to, count }) =>
                                `${from}-${to} ${t('of')} ${count !== -1 ? count : `${t('moreThan')} ${to}`}`
                            }
                        />}
                    </Box>
                )}

                {/* TAB 2: CONTRACTS */}
                {activeTab === 1 && (
                    <Box sx={{ p: 2 }}>
                        <Stack direction={{ xs: 'column', lg: 'row' }} spacing={2} alignItems={{ lg: 'center' }} justifyContent="space-between" sx={{ mb: 2 }}>
                            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }} useFlexGap flexWrap="wrap">
                            <Box sx={{
                                display: 'flex',
                                flexDirection: 'row-reverse',
                                alignItems: 'center',
                                bgcolor: 'action.hover',
                                borderRadius: 10,
                                px: 1,
                                width: '260px',
                                maxWidth: '100%',
                                height: '42px',
                                border: '1px solid',
                                borderColor: 'primary.main',
                                overflow: 'hidden'
                            }}>
                                {searchTerm !== '' ? (
                                    <Tooltip title={t('sigweb_clear')}>
                                        <IconButton aria-label={t('sigweb_clear')} onClick={() => { setSearchTerm(''); setPage(0); }} size="small" sx={{ color: 'primary.main', flexShrink: 0, width: '42px', height: '42px' }}>
                                            <CloseIcon />
                                        </IconButton>
                                    </Tooltip>
                                ) : <SearchIcon sx={{ color: 'primary.main', mx: '9px', flexShrink: 0 }} />}
                                <TextField
                                    placeholder={t('search')}
                                    variant="standard"
                                    fullWidth
                                    value={searchTerm}
                                    onChange={handleSearchChange}
                                    inputProps={{ 'aria-label': t('search') }}
                                    InputProps={{ disableUnderline: true, sx: { ml: 1, fontSize: '0.9rem' } }}
                                />
                            </Box>
                            <TextField
                                size="small"
                                type="date"
                                label={t('dateFrom') || 'Fecha desde'}
                                InputLabelProps={{ shrink: true }}
                                value={contractDateFrom}
                                onChange={e => {
                                    const date = e.target.value;
                                    if (date && !contractDateFrom && !contractDateTo) setContractDateTo(date);
                                    setContractDateFrom(date);
                                    setPage(0);
                                }}
                                sx={{ minWidth: 160 }}
                            />
                            <TextField
                                size="small"
                                type="date"
                                label={t('dateTo') || 'Fecha hasta'}
                                InputLabelProps={{ shrink: true }}
                                value={contractDateTo}
                                onChange={e => { setContractDateTo(e.target.value); setPage(0); }}
                                sx={{ minWidth: 160 }}
                            />
                            </Stack>
                            <Button
                                variant="contained"
                                disableElevation
                                color="success"
                                endIcon={<FolderZipIcon />}
                                onClick={handleDownloadZip}
                                disabled={isZipLoading || selectedContractIds.length === 0}
                                sx={{ whiteSpace: 'nowrap' }}
                            >
                                {isZipLoading
                                    ? t('downloading')
                                    : selectedContractIds.length > 0
                                        ? `${t('downloadContracts')} (${selectedContractIds.length})`
                                        : t('downloadContracts')}
                            </Button>
                        </Stack>

                        {contractsError && <Alert severity="error" sx={{ mb: 2 }} action={
                            <Button color="inherit" size="small" onClick={() => setRefreshKey(key => key + 1)}>{t('refresh')}</Button>
                        }>{t('signedContractsLoadError')}</Alert>}
                        {loading && <LinearProgress sx={{ mb: 2, borderRadius: 1 }} />}

                        {isSmallScreen
                            ? <ContractsCardList {...commonListProps} />
                            : <ContractsTableList {...commonListProps} />
                        }

                        <TablePagination
                            rowsPerPageOptions={[10,50,100,500,1000]}
                            component="div"
                            count={totalContracts}
                            rowsPerPage={rowsPerPage}
                            page={page}
                            onPageChange={handlePageChange}
                            onRowsPerPageChange={handleRowsPerPageChange}
                            labelRowsPerPage={t('rows_perPage')}
                            labelDisplayedRows={({ from, to, count }) =>
                                `${from}-${to} ${t('of')} ${count !== -1 ? count : `${t('moreThan')} ${to}`}`
                            }
                        />
                    </Box>
                )}
            </Paper>

            <ConfirmationModal
                open={isConfirmDeleteModalOpen}
                onClose={handleCloseDeleteConfirmation}
                onConfirm={handleDeleteContract}
                title={t('contract_delete')}
                message={t('question_areYouSureDeleteContract', { contractName: contractToDelete?.documentName || '' })}
                confirmText={t('delete')}
                cancelText={t('cancel')}
                type="danger"
            />

            <ContractWizardModal
                open={isWizardOpen}
                onClose={handleCloseWizard}
                onComplete={handleWizardComplete}
                onSeasonChanged={() => {
                    setContractSeasons(previous => ({ ...previous, loaded: false }));
                    setSeasonRefreshKey(key => key + 1);
                }}
                seasonId={selectedSeason}
                initialEmployee={wizardEmployee}
                initialStep={wizardInitialStep}
            />
        </Box>
    );
}

export default ContractsIndex;

