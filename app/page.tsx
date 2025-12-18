'use client';

import { Box, Button, Card, CardContent, Typography, Container, Paper } from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  CheckCircle as CheckCircleIcon,
  Timeline as TimelineIcon,
} from '@mui/icons-material';

export default function HomePage() {
  const features = [
    { icon: '🔥', title: 'Track Streaks', description: 'Build and maintain daily habits with streak counters. Watch your consistency grow!' },
    { icon: '📅', title: '30-Day Calendar', description: 'Visualize your progress over the last month with our beautiful calendar view.' },
    { icon: '⏰', title: 'Smart Reminders', description: 'Set custom daily reminders to never miss a habit. Browser notifications included.' },
    { icon: '📊', title: 'Export Data', description: 'Download your progress as CSV for detailed analysis and record keeping.' },
    { icon: '🎯', title: 'Progress Tracking', description: 'Monitor completion rates and see how you\'re improving over time.' },
    { icon: '📱', title: 'Mobile Friendly', description: 'Use on any device with our fully responsive design that works everywhere.' },
  ];

  const steps = [
    { number: '1', title: 'Create Habits', description: 'Add your daily habits with custom names and optional reminder times.' },
    { number: '2', title: 'Mark Daily', description: 'Check off habits each day to build your streak and track consistency.' },
    { number: '3', title: 'Visualize Progress', description: 'Use the calendar view to see your journey and identify patterns.' },
    { number: '4', title: 'Achieve Goals', description: 'Watch your streaks grow and build lasting habits that transform your life.' },
  ];

  return (
    <Container maxWidth="lg">
      {/* Hero Section */}
      <Paper elevation={0} sx={{ p: { xs: 3, md: 6 }, mb: 6, borderRadius: 4, background: 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(248,250,252,0.95) 100%)', backdropFilter: 'blur(10px)' }}>
        <Box textAlign="center" py={4}>
          <Typography variant="h1" component="h1" gutterBottom sx={{ fontSize: { xs: '2.5rem', md: '3.5rem', lg: '4rem' }, fontWeight: 800, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', mb: 3 }}>
            Build Better Habits,<br />One Day at a Time
          </Typography>
          <Typography variant="h5" color="text.secondary" paragraph sx={{ mb: 4, maxWidth: '800px', mx: 'auto', lineHeight: 1.6 }}>
            A simple, beautiful habit tracker that helps you stay consistent, visualize progress, and maintain streaks to achieve your goals.
          </Typography>
          <Box sx={{ mb: 4, display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button variant="contained" size="large" href="/habits" startIcon={<TrendingUpIcon />} sx={{ px: 4, py: 1.5, fontSize: '1.1rem' }}>
              Start Tracking Now
            </Button>
            <Button variant="outlined" size="large" href="/habits/new" startIcon={<CheckCircleIcon />} sx={{ px: 4, py: 1.5, fontSize: '1.1rem' }}>
              Create First Habit
            </Button>
          </Box>
        </Box>
      </Paper>

      {/* Features Section */}
      <Typography variant="h2" align="center" gutterBottom sx={{ mb: 6, color: 'white' }}>
        Everything You Need to Succeed
      </Typography>

      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3, mb: 8 }}>
        {features.map((feature, index) => (
          <Box key={index} sx={{ flex: '1 1 calc(33.333% - 16px)', minWidth: '280px' }}>
            <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', transition: 'transform 0.3s, box-shadow 0.3s', '&:hover': { transform: 'translateY(-4px)', boxShadow: '0 12px 20px rgba(0,0,0,0.1)' } }}>
              <CardContent sx={{ flexGrow: 1, p: 3, textAlign: 'center' }}>
                <Typography variant="h1" sx={{ fontSize: '3rem', mb: 2 }}>{feature.icon}</Typography>
                <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>{feature.title}</Typography>
                <Typography variant="body1" color="text.secondary">{feature.description}</Typography>
              </CardContent>
            </Card>
          </Box>
        ))}
      </Box>

      {/* How It Works Section */}
      <Paper elevation={0} sx={{ p: { xs: 3, md: 6 }, mb: 6, borderRadius: 4, background: 'rgba(255,255,255,0.95)' }}>
        <Typography variant="h2" align="center" gutterBottom sx={{ mb: 6, color: 'primary.main' }}>How It Works</Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 4, justifyContent: 'center' }}>
          {steps.map((step, index) => (
            <Box key={index} sx={{ flex: '1 1 calc(25% - 16px)', minWidth: '200px', textAlign: 'center' }}>
              <Box sx={{ width: 60, height: 60, borderRadius: '50%', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', mx: 'auto', mb: 3, color: 'white', fontSize: '1.5rem', fontWeight: 'bold' }}>
                {step.number}
              </Box>
              <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>{step.title}</Typography>
              <Typography variant="body1" color="text.secondary">{step.description}</Typography>
            </Box>
          ))}
        </Box>
      </Paper>

      {/* Call to Action */}
      <Box sx={{ textAlign: 'center', p: 6, borderRadius: 4, background: 'linear-gradient(135deg, rgba(102,126,234,0.1) 0%, rgba(118,75,162,0.1) 100%)', border: '1px solid rgba(102,126,234,0.2)' }}>
        <Typography variant="h3" gutterBottom sx={{ mb: 3, color: 'primary.main' }}>Ready to Transform Your Habits?</Typography>
        <Typography variant="h6" color="text.secondary" paragraph sx={{ mb: 4, maxWidth: '600px', mx: 'auto' }}>
          Join thousands of users who have built better habits with our tracker. It's free, simple, and effective.
        </Typography>
        <Button variant="contained" size="large" href="/habits" startIcon={<TimelineIcon />} sx={{ px: 6, py: 1.5, fontSize: '1.2rem', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
          Start Your Journey Today
        </Button>
      </Box>
    </Container>
  );
}
