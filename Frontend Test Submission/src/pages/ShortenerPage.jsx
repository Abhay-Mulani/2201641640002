
import React, { useState } from 'react';
import { Box, Button, TextField, Typography, Paper, Grid, Card, CardContent, CardActions, IconButton, Tooltip, Snackbar, Alert } from '@mui/material';

const initialInputs = [{ url: '', validity: '', shortcode: '' }];

export default function ShortenerPage() {
  const [inputs, setInputs] = useState(initialInputs);
  const [results, setResults] = useState([]);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const handleChange = (idx, field, value) => {
    const newInputs = [...inputs];
    newInputs[idx][field] = value;
    setInputs(newInputs);
  };

  const addInput = () => {
    if (inputs.length < 5) setInputs([...inputs, { url: '', validity: '', shortcode: '' }]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const resArr = [];
    for (const input of inputs) {
      if (!input.url) continue;
      try {
        const res = await fetch('http://localhost:5000/shorturls', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            url: input.url,
            validity: input.validity ? Number(input.validity) : undefined,
            shortcode: input.shortcode || undefined,
          }),
        });
        const data = await res.json();
        resArr.push({ ...data });
      } catch (err) {
        resArr.push({ error: 'Network error' });
      }
    }
    setResults(resArr);
    setSnackbar({ open: true, message: 'Shortened successfully!', severity: 'success' });
  };



  return (
    <Box p={3} sx={{ background: 'linear-gradient(135deg, #232526 0%, #414345 100%)', minHeight: '100vh' }}>
      <Typography variant="h3" gutterBottom align="center" sx={{ color: '#fff', fontWeight: 700, letterSpacing: 1 }}>URL Shortener</Typography>
      <form onSubmit={handleSubmit}>
        <Grid container spacing={2} justifyContent="center">
          {inputs.map((input, idx) => (
            <Grid item xs={12} key={idx}>
              <Card sx={{ p: 2, background: '#2c2c2c', color: '#fff', borderRadius: 3, boxShadow: 3 }}>
                <CardContent>
                  <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} md={6}>
                      <TextField label="Long URL" fullWidth required value={input.url} onChange={e => handleChange(idx, 'url', e.target.value)}
                        InputLabelProps={{ style: { color: '#bbb' } }}
                        sx={{ input: { color: '#fff' }, label: { color: '#bbb' } }}
                        variant="outlined" />
                    </Grid>
                    <Grid item xs={6} md={2}>
                      <TextField label="Validity (min)" type="number" fullWidth value={input.validity} onChange={e => handleChange(idx, 'validity', e.target.value)}
                        InputLabelProps={{ style: { color: '#bbb' } }}
                        sx={{ input: { color: '#fff' }, label: { color: '#bbb' } }}
                        variant="outlined" />
                    </Grid>
                    <Grid item xs={6} md={2}>
                      <TextField label="Shortcode (optional)" fullWidth value={input.shortcode} onChange={e => handleChange(idx, 'shortcode', e.target.value)}
                        InputLabelProps={{ style: { color: '#bbb' } }}
                        sx={{ input: { color: '#fff' }, label: { color: '#bbb' } }}
                        variant="outlined" />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
        <Box mt={3} display="flex" justifyContent="center">
          <Button variant="contained" color="secondary" onClick={addInput} disabled={inputs.length >= 5} sx={{ borderRadius: 2, fontWeight: 600 }}>Add URL</Button>
          <Button type="submit" variant="contained" color="primary" sx={{ ml: 2, borderRadius: 2, fontWeight: 600 }}>Shorten</Button>
        </Box>
      </form>
      <Box mt={6}>
        <Typography variant="h5" sx={{ color: '#fff', fontWeight: 600 }}>Shortened Links</Typography>
        <Grid container spacing={2} mt={1} justifyContent="center">
          {results.map((res, idx) => (
            <Grid item xs={12} md={8} key={idx}>
              <Card sx={{ background: '#232526', color: '#fff', borderRadius: 3, boxShadow: 4 }}>
                <CardContent>
                  {res.shortLink ? (
                    <Box>
                      <Typography variant="subtitle1" sx={{ color: '#90caf9', fontWeight: 600 }}>Short Link:</Typography>
                      <Typography variant="h6" sx={{ wordBreak: 'break-all', color: '#fff' }}>
                        <a href={res.shortLink} target="_blank" rel="noopener noreferrer" style={{ color: '#90caf9', textDecoration: 'none', fontWeight: 700 }}>{res.shortLink}</a>
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#bbb' }}>Expiry: {res.expiry ? new Date(res.expiry).toLocaleString() : '-'}</Typography>
                    </Box>
                  ) : (
                    <Typography color="error" variant="body1">{res.error || 'Error'}</Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>
      <Snackbar open={snackbar.open} autoHideDuration={2000} onClose={() => setSnackbar({ ...snackbar, open: false })} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
