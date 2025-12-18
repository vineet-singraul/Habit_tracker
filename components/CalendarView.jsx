'use client';

import { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Typography,
  IconButton,
  Card,
  CardContent,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import {
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  Today as TodayIcon,
  CheckCircle as CheckCircleIcon,
  RadioButtonUnchecked as UncheckedIcon,
} from '@mui/icons-material';
import { format, subDays, addDays, isSameDay, parseISO, startOfWeek, endOfWeek, eachDayOfInterval } from 'date-fns';

const CalendarView = ({ habits = [] }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [viewMode, setViewMode] = useState('month');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedHabit, setSelectedHabit] = useState(null);

  useEffect(() => {
    if (habits.length > 0 && !selectedHabit) {
      setSelectedHabit(habits[0].id);
    }
  }, [habits, selectedHabit]);

  const getDaysInView = () => {
    const days = [];
    const today = new Date();
    
    // Show last 30 days
    for (let i = 29; i >= 0; i--) {
      const date = new Date();
      date.setDate(today.getDate() - i);
      days.push(date);
    }
    
    return days;
  };

  const isDateCompleted = (date, habit) => {
    if (!habit || !habit.completions) return false;
    const dateStr = format(date, 'yyyy-MM-dd');
    return habit.completions.some(c => c.date === dateStr);
  };

  const getCompletionStats = (date) => {
    const completed = habits.filter(habit => 
      isDateCompleted(date, habit)
    ).length;
    return {
      completed,
      total: habits.length,
      percentage: habits.length > 0 ? Math.round((completed / habits.length) * 100) : 0,
    };
  };

  const getCompletionColor = (percentage) => {
    if (percentage === 100) return theme.palette.success.main;
    if (percentage >= 75) return theme.palette.success.light;
    if (percentage >= 50) return theme.palette.warning.main;
    if (percentage >= 25) return theme.palette.warning.light;
    return theme.palette.error.light;
  };

  const days = getDaysInView();
  const selectedHabitData = habits.find(h => h.id === selectedHabit);

  const handlePrevMonth = () => {
    setCurrentDate(subDays(currentDate, 30));
  };

  const handleNextMonth = () => {
    setCurrentDate(addDays(currentDate, 30));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  return (
    <Box>
      {/* Calendar Controls */}
      <Box display="flex" flexDirection={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'stretch', sm: 'center' }} gap={2} mb={3}>
        <Box display="flex" alignItems="center" gap={1} justifyContent={{ xs: 'center', sm: 'flex-start' }}>
          <IconButton onClick={handlePrevMonth} size="small">
            <ChevronLeftIcon />
          </IconButton>
          
          <Typography variant="h6" align="center" sx={{ minWidth: isMobile ? '100%' : 'auto' }}>
            {format(subDays(new Date(), 29), 'MMM d')} - {format(new Date(), 'MMM d, yyyy')}
          </Typography>
          
          <IconButton onClick={handleNextMonth} size="small" disabled>
            <ChevronRightIcon />
          </IconButton>
          
          <IconButton onClick={handleToday} size="small">
            <TodayIcon />
          </IconButton>
        </Box>
        
        <ToggleButtonGroup
          value={viewMode}
          exclusive
          onChange={(e, newMode) => newMode && setViewMode(newMode)}
          size="small"
          sx={{ 
            alignSelf: { xs: 'center', sm: 'flex-end' },
            flexWrap: 'wrap',
            justifyContent: 'center'
          }}
        >
          <ToggleButton value="month">All Habits</ToggleButton>
          {habits.length > 0 && (
            <ToggleButton value="single" disabled={habits.length === 0}>
              Single Habit
            </ToggleButton>
          )}
        </ToggleButtonGroup>
      </Box>

      {/* Habit Selector for Single View */}
      {viewMode === 'single' && habits.length > 0 && (
        <Box mb={3}>
          <Typography variant="subtitle2" gutterBottom>
            Select Habit to View:
          </Typography>
          <ToggleButtonGroup
            value={selectedHabit}
            exclusive
            onChange={(e, newHabit) => setSelectedHabit(newHabit)}
            sx={{ 
              flexWrap: 'wrap', 
              gap: 1,
              '& .MuiToggleButton-root': {
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 2,
                px: 2,
                py: 0.5,
              }
            }}
          >
            {habits.map(habit => (
              <ToggleButton 
                key={habit.id} 
                value={habit.id}
                sx={{
                  '&.Mui-selected': {
                    backgroundColor: 'primary.main',
                    color: 'white',
                    '&:hover': {
                      backgroundColor: 'primary.dark',
                    }
                  }
                }}
              >
                {habit.name} ({habit.currentStreak}🔥)
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </Box>
      )}

      {/* Calendar Grid */}
      <Grid container spacing={1}>
        {/* Day Headers */}
        <Grid container item xs={12} spacing={1} mb={1}>
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, index) => (
            <Grid 
              item 
              xs 
              key={index} 
              sx={{ 
                textAlign: 'center',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: 32
              }}
            >
              <Typography 
                variant="caption" 
                color="text.secondary" 
                fontWeight="medium"
                sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
              >
                {day}
              </Typography>
            </Grid>
          ))}
        </Grid>

        {/* Calendar Days */}
        <Grid container item xs={12} spacing={1}>
          {days.map((date, index) => {
            const isToday = isSameDay(date, new Date());
            const stats = getCompletionStats(date);
            const isCompleted = selectedHabitData ? isDateCompleted(date, selectedHabitData) : false;
            
            return (
              <Grid item xs key={index}>
                <Tooltip 
                  title={
                    <Box>
                      <Typography variant="body2" fontWeight={600}>
                        {format(date, 'EEEE, MMMM d, yyyy')}
                      </Typography>
                      {viewMode === 'month' ? (
                        <Typography variant="body2">
                          Completed: {stats.completed}/{stats.total} habits ({stats.percentage}%)
                        </Typography>
                      ) : selectedHabitData ? (
                        <Typography variant="body2">
                          {isCompleted ? '✅ Completed this habit' : '❌ Did not complete this habit'}
                        </Typography>
                      ) : null}
                    </Box>
                  }
                  arrow
                  placement="top"
                >
                  <Card 
                    sx={{ 
                      height: { xs: 60, sm: 80 },
                      bgcolor: isToday 
                        ? 'primary.light' 
                        : viewMode === 'single' && isCompleted
                          ? 'success.light'
                          : 'background.paper',
                      border: isToday ? 2 : 1,
                      borderColor: isToday 
                        ? 'primary.main' 
                        : viewMode === 'single' && isCompleted
                          ? 'success.main'
                          : 'divider',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      p: 1,
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      '&:hover': {
                        transform: 'scale(1.05)',
                        boxShadow: 2,
                      }
                    }}
                  >
                    <Typography 
                      variant="caption" 
                      sx={{ 
                        color: isToday ? 'primary.contrastText' : 'text.primary',
                        fontWeight: isToday ? 600 : 400,
                        fontSize: { xs: '0.75rem', sm: '0.875rem' }
                      }}
                    >
                      {format(date, 'd')}
                    </Typography>
                    
                    {viewMode === 'month' ? (
                      <Box sx={{ mt: 0.5, width: '100%' }}>
                        {stats.percentage > 0 && (
                          <Box
                            sx={{
                              width: '100%',
                              height: 4,
                              bgcolor: getCompletionColor(stats.percentage),
                              borderRadius: 0.5,
                              mx: 'auto',
                            }}
                          />
                        )}
                        <Typography 
                          variant="caption" 
                          sx={{ 
                            fontSize: { xs: '0.6rem', sm: '0.7rem' },
                            color: 'text.secondary',
                            display: 'block',
                            textAlign: 'center'
                          }}
                        >
                          {stats.percentage}%
                        </Typography>
                      </Box>
                    ) : selectedHabitData ? (
                      <Box sx={{ mt: 0.5 }}>
                        {isCompleted ? (
                          <CheckCircleIcon sx={{ fontSize: { xs: 14, sm: 16 }, color: 'success.main' }} />
                        ) : (
                          <UncheckedIcon sx={{ fontSize: { xs: 14, sm: 16 }, color: 'text.disabled' }} />
                        )}
                      </Box>
                    ) : null}
                    
                    {isToday && (
                      <Typography 
                        variant="caption" 
                        sx={{ 
                          fontSize: '0.6rem',
                          color: 'primary.main',
                          position: 'absolute',
                          bottom: 2,
                        }}
                      >
                        Today
                      </Typography>
                    )}
                  </Card>
                </Tooltip>
              </Grid>
            );
          })}
        </Grid>
      </Grid>

      {/* Legend */}
      <Box mt={3} display="flex" gap={2} flexWrap="wrap" justifyContent="center">
        {viewMode === 'month' ? (
          <>
            <Box display="flex" alignItems="center" gap={0.5}>
              <Box width={20} height={4} bgcolor={theme.palette.success.main} borderRadius={0.5} />
              <Typography variant="caption">75-100%</Typography>
            </Box>
            <Box display="flex" alignItems="center" gap={0.5}>
              <Box width={20} height={4} bgcolor={theme.palette.warning.main} borderRadius={0.5} />
              <Typography variant="caption">50-74%</Typography>
            </Box>
            <Box display="flex" alignItems="center" gap={0.5}>
              <Box width={20} height={4} bgcolor={theme.palette.warning.light} borderRadius={0.5} />
              <Typography variant="caption">25-49%</Typography>
            </Box>
            <Box display="flex" alignItems="center" gap={0.5}>
              <Box width={20} height={4} bgcolor={theme.palette.error.light} borderRadius={0.5} />
              <Typography variant="caption">0-24%</Typography>
            </Box>
            <Box display="flex" alignItems="center" gap={0.5}>
              <Box width={20} height={20} border={2} borderColor="primary.main" borderRadius={0.5} />
              <Typography variant="caption">Today</Typography>
            </Box>
          </>
        ) : (
          <>
            <Box display="flex" alignItems="center" gap={0.5}>
              <CheckCircleIcon sx={{ fontSize: 14, color: 'success.main' }} />
              <Typography variant="caption">Completed</Typography>
            </Box>
            <Box display="flex" alignItems="center" gap={0.5}>
              <UncheckedIcon sx={{ fontSize: 14, color: 'text.disabled' }} />
              <Typography variant="caption">Not Completed</Typography>
            </Box>
          </>
        )}
      </Box>

      {/* Summary Stats */}
      <Box mt={4}>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ p: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Total Days Tracked
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 600 }}>
                30
              </Typography>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ p: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Best Day
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 600, color: 'success.main' }}>
                {Math.max(...days.map(date => getCompletionStats(date).percentage))}%
              </Typography>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ p: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Average Completion
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 600, color: 'primary.main' }}>
                {Math.round(days.reduce((sum, date) => sum + getCompletionStats(date).percentage, 0) / 30)}%
              </Typography>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ p: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Current Streak
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 600, color: 'warning.main' }}>
                {habits.reduce((min, habit) => Math.min(min, habit.currentStreak), Infinity)} days
              </Typography>
            </Card>
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
};

export default CalendarView;