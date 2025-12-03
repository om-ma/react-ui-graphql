import React from 'react';
import {
  Card,
  CardContent,
  CardMedia,
  Typography,
  Chip,
  Box,
  IconButton,
  Collapse,
} from '@mui/material';
import {
  School as SchoolIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
} from '@mui/icons-material';

interface CourseTileProps {
  course: {
    id: number;
    title: string;
    instructor: string;
    duration: string;
    students: number;
    level: string;
    status: string;
    description: string;
    prerequisites: string[];
  };
}

const CourseTile: React.FC<CourseTileProps> = ({ course }) => {
  const [expanded, setExpanded] = React.useState(false);

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' } }}>
        <CardMedia
          sx={{
            width: { xs: '100%', sm: 200 },
            height: { xs: 140, sm: '100%' },
            bgcolor: 'primary.main',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
          }}
        >
          <SchoolIcon sx={{ fontSize: 60 }} />
        </CardMedia>
        <CardContent sx={{ flex: 1 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography variant="h6" component="div">
              {course.title}
            </Typography>
            <Box>
              <Chip
                label={course.status}
                size="small"
                color={course.status === 'Active' ? 'success' : 'warning'}
                variant="outlined"
                sx={{ mr: 1 }}
              />
              <IconButton size="small" onClick={() => setExpanded(!expanded)}>
                {expanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
              </IconButton>
            </Box>
          </Box>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Instructor: {course.instructor}
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, mb: 1, flexWrap: 'wrap' }}>
            <Chip
              label={course.level}
              size="small"
              color={
                course.level === 'Beginner'
                  ? 'primary'
                  : course.level === 'Intermediate'
                  ? 'secondary'
                  : 'success'
              }
            />
            <Chip
              label={`${course.students} students`}
              size="small"
              variant="outlined"
            />
            <Chip label={course.duration} size="small" variant="outlined" />
          </Box>
          <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
            <IconButton size="small" color="primary">
              <EditIcon fontSize="small" />
            </IconButton>
            <IconButton size="small" color="error">
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Box>
        </CardContent>
      </Box>
      <Collapse in={expanded} timeout="auto" unmountOnExit>
        <Box sx={{ p: 2, pt: 0 }}>
          <Typography variant="subtitle2" color="text.secondary" gutterBottom>
            Description
          </Typography>
          <Typography variant="body2" paragraph>
            {course.description}
          </Typography>
          <Typography variant="subtitle2" color="text.secondary" gutterBottom>
            Prerequisites
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            {course.prerequisites.map((prereq, index) => (
              <Chip key={index} label={prereq} size="small" variant="outlined" />
            ))}
          </Box>
        </Box>
      </Collapse>
    </Card>
  );
};

export default CourseTile;
