import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import { TextField, Button, MenuItem, Chip, CircularProgress, Box } from '@mui/material';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { supabase } from '../supabaseClient';
import { useNavigate } from 'react-router-dom';
import { sendEmergencyEmail } from '../utils/sendEmail';
import './Report.css';

// Leaflet Marker Fix
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});

const categories = ['Accident', 'Fire', 'Medical', 'Pregnancy', 'Abuse', 'Other'];

function LocationSelector({ position, setPosition }) {
  useMapEvents({
    click(e) {
      setPosition([e.latlng.lat, e.latlng.lng]);
    }
  });

  return (
    <Marker
      position={position}
      draggable
      eventHandlers={{
        dragend: (e) => {
          const latlng = e.target.getLatLng();
          setPosition([latlng.lat, latlng.lng]);
        }
      }}
    />
  );
}

export default function Report() {
  const [category, setCategory] = useState('');
  const [desc, setDesc] = useState('');
  const [severity, setSeverity] = useState(null);
  const [position, setPosition] = useState(null);
  const [locationStatus, setLocationStatus] = useState('Getting location...');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setPosition([pos.coords.latitude, pos.coords.longitude]);
          setLocationStatus('✅ Location acquired');
          setLoading(false);
        },
        (err) => {
          console.error('Location error:', err);
          setLocationStatus('❌ Unable to fetch location');
          setPosition([11.0168, 76.9558]); // Default to Coimbatore
          setLoading(false);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    }
  }, []);

  const determineSeverity = (cat, desc) => {
    const text = (cat + ' ' + desc).toLowerCase();
    if (
      text.includes('fire') || text.includes('burn') || text.includes('explosion') ||
      text.includes('unconscious') || text.includes('pregnant') || text.includes('pregnancy') ||
      text.includes('blood') || text.includes('abuse')
    ) return 'High';

    if (
      text.includes('pain') || text.includes('hurt') ||
      text.includes('accident') || text.includes('bleeding') || text.includes('fainted')
    ) return 'Medium';

    return 'Low';
  };

  useEffect(() => {
    if (category || desc) {
      setSeverity(determineSeverity(category, desc));
    }
  }, [category, desc]);

  const handleSubmit = async () => {
    if (!position) {
      alert('📍 Location not available');
      return;
    }

    const payload = {
      category,
      description: desc,
      severity,
      latitude: position[0],
      longitude: position[1],
    };

    try {
      const { data, error } = await supabase.from('emergencies').insert([payload]);
      if (error) throw error;

      const { data: volunteers, error: volError } = await supabase.from('volunteers').select('name, email');
      if (volError) throw volError;

      for (const vol of volunteers) {
        await sendEmergencyEmail(
          vol.email,
          vol.name,
          category,
          desc,
          severity,
          position
        );
      }

      alert(`✅ Emergency submitted and ${volunteers.length} volunteers notified.`);
      setCategory('');
      setDesc('');
      navigate('/success');
    } catch (err) {
      console.error('❌ Error:', err.message);
      alert('❌ Failed to submit emergency: ' + err.message);
    }
  };

  const severityColor = {
    High: 'error',
    Medium: 'warning',
    Low: 'success',
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Report Emergency</h2>
      <p><strong>Status:</strong> {locationStatus}</p>

      {loading ? (
        <Box display="flex" justifyContent="center" my={4}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          <TextField
            label="Emergency Type"
            select
            fullWidth
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            margin="normal"
            required
          >
            {categories.map((cat) => (
              <MenuItem key={cat} value={cat}>{cat}</MenuItem>
            ))}
          </TextField>

          <TextField
            label="Description"
            multiline
            rows={3}
            fullWidth
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            margin="normal"
            required
          />

          {severity && (
            <Chip
              label={`Severity: ${severity}`}
              color={severityColor[severity]}
              style={{ marginTop: 10 }}
            />
          )}

          {position && (
            <div style={{ margin: '20px 0' }}>
              <MapContainer
                center={position}
                zoom={16}
                style={{ height: '300px', width: '100%' }}
              >
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <LocationSelector position={position} setPosition={setPosition} />
              </MapContainer>
            </div>
          )}

          <Button
            variant="contained"
            color="error"
            fullWidth
            onClick={handleSubmit}
            disabled={!position}
          >
            SEND SOS
          </Button>
        </>
      )}
    </div>
  );
}
