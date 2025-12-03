import React, { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Collapse,
  Box,
  Typography,
  TablePagination,
  Chip,
  Avatar,
  Button,
  ToggleButtonGroup,
  ToggleButton,
  Tooltip,
  Grid,
} from '@mui/material';
import ViewListIcon from '@mui/icons-material/ViewList';
import ViewModuleIcon from '@mui/icons-material/ViewModule';
import CourseTile from '../components/CourseTile';
import {
  KeyboardArrowDown as KeyboardArrowDownIcon,
  KeyboardArrowUp as KeyboardArrowUpIcon,
  School as SchoolIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';

// Sample data
const courses = [
  {
    id: 1,
    title: 'Introduction to React',
    instructor: 'John Doe',
    duration: '4 weeks',
    students: 1245,
    level: 'Beginner',
    status: 'Active',
    description: 'Learn the fundamentals of React including components, state, and props.',
    prerequisites: ['Basic JavaScript', 'HTML/CSS'],
  },
  {
    id: 2,
    title: 'Advanced TypeScript',
    instructor: 'Jane Smith',
    duration: '6 weeks',
    students: 892,
    level: 'Advanced',
    status: 'Active',
    description: 'Master advanced TypeScript concepts and patterns for large-scale applications.',
    prerequisites: ['JavaScript', 'Basic TypeScript'],
  },
  {
    id: 3,
    title: 'Full Stack Development',
    instructor: 'Mike Johnson',
    duration: '8 weeks',
    students: 1567,
    level: 'Intermediate',
    status: 'Upcoming',
    description: 'Build full-stack applications with React, Node.js, and MongoDB.',
    prerequisites: ['JavaScript', 'Node.js basics', 'React basics'],
  },
];

const Row = ({ row }: { row: typeof courses[0] }) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <TableRow sx={{ '& > *': { borderBottom: 'unset' } }}>
        <TableCell>
          <IconButton
            aria-label="expand row"
            size="small"
            onClick={() => setOpen(!open)}
          >
            {open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
          </IconButton>
        </TableCell>
        <TableCell component="th" scope="row">
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar sx={{ bgcolor: 'primary.main' }}>
              <SchoolIcon />
            </Avatar>
            <Box>
              <Typography variant="subtitle2">{row.title}</Typography>
              <Typography variant="body2" color="text.secondary">
                {row.instructor}
              </Typography>
            </Box>
          </Box>
        </TableCell>
        <TableCell>{row.duration}</TableCell>
        <TableCell>{row.students.toLocaleString()}</TableCell>
        <TableCell>
          <Chip 
            label={row.level} 
            size="small" 
            color={
              row.level === 'Beginner' ? 'primary' : 
              row.level === 'Intermediate' ? 'secondary' : 'success'
            }
          />
        </TableCell>
        <TableCell>
          <Chip 
            label={row.status} 
            size="small" 
            color={row.status === 'Active' ? 'success' : 'warning'}
            variant="outlined"
          />
        </TableCell>
        <TableCell>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <IconButton size="small" color="primary">
              <EditIcon fontSize="small" />
            </IconButton>
            <IconButton size="small" color="error">
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Box>
        </TableCell>
      </TableRow>
      <TableRow>
        <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={7}>
          <Collapse in={open} timeout="auto" unmountOnExit>
            <Box sx={{ margin: 2 }}>
              <Typography variant="h6" gutterBottom component="div">
                Course Details
              </Typography>
              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" color="text.secondary">Description</Typography>
                <Typography variant="body2">{row.description}</Typography>
              </Box>
              <Box>
                <Typography variant="subtitle2" color="text.secondary">Prerequisites</Typography>
                <Box sx={{ display: 'flex', gap: 1, mt: 1, flexWrap: 'wrap' }}>
                  {row.prerequisites.map((prereq, index) => (
                    <Chip key={index} label={prereq} size="small" variant="outlined" />
                  ))}
                </Box>
              </Box>
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>
    </>
  );
};

type ViewMode = 'table' | 'tiles';

export default function CoursesPage() {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [viewMode, setViewMode] = useState<ViewMode>('table');

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleViewModeChange = (
    event: React.MouseEvent<HTMLElement>,
    newViewMode: ViewMode | null,
  ) => {
    if (newViewMode !== null) {
      setViewMode(newViewMode);
    }
  };

  return (
    <Box>
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        mb: 3,
        flexWrap: 'wrap',
        gap: 2
      }}>
        <Typography variant="h4">Courses</Typography>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <ToggleButtonGroup
            value={viewMode}
            exclusive
            onChange={handleViewModeChange}
            aria-label="view mode"
            size="small"
          >
            <ToggleButton value="table" aria-label="table view">
              <Tooltip title="Table view">
                <ViewListIcon />
              </Tooltip>
            </ToggleButton>
            <ToggleButton value="tiles" aria-label="tile view">
              <Tooltip title="Tile view">
                <ViewModuleIcon />
              </Tooltip>
            </ToggleButton>
          </ToggleButtonGroup>
          <Button 
            variant="contained" 
            startIcon={<AddIcon />}
            onClick={() => {}}
          >
            Add Course
          </Button>
        </Box>
      </Box>
      
      {viewMode === 'table' ? (
        <Paper sx={{ width: '100%', overflow: 'hidden', mb: 2 }}>
          <TableContainer>
            <Table aria-label="collapsible table">
              <TableHead>
                <TableRow>
                  <TableCell />
                  <TableCell>Course</TableCell>
                  <TableCell>Duration</TableCell>
                  <TableCell>Students</TableCell>
                  <TableCell>Level</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {courses
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((row) => (
                    <Row key={row.id} row={row} />
                  ))}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={courses.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
          />
        </Paper>
      ) : (
        <Box sx={{ 
          width: '100%',
          overflow: 'hidden',
          px: { xs: 2, sm: 3 },
          '& > div': {
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(auto-fill, minmax(300px, 1fr))',
              md: 'repeat(auto-fill, minmax(320px, 1fr))'
            },
            gap: 3,
            width: '100%',
            m: 0,
            p: 0,
            '& > div': {
              width: '100%',
              maxWidth: '100%',
              m: 0,
              p: 0
            }
          }
        }}>
          <Box>
            {courses
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((course) => (
                <Box key={course.id}>
                  <CourseTile course={course} />
                </Box>
              ))}
          </Box>
          <Box sx={{ 
            mt: 2,
            width: '100%',
            overflowX: 'auto',
            px: { xs: 2, sm: 3 }
          }}>
            <TablePagination
              rowsPerPageOptions={[8, 16, 24]}
              component="div"
              count={courses.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
            />
          </Box>
        </Box>
      )}
    </Box>
  );
}
