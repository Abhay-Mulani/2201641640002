import React, { useState } from 'react';
import { Box, Button, TextField, Typography, Paper, Divider } from '@mui/material';

export default function StatsPage() {
  const [shortcode, setShortcode] = useState('');
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  const [loading, setLoading] = useState(false);
  const fetchStats = async () => {
    setError('');
    setStats(null);
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:5000/shorturls/${shortcode}`);
      const data = await res.json();
      if (res.ok) setStats(data);
      else setError(data.error || 'Error fetching stats');
    } catch {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#232323', py: 6 }}>
      <Paper elevation={3} sx={{ maxWidth: 600, mx: 'auto', p: 4, borderRadius: 3, bgcolor: '#181c24' }}>
        <Typography variant="h4" color="white" fontWeight={600} mb={2}>
          Short URL Statistics
        </Typography>
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2, mb: 2 }}>
          <TextField
            label="Shortcode"
            variant="outlined"
            size="small"
            value={shortcode}
            onChange={e => setShortcode(e.target.value)}
            sx={{ flex: 1, bgcolor: '#fff', borderRadius: 1 }}
            autoFocus
          />
          <Button
            variant="contained"
            color="primary"
            onClick={fetchStats}
            disabled={loading}
            sx={{ minWidth: 120, fontWeight: 600 }}
          >
            {loading ? 'Loading...' : 'Get Stats'}
          </Button>
        </Box>
        {error && <Typography color="error" mt={2}>{error}</Typography>}
        {stats && (
          <Paper elevation={1} sx={{ p: 3, bgcolor: '#fff', borderRadius: 2 }}>
            <Typography variant="subtitle1" fontWeight={600} gutterBottom>
              Original URL:
            </Typography>
            <Typography variant="body1" sx={{ wordBreak: 'break-all', mb: 1 }}>
              {stats.originalUrl}
            </Typography>
            <Divider sx={{ my: 1 }} />
            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2, mb: 1 }}>
              <Typography variant="body2"><b>Created At:</b> {new Date(stats.createdAt).toLocaleString()}</Typography>
              <Typography variant="body2"><b>Expiry:</b> {new Date(stats.expiry).toLocaleString()}</Typography>
              <Typography variant="body2"><b>Total Clicks:</b> {stats.totalClicks}</Typography>
            </Box>
            <Divider sx={{ my: 1 }} />
            <Typography variant="subtitle1" fontWeight={600} gutterBottom>
              Click Details:
            </Typography>
            {stats.clicks && stats.clicks.length > 0 ? (
              stats.clicks.map((click, idx) => (
                <Box key={idx} sx={{ mb: 1, pl: 1, borderLeft: '3px solid #1976d2', bgcolor: '#f5f5f5', borderRadius: 1 }}>
                  <Typography><b>Time:</b> {new Date(click.timestamp).toLocaleString()}</Typography>
                  <Typography><b>Referrer:</b> {click.referrer || 'N/A'}</Typography>
                  <Typography><b>Geo:</b> {click.geo || 'N/A'}</Typography>
                </Box>
              ))
            ) : (
              <Typography variant="body2" color="text.secondary">No clicks yet.</Typography>
            )}
          </Paper>
        )}
      </Paper>
    </Box>
  );
}
