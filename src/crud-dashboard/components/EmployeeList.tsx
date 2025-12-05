import * as React from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import CircularProgress from '@mui/material/CircularProgress';
import Collapse from '@mui/material/Collapse';
import {
  DataGrid,
  GridActionsCellItem,
  GridColDef,
  GridFilterModel,
  GridPaginationModel,
  GridSortModel,
  GridEventListener,
  gridClasses,
} from '@mui/x-data-grid';
import AddIcon from '@mui/icons-material/Add';
import RefreshIcon from '@mui/icons-material/Refresh';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import GridViewIcon from '@mui/icons-material/GridView';
import ViewListIcon from '@mui/icons-material/ViewList';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useDialogs } from '../hooks/useDialogs/useDialogs';
import useNotifications from '../hooks/useNotifications/useNotifications';
import { employeeService } from '../../services/employeeService';
import { Employee } from '../../types/employee';
import PageContainer from './PageContainer';

const INITIAL_PAGE_SIZE = 10;

export default function EmployeeList() {
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const dialogs = useDialogs();
  const notifications = useNotifications();

  const [paginationModel, setPaginationModel] = React.useState<GridPaginationModel>({
    page: searchParams.get('page') ? Number(searchParams.get('page')) : 0,
    pageSize: searchParams.get('pageSize')
      ? Number(searchParams.get('pageSize'))
      : INITIAL_PAGE_SIZE,
  });
  const [filterModel, setFilterModel] = React.useState<GridFilterModel>(
    searchParams.get('filter')
      ? JSON.parse(searchParams.get('filter') ?? '')
      : { items: [] },
  );
  const [sortModel, setSortModel] = React.useState<GridSortModel>(
    searchParams.get('sort') ? JSON.parse(searchParams.get('sort') ?? '') : [],
  );

  const [rowsState, setRowsState] = React.useState<{
    rows: Employee[];
    rowCount: number;
  }>({
    rows: [],
    rowCount: 0,
  });

  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<Error | null>(null);
  const [viewMode, setViewMode] = React.useState<'grid' | 'tile'>('grid');
  const [expandedTiles, setExpandedTiles] = React.useState<Record<string, boolean>>({});

  const handlePaginationModelChange = React.useCallback(
    (model: GridPaginationModel) => {
      setPaginationModel(model);

      searchParams.set('page', String(model.page));
      searchParams.set('pageSize', String(model.pageSize));

      const newSearchParamsString = searchParams.toString();

      navigate(
        `${pathname}${newSearchParamsString ? '?' : ''}${newSearchParamsString}`,
      );
    },
    [navigate, pathname, searchParams],
  );

  const handleFilterModelChange = React.useCallback(
    (model: GridFilterModel) => {
      setFilterModel(model);

      if (
        model.items.length > 0 ||
        (model.quickFilterValues && model.quickFilterValues.length > 0)
      ) {
        searchParams.set('filter', JSON.stringify(model));
      } else {
        searchParams.delete('filter');
      }

      const newSearchParamsString = searchParams.toString();

      navigate(
        `${pathname}${newSearchParamsString ? '?' : ''}${newSearchParamsString}`,
      );
    },
    [navigate, pathname, searchParams],
  );

  const handleSortModelChange = React.useCallback(
    (model: GridSortModel) => {
      setSortModel(model);

      if (model.length > 0) {
        searchParams.set('sort', JSON.stringify(model));
      } else {
        searchParams.delete('sort');
      }

      const newSearchParamsString = searchParams.toString();

      navigate(
        `${pathname}${newSearchParamsString ? '?' : ''}${newSearchParamsString}`,
      );
    },
    [navigate, pathname, searchParams],
  );

  const loadData = React.useCallback(async () => {
    setError(null);
    setIsLoading(true);

    try {
      // Convert pagination model (0-based) to API pagination (1-based)
      const pagination = {
        page: paginationModel.page + 1,
        limit: paginationModel.pageSize,
        sortBy: sortModel[0]?.field || 'createdAt',
        sortOrder: sortModel[0]?.sort === 'asc' ? 'ASC' : sortModel[0]?.sort === 'desc' ? 'DESC' : 'DESC',
      };

      // Convert filter model to API filters
      const filters: any = {};
      filterModel.items.forEach((item) => {
        if (item.field && item.value !== undefined) {
          filters[item.field] = item.value;
        }
      });

      const response = await employeeService.getEmployeesPaginated(filters, pagination);

      setRowsState({
        rows: response.employees,
        rowCount: response.total,
      });
    } catch (listDataError) {
      setError(listDataError as Error);
    }

    setIsLoading(false);
  }, [paginationModel, sortModel, filterModel]);

  React.useEffect(() => {
    loadData();
  }, [paginationModel, sortModel, filterModel]);

  const handleRefresh = React.useCallback(() => {
    if (!isLoading) {
      loadData();
    }
  }, [isLoading, loadData]);

  const handleRowClick = React.useCallback<GridEventListener<'rowClick'>>(
    ({ row }) => {
      navigate(`/employees/${row.id}`);
    },
    [navigate],
  );

  const handleCreateClick = React.useCallback(() => {
    navigate('/dashboard/employees/new');
  }, [navigate]);

  const handleRowEdit = React.useCallback(
    (employee: Employee) => () => {
      navigate(`/dashboard/employees/${employee.id}/edit`);
    },
    [navigate],
  );

  const handleRowDelete = React.useCallback(
    (employee: Employee) => async () => {
      const confirmed = await dialogs.confirm(
        `Do you wish to delete ${employee.name}?`,
        {
          title: `Delete employee?`,
          severity: 'error',
          okText: 'Delete',
          cancelText: 'Cancel',
        },
      );

      if (confirmed) {
        setIsLoading(true);
        try {
          await employeeService.deleteEmployee(employee.id);

          notifications.show('Employee deleted successfully.', {
            severity: 'success',
            autoHideDuration: 3000,
          });
          loadData();
        } catch (deleteError: any) {
          const errorMessage = deleteError.message;
          
          // Handle authentication errors
          if (errorMessage.includes('Authentication failed') || errorMessage.includes('Please log in again')) {
            notifications.show('Your session has expired. Please log in again.', {
              severity: 'warning',
              autoHideDuration: 5000,
            });
            navigate('/signin');
            setIsLoading(false);
            return;
          }
          
          // Handle admin access errors
          if (errorMessage.includes('Access denied') || errorMessage.includes('Admin privileges required')) {
            notifications.show('You do not have permission to delete employees. Admin access required.', {
              severity: 'error',
              autoHideDuration: 5000,
            });
            setIsLoading(false);
            return;
          }
          
          notifications.show(
            `Failed to delete employee. Reason: ${errorMessage}`,
            {
              severity: 'error',
              autoHideDuration: 3000,
            },
          );
        }
        setIsLoading(false);
      }
    },
    [dialogs, notifications, loadData, navigate],
  );

  const initialState = React.useMemo(
    () => ({
      pagination: { paginationModel: { pageSize: INITIAL_PAGE_SIZE } },
    }),
    [],
  );

  const handleToggleTileExpansion = React.useCallback(
    (employeeId: string) => () => {
      setExpandedTiles((prev) => ({
        ...prev,
        [employeeId]: !prev[employeeId],
      }));
    },
    [],
  );

  const columns = React.useMemo<GridColDef[]>(
    () => [
      { field: 'id', headerName: 'ID', width: 80 },
      { field: 'name', headerName: 'Name', width: 140 },
      { field: 'age', headerName: 'Age', type: 'number', width: 80 },
      {
        field: 'class',
        headerName: 'Class',
        width: 120,
      },
      {
        field: 'subjects',
        headerName: 'Subjects',
        width: 200,
        valueGetter: (value) => value ? value.join(', ') : '',
      },
      {
        field: 'attendance',
        headerName: 'Attendance',
        width: 120,
        valueGetter: (value) => {
          if (!value || value.length === 0) return 'No data';
          const present = value.filter(Boolean).length;
          const total = value.length;
          return `${present}/${total} present`;
        },
      },
      {
        field: 'createdAt',
        headerName: 'Created',
        type: 'date',
        valueGetter: (value) => value && new Date(value),
        width: 140,
      },
      {
        field: 'updatedAt',
        headerName: 'Updated',
        type: 'date',
        valueGetter: (value) => value && new Date(value),
        width: 140,
      },
      {
        field: 'actions',
        type: 'actions',
        flex: 1,
        align: 'right',
        getActions: ({ row }) => [
          <GridActionsCellItem
            key="edit-item"
            icon={<EditIcon />}
            label="Edit"
            onClick={handleRowEdit(row)}
          />,
          <GridActionsCellItem
            key="delete-item"
            icon={<DeleteIcon />}
            label="Delete"
            onClick={handleRowDelete(row)}
          />,
        ],
      },
    ],
    [handleRowEdit, handleRowDelete],
  );

  const EmployeeTile = React.useCallback(
    ({ employee }: { employee: Employee }) => {
      const isExpanded = expandedTiles[employee.id.toString()];
      
      return (
        <Card 
          sx={{ 
            height: '100%', 
            display: 'flex', 
            flexDirection: 'column',
            transition: 'all 0.3s ease',
            boxShadow: isExpanded ? 4 : 1,
            transform: isExpanded ? 'scale(1.02)' : 'scale(1)',
          }}
        >
          <CardContent sx={{ flex: 1 }}>
            {/* Header with name and actions */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
              <Typography variant="h6" component="div">
                {employee.name}
              </Typography>
              <Box sx={{ display: 'flex', gap: 0.5 }}>
                <IconButton size="small" onClick={handleRowEdit(employee)}>
                  <EditIcon fontSize="small" />
                </IconButton>
                <IconButton size="small" onClick={handleRowDelete(employee)}>
                  <DeleteIcon fontSize="small" />
                </IconButton>
                <IconButton 
                  size="small" 
                  onClick={handleToggleTileExpansion(employee.id.toString())}
                  sx={{ 
                    transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.3s ease'
                  }}
                >
                  <ExpandMoreIcon fontSize="small" />
                </IconButton>
              </Box>
            </Box>
            
            {/* Brief Summary - Always Visible */}
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                ID: {employee.id} • Age: {employee.age} • Class: {employee.class}
              </Typography>
              <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mb: 1 }}>
                {employee.subjects.slice(0, 3).map((subject, index) => (
                  <Chip key={index} label={subject} size="small" variant="outlined" />
                ))}
                {employee.subjects.length > 3 && (
                  <Chip label={`+${employee.subjects.length - 3} more`} size="small" variant="outlined" />
                )}
              </Box>
              <Typography variant="body2" color="text.secondary">
                Attendance: {employee.attendance && employee.attendance.length > 0 
                  ? `${employee.attendance.filter(Boolean).length}/${employee.attendance.length} days present`
                  : 'No data'
                }
              </Typography>
            </Box>

            {/* Expanded Details - Only Visible When Expanded */}
            {isExpanded && (
              <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                <Box sx={{ 
                  mt: 2, 
                  pt: 2, 
                  borderTop: '1px solid',
                  borderColor: 'divider'
                }}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    All Subjects
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mb: 2 }}>
                    {employee.subjects.map((subject, index) => (
                      <Chip key={index} label={subject} size="small" color="primary" variant="filled" />
                    ))}
                  </Box>

                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Detailed Attendance
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 2 }}>
                    {employee.attendance && employee.attendance.length > 0 
                      ? `Present on ${employee.attendance.filter(Boolean).length} out of ${employee.attendance.length} days (${Math.round((employee.attendance.filter(Boolean).length / employee.attendance.length) * 100)}% attendance rate)`
                      : 'No attendance data available'
                    }
                  </Typography>

                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Record Information
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                    <Typography variant="caption" color="text.secondary">
                      Created: {employee.createdAt ? new Date(employee.createdAt).toLocaleString() : 'N/A'}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Last Updated: {employee.updatedAt ? new Date(employee.updatedAt).toLocaleString() : 'N/A'}
                    </Typography>
                  </Box>
                </Box>
              </Collapse>
            )}
          </CardContent>
        </Card>
      );
    },
    [expandedTiles, handleRowEdit, handleRowDelete, handleToggleTileExpansion],
  );

  const pageTitle = 'Employees';

  return (
    <PageContainer
      title={pageTitle}
      breadcrumbs={[{ title: pageTitle }]}
      actions={
        <Stack direction="row" alignItems="center" spacing={1}>
          <Tooltip title="Reload data" placement="right" enterDelay={1000}>
            <div>
              <IconButton size="small" aria-label="refresh" onClick={handleRefresh}>
                <RefreshIcon />
              </IconButton>
            </div>
          </Tooltip>
          <ToggleButtonGroup
            value={viewMode}
            exclusive
            onChange={(_, newViewMode) => {
              if (newViewMode) {
                setViewMode(newViewMode);
              }
            }}
            size="small"
            aria-label="view mode"
          >
            <ToggleButton value="grid" aria-label="grid view">
              <ViewListIcon />
            </ToggleButton>
            <ToggleButton value="tile" aria-label="tile view">
              <GridViewIcon />
            </ToggleButton>
          </ToggleButtonGroup>
          <Button
            variant="contained"
            onClick={handleCreateClick}
            startIcon={<AddIcon />}
          >
            Create
          </Button>
        </Stack>
      }
    >
      <Box sx={{ flex: 1, width: '100%' }}>
        {error ? (
          <Box sx={{ flexGrow: 1 }}>
            <Alert severity="error">{error.message}</Alert>
          </Box>
        ) : (
          viewMode === 'grid' ? (
            <DataGrid
              rows={rowsState.rows}
              rowCount={rowsState.rowCount}
              columns={columns}
              pagination
              sortingMode="server"
              filterMode="server"
              paginationMode="server"
              paginationModel={paginationModel}
              onPaginationModelChange={handlePaginationModelChange}
              sortModel={sortModel}
              onSortModelChange={handleSortModelChange}
              filterModel={filterModel}
              onFilterModelChange={handleFilterModelChange}
              disableRowSelectionOnClick
              onRowClick={handleRowClick}
              loading={isLoading}
              initialState={initialState}
              showToolbar
              pageSizeOptions={[5, INITIAL_PAGE_SIZE, 25]}
              sx={{
                [`& .${gridClasses.columnHeader}, & .${gridClasses.cell}`]: {
                  outline: 'transparent',
                },
                [`& .${gridClasses.columnHeader}:focus-within, & .${gridClasses.cell}:focus-within`]:
                  {
                    outline: 'none',
                  },
                [`& .${gridClasses.row}:hover`]: {
                  cursor: 'pointer',
                },
              }}
              slotProps={{
                loadingOverlay: {
                  variant: 'circular-progress',
                  noRowsVariant: 'circular-progress',
                },
                baseIconButton: {
                  size: 'small',
                },
              }}
            />
          ) : (
            <Box sx={{ p: 2 }}>
              {isLoading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200 }}>
                  <CircularProgress />
                </Box>
              ) : (
                <Grid container spacing={3}>
                  {rowsState.rows.map((employee) => (
                    <Grid item xs={12} sm={6} md={4} lg={3} key={employee.id}>
                      <EmployeeTile employee={employee} />
                    </Grid>
                  ))}
                </Grid>
              )}
            </Box>
          )
        )}
      </Box>
    </PageContainer>
  );
}
