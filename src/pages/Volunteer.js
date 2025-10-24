import React, { useState } from 'react';
import {
  TextField,
  Button,
  Checkbox,
  FormControlLabel,
  Typography,
  MenuItem
} from '@mui/material';
import { supabase } from '../supabaseClient';

export default function Volunteer() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    skill: '',
    available: false,
    idProof: null
  });

  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    setForm({
      ...form,
      [name]: type === 'checkbox' ? checked : type === 'file' ? files[0] : value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    let idProofURL = null;

    // ✅ Upload ID proof to Supabase Storage
    if (form.idProof) {
      const fileExt = form.idProof.name.split('.').pop();
      const filePath = `${Date.now()}_${form.idProof.name}`;

      const { data: storageData, error: uploadError } = await supabase.storage
        .from('idproofs')
        .upload(filePath, form.idProof);

      if (uploadError) {
        alert("❌ Failed to upload ID proof: " + uploadError.message);
        return;
      }

      // ✅ Get public URL
      const { data: publicURL } = supabase
        .storage
        .from('idproofs')
        .getPublicUrl(filePath);

      idProofURL = publicURL.publicUrl;
    }

    // ✅ Save volunteer data to DB
    const { error } = await supabase.from('volunteers').insert([{
      name: form.name,
      email: form.email,
      phone: form.phone,
      skill: form.skill,
      available: form.available,
      id_proof_url: idProofURL
    }]);

    if (error) {
      alert("❌ Failed to register volunteer: " + error.message);
    } else {
      alert("✅ Volunteer registered successfully!");
      setForm({
        name: '',
        email: '',
        phone: '',
        skill: '',
        available: false,
        idProof: null
      });
    }
  };

  return (
    <div style={{ maxWidth: 500, margin: 'auto', padding: 20 }}>
      <Typography variant="h4" gutterBottom>
        Volunteer Registration
      </Typography>

      <form onSubmit={handleSubmit}>
        <TextField
          label="Full Name"
          name="name"
          value={form.name}
          onChange={handleChange}
          fullWidth
          margin="normal"
          required
        />

        <TextField
          label="Email"
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          fullWidth
          margin="normal"
          required
        />

        <TextField
          label="Phone"
          name="phone"
          type="tel"
          value={form.phone}
          onChange={handleChange}
          fullWidth
          margin="normal"
          required
        />

        <TextField
          label="Skill"
          name="skill"
          select
          value={form.skill}
          onChange={handleChange}
          fullWidth
          margin="normal"
          required
        >
          {['Basic First Aid', 'CPR Certified', 'Medical Staff', 'Fire Safety', 'Disaster Relief', 'Other'].map((option) => (
            <MenuItem key={option} value={option}>{option}</MenuItem>
          ))}
        </TextField>

        <FormControlLabel
          control={
            <Checkbox
              name="available"
              checked={form.available}
              onChange={handleChange}
            />
          }
          label="I’m available for emergency help"
        />

        <div style={{ margin: '1rem 0' }}>
          <label>
            Upload ID Proof (PDF/Image): <br />
            <input
              type="file"
              name="idProof"
              accept=".png,.jpg,.jpeg,.pdf"
              onChange={handleChange}
              required
            />
          </label>
        </div>

        <Button type="submit" variant="contained" color="primary" fullWidth>
          Submit Registration
        </Button>
      </form>
    </div>
  );
}
