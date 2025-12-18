'use client';

import { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Snackbar,
  CircularProgress,
  Tooltip,
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  CalendarToday as CalendarIcon,
  TrendingUp as TrendingUpIcon,
  Download as DownloadIcon,
  Notifications as NotificationsIcon,
  CheckCircle as CheckCircleIcon,
  RadioButtonUnchecked as UncheckedIcon,
} from '@mui/icons-material';
import { format, isToday } from 'date-fns';
import Link from 'next/link';
import CalendarView from '../../components/CalendarView';
import { useRouter } from 'next/navigation';

export default function HabitsPage() {
  const [habits, setHabits] = useState([]);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [habitToDelete, setHabitToDelete] = useState(null);
  const [notificationPermission, setNotificationPermission] = useState('default');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const savedHabits = JSON.parse(localStorage.getItem('habits') || '[]');
    setHabits(savedHabits);
    
    // Request notification permission
    if ('Notification' in window) {
      setNotificationPermission(Notification.permission);
    }
    
    setLoading(false);
    
    // Check for reminders
    checkReminders(savedHabits);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      checkReminders(habits);
    }, 60000); // Check every minute

    return () => clearInterval(interval);
  }, [habits]);

  const checkReminders = (habitsList) => {
    const now = new Date();
    habitsList.forEach(habit => {
      if (habit.reminderTime) {
        const [hours, minutes] = habit.reminderTime.split(':');
        const reminderTime = new Date();
        reminderTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
        
        // Show reminder if within 5 minutes and not already marked today
        const diffMs = reminderTime - now;
        const diffMins = diffMs / (1000 * 60);
        
        if (diffMins > 0 && diffMins <= 5 && !isTodayMarked(habit)) {
          showReminderNotification(habit);
        }
      }
    });
  };

  const isTodayMarked = (habit) => {
    const today = format(new Date(), 'yyyy-MM-dd');
    return habit.completions?.some(c => c.date === today) || false;
  };

  const showReminderNotification = (habit) => {
    if (notificationPermission === 'granted') {
      try {
        new Notification(`Habit Reminder: ${habit.name}`, {
          body: `It's time to complete your habit "${habit.name}"!`,
          icon: '/icon.png',
          tag: `reminder-${habit.id}-${format(new Date(), 'yyyy-MM-dd')}`,
        });
      } catch (error) {
        console.log('Notification error:', error);
      }
    }
  };

  const toggleHabitCompletion = (habitId) => {
    const updatedHabits = habits.map(habit => {
      if (habit.id === habitId) {
        const today = format(new Date(), 'yyyy-MM-dd');
        const completions = habit.completions || [];
        const existingIndex = completions.findIndex(c => c.date === today);
        
        let newCompletions;
        if (existingIndex >= 0) {
          // Remove today's completion
          newCompletions = completions.filter(c => c.date !== today);
          setSnackbar({
            open: true,
            message: 'Habit marked as undone for today',
            severity: 'warning',
          });
        } else {
          // Add today's completion
          newCompletions = [...completions, { date: today, completed: true }];
          setSnackbar({
            open: true,
            message: 'Habit marked as done for today! 🎉',
            severity: 'success',
          });
        }
        
        return {
          ...habit,
          completions: newCompletions,
          currentStreak: calculateCurrentStreak(newCompletions),
        };
      }
      return habit;
    });
    
    setHabits(updatedHabits);
    localStorage.setItem('habits', JSON.stringify(updatedHabits));
  };

  const calculateCurrentStreak = (completions) => {
    if (!completions || completions.length === 0) return 0;
    
    const sortedDates = completions
      .map(c => new Date(c.date))
      .sort((a, b) => b - a);
    
    let streak = 0;
    let currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);
    
    // Check today
    const todayStr = format(currentDate, 'yyyy-MM-dd');
    if (completions.some(c => c.date === todayStr)) {
      streak++;
      currentDate.setDate(currentDate.getDate() - 1);
    } else {
      // If today is not completed, check yesterday
      currentDate.setDate(currentDate.getDate() - 1);
    }
    
    // Check consecutive days
    for (let i = 0; i < 365; i++) {
      const dateStr = format(currentDate, 'yyyy-MM-dd');
      if (completions.some(c => c.date === dateStr)) {
        streak++;
        currentDate.setDate(currentDate.getDate() - 1);
      } else {
        break;
      }
    }
    
    return streak;
  };

  const handleDeleteClick = (habitId) => {
    setHabitToDelete(habitId);
    setOpenDeleteDialog(true);
  };

  const handleDeleteConfirm = () => {
    const updatedHabits = habits.filter(habit => habit.id !== habitToDelete);
    setHabits(updatedHabits);
    localStorage.setItem('habits', JSON.stringify(updatedHabits));
    setOpenDeleteDialog(false);
    setHabitToDelete(null);
    setSnackbar({
      open: true,
      message: 'Habit deleted successfully',
      severity: 'info',
    });
  };

  const handleRequestNotificationPermission = () => {
    if ('Notification' in window) {
      Notification.requestPermission().then(permission => {
        setNotificationPermission(permission);
        setSnackbar({
          open: true,
          message: `Notification permission: ${permission}`,
          severity: permission === 'granted' ? 'success' : 'info',
        });
      });
    } else {
      setSnackbar({
        open: true,
        message: 'Browser does not support notifications',
        severity: 'warning',
      });
    }
  };

  const exportToCSV = () => {
    const headers = ['Date', ...habits.map(h => h.name)];
    const today = new Date();
    const dates = [];
    
    // Generate last 30 days
    for (let i = 29; i >= 0; i--) {
      const date = new Date();
      date.setDate(today.getDate() - i);
      dates.push(format(date, 'yyyy-MM-dd'));
    }
    
    const rows = dates.map(date => {
      const row = [date];
      habits.forEach(habit => {
        const completed = habit.completions?.some(c => c.date === date) ? 'Yes' : 'No';
        row.push(completed);
      });
      return row;
    });
    
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `habit-tracker-${format(new Date(), 'yyyy-MM-dd')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    setSnackbar({
      open: true,
      message: 'Data exported as CSV successfully',
      severity: 'success',
    });
  };

  const calculateTotalCompletionRate = () => {
    if (habits.length === 0) return 0;
    const totalPossible = habits.length * 30; // Last 30 days
    const totalCompleted = habits.reduce((sum, habit) => {
      return sum + (habit.completions?.filter(c => {
        const date = new Date(c.date);
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        return date >= thirtyDaysAgo;
      }).length || 0);
    }, 0);
    return Math.round((totalCompleted / totalPossible) * 100);
  };

  const getTodaysCompletionCount = () => {
    const today = format(new Date(), 'yyyy-MM-dd');
    return habits.filter(habit => 
      habit.completions?.some(c => c.date === today)
    ).length;
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress size={60} />
      </Box>
    );
  }

  return (
    <Box>
      {/* Stats Bar */}
      <Card sx={{ mb: 4, bgcolor: 'background.paper' }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={6} md={3}>
              <Box>
                <Typography variant="body2" color="text.secondary">
                  Total Habits
                </Typography>
                <Typography variant="h4" color="primary" sx={{ fontWeight: 600 }}>
                  {habits.length}
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Box>
                <Typography variant="body2" color="text.secondary">
                  Today's Completion
                </Typography>
                <Typography variant="h4" color="success.main" sx={{ fontWeight: 600 }}>
                  {getTodaysCompletionCount()}/{habits.length || 1}
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Box>
                <Typography variant="body2" color="text.secondary">
                  Overall Completion
                </Typography>
                <Typography variant="h4" color="warning.main" sx={{ fontWeight: 600 }}>
                  {calculateTotalCompletionRate()}%
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Box display="flex" gap={1} justifyContent={{ xs: 'flex-start', md: 'flex-end' }}>
                <Tooltip title="Create New Habit">
                  <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    component={Link}
                    href="/habits/new"
                    size="small"
                  >
                    New
                  </Button>
                </Tooltip>
                <Tooltip title="Export CSV">
                  <Button
                    variant="outlined"
                    startIcon={<DownloadIcon />}
                    onClick={exportToCSV}
                    disabled={habits.length === 0}
                    size="small"
                  >
                    Export
                  </Button>
                </Tooltip>
                <Tooltip title="Enable Notifications">
                  <Button
                    variant="outlined"
                    startIcon={<NotificationsIcon />}
                    onClick={handleRequestNotificationPermission}
                    size="small"
                  >
                    {notificationPermission === 'granted' ? 'ON' : 'Notify'}
                  </Button>
                </Tooltip>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {habits.length === 0 ? (
        <Card sx={{ textAlign: 'center', py: 8, mb: 4 }}>
          <CardContent>
            <Typography variant="h4" color="text.secondary" gutterBottom sx={{ mb: 3 }}>
              No habits yet
            </Typography>
            <Typography variant="body1" color="text.secondary" paragraph sx={{ mb: 4, maxWidth: '500px', mx: 'auto' }}>
              Start building your first habit to begin tracking your progress and building streaks!
            </Typography>
            <Button
              variant="contained"
              size="large"
              startIcon={<AddIcon />}
              component={Link}
              href="/habits/new"
              sx={{ mt: 2 }}
            >
              Create Your First Habit
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Habits Grid */}
          <Grid container spacing={3} sx={{ mb: 4 }}>
            {habits.map((habit) => {
              const todayCompleted = isTodayMarked(habit);
              return (
                <Grid item xs={12} sm={6} lg={4} key={habit.id}>
                  <Card sx={{ 
                    height: '100%', 
                    display: 'flex', 
                    flexDirection: 'column',
                    border: todayCompleted ? '2px solid' : '1px solid',
                    borderColor: todayCompleted ? 'success.main' : 'divider',
                    transition: 'transform 0.2s, box-shadow 0.2s',
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      boxShadow: 4,
                    }
                  }}>
                    <CardContent sx={{ flexGrow: 1, p: 3 }}>
                      <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                        <Typography variant="h6" component="h2" sx={{ fontWeight: 600 }}>
                          {habit.name}
                        </Typography>
                        <IconButton
                          size="small"
                          onClick={() => handleDeleteClick(habit.id)}
                          color="error"
                          sx={{ ml: 1 }}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Box>
                      
                      <Box mb={2} display="flex" flexWrap="wrap" gap={1}>
                        <Chip
                          icon={<TrendingUpIcon />}
                          label={`${habit.currentStreak} day streak`}
                          color={habit.currentStreak > 0 ? 'success' : 'default'}
                          variant="outlined"
                          size="small"
                        />
                        {habit.reminderTime && (
                          <Chip
                            icon={<NotificationsIcon />}
                            label={habit.reminderTime}
                            size="small"
                            variant="outlined"
                          />
                        )}
                        <Chip
                          label={`${habit.completions?.length || 0} completions`}
                          size="small"
                          variant="outlined"
                        />
                      </Box>
                      
                      <Box sx={{ mt: 2 }}>
                        <Button
                          fullWidth
                          variant={todayCompleted ? "contained" : "outlined"}
                          color={todayCompleted ? "success" : "primary"}
                          onClick={() => toggleHabitCompletion(habit.id)}
                          startIcon={todayCompleted ? <CheckCircleIcon /> : <UncheckedIcon />}
                          sx={{ mb: 1 }}
                        >
                          {todayCompleted ? 'Completed Today' : 'Mark as Done'}
                        </Button>
                        
                        <Button
                          fullWidth
                          variant="text"
                          startIcon={<CalendarIcon />}
                          onClick={() => router.push(`/habits?view=calendar&habit=${habit.id}`)}
                          size="small"
                        >
                          View Calendar
                        </Button>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>

          {/* Calendar View Section */}
          <Card sx={{ mb: 4 }}>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
                <Typography variant="h5" sx={{ fontWeight: 600 }}>
                  📅 30-Day Progress Calendar
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Track your daily completion rates
                </Typography>
              </Box>
              <CalendarView habits={habits} />
            </CardContent>
          </Card>
        </>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={openDeleteDialog} onClose={() => setOpenDeleteDialog(false)}>
        <DialogTitle>Delete Habit</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete this habit? This action cannot be undone and will remove all progress data.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDeleteDialog(false)}>Cancel</Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained">
            Delete Habit
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert 
          onClose={() => setSnackbar({ ...snackbar, open: false })} 
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}