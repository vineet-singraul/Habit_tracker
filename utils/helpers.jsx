"use client";

export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
};

export const calculateStreak = (completions) => {
  if (!completions || completions.length === 0) return 0;
  
  const sortedDates = completions
    .map(c => new Date(c.date))
    .sort((a, b) => b - a);
  
  let streak = 0;
  let currentDate = new Date();
  currentDate.setHours(0, 0, 0, 0);
  
  // Check today
  const todayStr = currentDate.toISOString().split('T')[0];
  if (completions.some(c => c.date === todayStr)) {
    streak++;
    currentDate.setDate(currentDate.getDate() - 1);
  } else {
    currentDate.setDate(currentDate.getDate() - 1);
  }
  
  // Check consecutive days
  for (let i = 0; i < 365; i++) {
    const dateStr = currentDate.toISOString().split('T')[0];
    if (completions.some(c => c.date === dateStr)) {
      streak++;
      currentDate.setDate(currentDate.getDate() - 1);
    } else {
      break;
    }
  }
  
  return streak;
};

export const exportToCSV = (habits, fileName = 'habit-tracker-export.csv') => {
  const headers = ['Date', ...habits.map(h => h.name)];
  const today = new Date();
  const dates = [];
  
  // Generate last 30 days
  for (let i = 29; i >= 0; i--) {
    const date = new Date();
    date.setDate(today.getDate() - i);
    dates.push(date.toISOString().split('T')[0]);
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
  link.setAttribute('download', fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};