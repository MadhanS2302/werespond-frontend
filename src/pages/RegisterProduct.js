import React, { useState } from 'react';
import {
  TextField,
  Button,
  MenuItem,
  Checkbox,
  FormControlLabel,
  Typography
} from '@mui/material';
import { supabase } from '../supabaseClient';

export default function RegisterProduct() {
  const [form, setForm] = useState({
    name: '',
    company: '',
    emergency_type: '',
    description: '',
    available: true,
    address: '',
    mobile: '',
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({
      ...form,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { data, error } = await supabase.from('products').insert([form]);

    if (error) {
      alert("❌ Failed to register product: " + error.message);
    } else {
      alert("✅ Product registered successfully!");
      setForm({
        name: '',
        company: '',
        emergency_type: '',
        description: '',
        available: true,
        address: '',
        mobile: '',
      });
    }
  };

  return (
    <div style={{ maxWidth: 600, margin: 'auto', padding: 20 }}>
      <Typography variant="h5" gutterBottom>
        🏥 Register Emergency Product
      </Typography>
      <form onSubmit={handleSubmit}>
        <TextField
          label="Product Name"
          name="name"
          value={form.name}
          onChange={handleChange}
          fullWidth
          margin="normal"
          required
        />

        <TextField
          label="Company"
          name="company"
          value={form.company}
          onChange={handleChange}
          fullWidth
          margin="normal"
          required
        />

        <TextField
          label="Emergency Type"
          name="emergency_type"
          select
          value={form.emergency_type}
          onChange={handleChange}
          fullWidth
          margin="normal"
          required
        >
          {['Accident', 'Fire', 'Medical', 'Pregnancy', 'Abuse', 'Other'].map((type) => (
            <MenuItem key={type} value={type}>{type}</MenuItem>
          ))}
        </TextField>

        <TextField
          label="Description"
          name="description"
          value={form.description}
          onChange={handleChange}
          fullWidth
          margin="normal"
          multiline
          rows={3}
        />

        <TextField
          label="Address"
          name="address"
          value={form.address}
          onChange={handleChange}
          fullWidth
          margin="normal"
          required
        />

        <TextField
          label="Mobile Number"
          name="mobile"
          value={form.mobile}
          onChange={handleChange}
          fullWidth
          margin="normal"
          required
          type="tel"
          inputProps={{ pattern: "[0-9]{10}" }}
        />

        <FormControlLabel
          control={
            <Checkbox
              name="available"
              checked={form.available}
              onChange={handleChange}
            />
          }
          label="Available Now"
        />

        <Button type="submit" variant="contained" color="primary" fullWidth>
          Register Product
        </Button>
      </form>
    </div>
  );
}
