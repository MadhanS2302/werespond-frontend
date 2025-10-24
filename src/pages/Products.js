import React, { useEffect, useState } from 'react';
import {
  Typography,
  TextField,
  MenuItem,
  FormControlLabel,
  Checkbox,
  Grid,
  Card,
  CardContent,
  Chip
} from '@mui/material';
import { supabase } from '../supabaseClient';

const emergencyTypes = ['All', 'Accident', 'Fire', 'Medical', 'Pregnancy', 'Abuse', 'Other'];

export default function Products() {
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('All');
  const [availableOnly, setAvailableOnly] = useState(false);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    const { data, error } = await supabase.from('products').select('*');
    if (error) {
      console.error("❌ Failed to fetch products:", error.message);
    } else {
      setProducts(data);
    }
  };

  const filtered = products.filter((prod) => {
    return (
      (selectedType === 'All' || prod.emergency_type === selectedType) &&
      (!availableOnly || prod.available) &&
      prod.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  return (
    <div style={{ padding: 20 }}>
      <Typography variant="h4" gutterBottom>🔍 Search Emergency Products</Typography>

      <TextField
        label="Search by Name"
        fullWidth
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        margin="normal"
      />

      <TextField
        label="Emergency Type"
        select
        value={selectedType}
        onChange={(e) => setSelectedType(e.target.value)}
        margin="normal"
        style={{ width: 200, marginRight: 20 }}
      >
        {emergencyTypes.map(type => (
          <MenuItem key={type} value={type}>{type}</MenuItem>
        ))}
      </TextField>

      <FormControlLabel
        control={
          <Checkbox
            checked={availableOnly}
            onChange={(e) => setAvailableOnly(e.target.checked)}
          />
        }
        label="Available Only"
      />

      <Grid container spacing={2} marginTop={2}>
        {filtered.length === 0 ? (
          <Typography variant="body1">No products found.</Typography>
        ) : (
          filtered.map((prod) => (
            <Grid item xs={12} sm={6} md={4} key={prod.id}>
              <Card>
                <CardContent>
                  <Typography variant="h6">{prod.name}</Typography>
                  <Typography variant="body2" color="textSecondary">
                    🏭 {prod.company}
                  </Typography>
                  <Typography variant="body2" style={{ margin: '4px 0' }}>
                    📘 {prod.description}
                  </Typography>
                  <Typography variant="body2">
                    📍 <strong>Address:</strong> {prod.address}
                  </Typography>
                  <Typography variant="body2">
                    📞 <strong>Mobile:</strong> {prod.mobile}
                  </Typography>
                  <Chip
                    label={prod.emergency_type}
                    style={{ marginTop: 8, marginRight: 8 }}
                  />
                  <Chip
                    label={prod.available ? '✅ Available' : '❌ Not Available'}
                    color={prod.available ? 'success' : 'default'}
                    size="small"
                  />
                </CardContent>
              </Card>
            </Grid>
          ))
        )}
      </Grid>
    </div>
  );
}
