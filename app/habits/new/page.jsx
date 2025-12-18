'use client';

import { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Alert,
  Stepper,
  Step,
  StepLabel,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Paper,
} from '@mui/material';
import {
  Add as AddIcon,
  ArrowBack as ArrowBackIcon,
  Schedule as ScheduleIcon,
  CheckCircle as CheckCircleIcon,
  Info as InfoIcon,
} from '@mui/icons-material';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { v4 as uuidv4 } from 'uuid';

const steps = ['Habit Details', 'Set Reminder', 'Confirmation'];

export default function NewHabitPage() {
  const [activeStep, setActiveStep] = useState(0);
  const [habitName, setHabitName] = useState('');
  const [reminderTime, setReminderTime] = useState('09:00');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [existingHabits, setExistingHabits] = useState([]);
  const router = useRouter();

  useEffect(() => {
    const savedHabits = JSON.parse(localStorage.getItem('habits') || '[]');
    setExistingHabits(savedHabits.map(h => h.name.toLowerCase()));
  }, []);

  const handleNext = () => {
    if (activeStep === 0) {
      if (!habitName.trim()) {
        setError('Please enter a habit name');
        return;
      }
      
      if (habitName.trim().length < 2) {
        setError('Habit name must be at least 2 characters long');
        return;
      }
      
      const normalizedName = habitName.toLowerCase().trim();
      if (existingHabits.includes(normalizedName)) {
        setError('A habit with this name already exists');
        return;
      }
      
      setError('');
    }
    setActiveStep((prevStep) => prevStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };

  const handleSubmit = () => {
    const newHabit = {
      id: uuidv4(),
      name: habitName.trim(),
      reminderTime: reminderTime,
      completions: [],
      currentStreak: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const savedHabits = JSON.parse(localStorage.getItem('habits') || '[]');
    const updatedHabits = [...savedHabits, newHabit];
    localStorage.setItem('habits', JSON.stringify(updatedHabits));

    setSuccess('Habit created successfully! Redirecting...');
    
    setTimeout(() => {
      router.push('/habits');
    }, 1500);
  };

  const generateTimeOptions = () => {
    const options = [];
    for (let hour = 0; hour < 24; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        const displayHour = hour % 12 || 12;
        const ampm = hour < 12 ? 'AM' : 'PM';
        const label = `${displayHour}:${minute.toString().padStart(2, '0')} ${ampm}`;
        options.push({ time, label });
      }
    }
    return options;
  };

  const renderStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Box>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
              What habit would you like to track daily?
            </Typography>
            <TextField
              fullWidth
              label="Habit Name"
              value={habitName}
              onChange={(e) => setHabitName(e.target.value)}
              placeholder="e.g., Drink 8 glasses of water, Read 30 minutes, Exercise for 20 mins"
              variant="outlined"
              margin="normal"
              error={!!error}
              helperText={error || "Be specific and make it measurable"}
              autoFocus
            />
            <Paper 
              elevation={0} 
              sx={{ 
                p: 2, 
                mt: 2, 
                bgcolor: 'info.light', 
                borderRadius: 2,
                border: '1px solid',
                borderColor: 'info.main'
              }}
            >
              <Box display="flex" alignItems="flex-start" gap={1}>
                <InfoIcon color="info" sx={{ mt: 0.5 }} />
                <Box>
                  <Typography variant="body2" fontWeight={600} color="info.dark">
                    💡 Tips for effective habits:
                  </Typography>
                  <Typography variant="body2" color="info.dark">
                    • Make it specific and measurable<br/>
                    • Start small and achievable<br/>
                    • Choose a consistent time<br/>
                    • Make it enjoyable or rewarding
                  </Typography>
                </Box>
              </Box>
            </Paper>
          </Box>
        );
      
      case 1:
        return (
          <Box>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
              Set Daily Reminder (Optional)
            </Typography>
            <FormControl fullWidth margin="normal">
              <InputLabel>Select reminder time</InputLabel>
              <Select
                value={reminderTime}
                label="Select reminder time"
                onChange={(e) => setReminderTime(e.target.value)}
                startAdornment={<ScheduleIcon sx={{ mr: 1, color: 'action.active' }} />}
              >
                {generateTimeOptions().map(({ time, label }) => (
                  <MenuItem key={time} value={time}>
                    {label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Paper 
              elevation={0} 
              sx={{ 
                p: 2, 
                mt: 2, 
                bgcolor: 'warning.light', 
                borderRadius: 2,
                border: '1px solid',
                borderColor: 'warning.main'
              }}
            >
              <Box display="flex" alignItems="flex-start" gap={1}>
                <InfoIcon color="warning" sx={{ mt: 0.5 }} />
                <Box>
                  <Typography variant="body2" fontWeight={600} color="warning.dark">
                    ⏰ About reminders:
                  </Typography>
                  <Typography variant="body2" color="warning.dark">
                    • You'll be reminded at this time daily<br/>
                    • Browser notification permission required<br/>
                    • Notifications work even when app is closed<br/>
                    • You can change or disable later
                  </Typography>
                </Box>
              </Box>
            </Paper>
          </Box>
        );
      
      case 2:
        return (
          <Box>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
              Confirm Your New Habit
            </Typography>
            <Card variant="outlined" sx={{ p: 3, mb: 3, bgcolor: 'background.default', borderColor: 'primary.light' }}>
              <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600, color: 'primary.main' }}>
                Habit Details
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    Habit Name:
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    {habitName}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    Daily Reminder:
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    {reminderTime ? `${reminderTime} daily` : 'No reminder set'}
                  </Typography>
                </Grid>
              </Grid>
              <Box mt={2}>
                <Typography variant="body2" color="text.secondary">
                  You'll start with a 0-day streak. Mark it done daily to build your streak and track progress!
                </Typography>
              </Box>
            </Card>
            {success && (
              <Alert 
                severity="success" 
                icon={<CheckCircleIcon />}
                sx={{ mb: 2 }}
              >
                {success}
              </Alert>
            )}
          </Box>
        );
      
      default:
        return null;
    }
  };

  const getStepDescription = (step) => {
    switch (step) {
      case 0: return 'Define what you want to track';
      case 1: return 'Set optional daily reminder';
      case 2: return 'Review and create habit';
      default: return '';
    }
  };

  return (
    <Box maxWidth="800px" mx="auto">
      <Button
        startIcon={<ArrowBackIcon />}
        component={Link}
        href="/habits"
        sx={{ mb: 3 }}
      >
        Back to Habits
      </Button>
      
      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Typography variant="h4" gutterBottom align="center" color="primary" sx={{ fontWeight: 700, mb: 1 }}>
            Create New Habit
          </Typography>
          <Typography variant="body1" align="center" color="text.secondary" sx={{ mb: 4 }}>
            Build a new daily habit step by step
          </Typography>
          
          <Stepper activeStep={activeStep} sx={{ mb: 6 }}>
            {steps.map((label, index) => (
              <Step key={label}>
                <StepLabel 
                  optional={
                    <Typography variant="caption" color="text.secondary">
                      {getStepDescription(index)}
                    </Typography>
                  }
                >
                  {label}
                </StepLabel>
              </Step>
            ))}
          </Stepper>
          
          <Box sx={{ mb: 4 }}>
            {renderStepContent(activeStep)}
          </Box>
          
          <Box sx={{ display: 'flex', justifyContent: 'space-between', pt: 2 }}>
            <Button
              disabled={activeStep === 0}
              onClick={handleBack}
              variant="outlined"
              sx={{ minWidth: 100 }}
            >
              Back
            </Button>
            
            {activeStep === steps.length - 1 ? (
              <Button
                variant="contained"
                onClick={handleSubmit}
                startIcon={<CheckCircleIcon />}
                disabled={!!success}
                sx={{ minWidth: 150 }}
              >
                {success ? 'Creating...' : 'Create Habit'}
              </Button>
            ) : (
              <Button
                variant="contained"
                onClick={handleNext}
                endIcon={<AddIcon />}
                sx={{ minWidth: 100 }}
              >
                Next
              </Button>
            )}
          </Box>
        </CardContent>
      </Card>
      
      {/* Tips Section */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom color="primary" sx={{ fontWeight: 600, mb: 3 }}>
            🚀 Tips for Habit Success
          </Typography>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Box>
                <Typography variant="subtitle2" gutterBottom color="success.main" sx={{ fontWeight: 600 }}>
                  Starting Strong
                </Typography>
                <Typography variant="body2" color="text.secondary" paragraph>
                  • Begin with just 1-3 habits maximum<br/>
                  • Make each habit easy to do daily (2-5 minutes)<br/>
                  • Track at the same time each day<br/>
                  • Start your streak today, not tomorrow
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} md={6}>
              <Box>
                <Typography variant="subtitle2" gutterBottom color="warning.main" sx={{ fontWeight: 600 }}>
                  Maintaining Momentum
                </Typography>
                <Typography variant="body2" color="text.secondary" paragraph>
                  • Never miss two days in a row<br/>
                  • Review your progress weekly<br/>
                  • Celebrate streak milestones<br/>
                  • Adjust habits if they're not working
                </Typography>
              </Box>
            </Grid>
          </Grid>
          <Box mt={3}>
            <Typography variant="body2" color="text.secondary" fontStyle="italic">
              "We are what we repeatedly do. Excellence, then, is not an act, but a habit." — Aristotle
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}