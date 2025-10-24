// src/pages/AdminDashboard.js
import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  Typography,
  Chip,
  Grid,
  Button,
  ButtonGroup,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Box,
  CircularProgress,
} from "@mui/material";
import TextField from "@mui/material/TextField";
import Switch from "@mui/material/Switch";
import FormControlLabel from "@mui/material/FormControlLabel";
import CloseIcon from "@mui/icons-material/Close";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import { Link } from "react-router-dom";
import { supabase } from "../supabaseClient";

const severityColor = {
  High: "error",
  Medium: "warning",
  Low: "success",
};

export default function AdminDashboard() {
  const [filter, setFilter] = useState("All");
  const [emergencies, setEmergencies] = useState([]);
  const [loading, setLoading] = useState(true);

  // volunteers (unchanged)
  const [volunteers, setVolunteers] = useState([]);
  const [loadingVolunteers, setLoadingVolunteers] = useState(true);

  // tabs: emergencies | volunteers | projects
  const [tab, setTab] = useState("emergencies");

  // emergency dialog (unchanged)
  const [selected, setSelected] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // NEW: products (projects tab)
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  // NEW: edit dialog state for products
  const [prodEditOpen, setProdEditOpen] = useState(false);
  const [prodSaveLoading, setProdSaveLoading] = useState(false);
  const [prodForm, setProdForm] = useState({
    id: null,
    name: "",
    company: "",
    emergency_type: "",
    description: "",
    available: false,
    address: "",
    mobile: "",
  });

  // 🚨 Fetch Emergencies (unchanged)
  useEffect(() => {
    let channel;
    const fetchEmergencies = async () => {
      const { data, error } = await supabase
        .from("emergencies")
        .select("*")
        .order("created_at", { ascending: false });
      if (!error) setEmergencies(data || []);
      setLoading(false);
    };
    fetchEmergencies();

    // Realtime (unchanged)
    channel = supabase
      .channel("emergencies-changes")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "emergencies" },
        (payload) => setEmergencies((prev) => [payload.new, ...prev])
      )
      .on(
        "postgres_changes",
        { event: "DELETE", schema: "public", table: "emergencies" },
        (payload) => {
          setEmergencies((prev) => prev.filter((e) => e.id !== payload.old.id));
          if (selected && selected.id === payload.old.id) setSelected(null);
        }
      )
      .subscribe();

    return () => {
      if (channel) supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 🙋 Fetch Volunteers (unchanged)
  useEffect(() => {
    const fetchVolunteers = async () => {
      const { data, error } = await supabase
        .from("volunteers")
        .select("*")
        .order("created_at", { ascending: false });
      if (!error) setVolunteers(data || []);
      setLoadingVolunteers(false);
    };
    fetchVolunteers();
  }, []);

  // 📦 Fetch Products for Projects tab (new)
  useEffect(() => {
    const fetchProducts = async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });
      if (!error) setProducts(data || []);
      setLoadingProducts(false);
    };
    fetchProducts();
  }, []);

  // Emergency details (unchanged)
  const handleOpen = (alert) => setSelected(alert);
  const handleClose = () => setSelected(null);

  const handleDelete = async () => {
    if (!selected) return;
    const confirm = window.confirm("Are you sure you want to delete this emergency?");
    if (!confirm) return;
    setDeleteLoading(true);
    try {
      const { error } = await supabase.from("emergencies").delete().eq("id", selected.id);
      if (error) throw error;
      setEmergencies((prev) => prev.filter((e) => e.id !== selected.id));
      setSelected(null);
    } catch (err) {
      console.error("❌ Delete error:", err);
      alert("Failed to delete emergency: " + err.message);
    } finally {
      setDeleteLoading(false);
    }
  };

  // ---------- Products: edit + delete (new, isolated) ----------
  const openProdEdit = (prod) => {
    setProdForm({
      id: prod.id,
      name: prod.name || "",
      company: prod.company || "",
      emergency_type: prod.emergency_type || "",
      description: prod.description || "",
      available: !!prod.available,
      address: prod.address || "",
      mobile: prod.mobile || "",
    });
    setProdEditOpen(true);
  };

  const onProdChange = (field, value) =>
    setProdForm((prev) => ({ ...prev, [field]: value }));

  const saveProd = async () => {
  try {
    setProdSaveLoading(true);
    const { id, ...updates } = prodForm;
    const { data, error } = await supabase
      .from("products")
      .update(updates)
      .eq("id", Number(id))   // 👈 convert to number for int8
      .select()
      .single();

    if (error) throw error;
    if (!data) throw new Error("No product updated!");

    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...data } : p))
    );
    setProdEditOpen(false);
  } catch (err) {
    alert("❌ Update failed: " + err.message);
  } finally {
    setProdSaveLoading(false);
  }
};


  const deleteProd = async (id) => {
    const ok = window.confirm("Delete this product?");
    if (!ok) return;
    try {
      const { error } = await supabase.from("products").delete().eq("id", id);
      if (error) throw error;
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      alert("❌ Delete failed: " + err.message);
    }
  };
  // ------------------------------------------------------------

  const filteredEmergencies =
    filter === "All" ? emergencies : emergencies.filter((e) => e.severity === filter);

  const formatNumber = (v) => (v || v === 0 ? Number(v).toFixed(4) : "N/A");
  const formatTime = (ts) => (ts ? new Date(ts).toLocaleString() : "N/A");

  return (
    <div style={{ padding: 20 }}>
      <Typography variant="h4" gutterBottom>
        Admin Dashboard
      </Typography>

      {/* Top Navigation (label changed to 'Products' only) */}
      <Box display="flex" gap={2} mb={2}>
        <Link to="/register-product">
          <Button variant="contained" color="primary">➕ Register Product</Button>
        </Link>
        <Button
          variant={tab === "emergencies" ? "contained" : "outlined"}
          onClick={() => setTab("emergencies")}
        >
          🚨 Emergencies
        </Button>
        <Button
          variant={tab === "volunteers" ? "contained" : "outlined"}
          onClick={() => setTab("volunteers")}
        >
          🙋 Volunteers
        </Button>
        <Button
          variant={tab === "projects" ? "contained" : "outlined"}
          onClick={() => setTab("projects")}
        >
          🧰 Products
        </Button>
      </Box>

      {/* 🚨 Emergency Section (unchanged) */}
      {tab === "emergencies" && (
        <>
          <ButtonGroup variant="outlined" color="primary" style={{ marginBottom: 20 }}>
            <Button onClick={() => setFilter("All")}>All</Button>
            <Button onClick={() => setFilter("High")}>High 🔴</Button>
            <Button onClick={() => setFilter("Medium")}>Medium 🟠</Button>
            <Button onClick={() => setFilter("Low")}>Low 🟢</Button>
          </ButtonGroup>

          {loading ? (
            <Box display="flex" justifyContent="center" alignItems="center" mt={4}>
              <CircularProgress />
            </Box>
          ) : (
            <Grid container spacing={2}>
              {filteredEmergencies.length === 0 ? (
                <Typography variant="body1" style={{ padding: 10 }}>
                  No emergencies found for "{filter}" severity.
                </Typography>
              ) : (
                filteredEmergencies.map((alert) => (
                  <Grid item xs={12} sm={6} md={4} key={alert.id}>
                    <Card variant="outlined">
                      <CardContent>
                        <Typography variant="h6" gutterBottom style={{ cursor: "pointer" }}>
                          🚨 {alert.category}
                        </Typography>
                        <Typography variant="body2" gutterBottom noWrap>
                          {alert.description}
                        </Typography>
                        <Chip
                          label={`Severity: ${alert.severity}`}
                          color={severityColor[alert.severity]}
                          size="small"
                          style={{ marginBottom: 8 }}
                        />
                        <Typography variant="caption" display="block" color="text.secondary">
                          📍 Lat: {formatNumber(alert.latitude)}, Lng: {formatNumber(alert.longitude)}
                        </Typography>
                        <Box mt={1} display="flex" gap={1}>
                          <Button size="small" variant="contained" onClick={() => handleOpen(alert)}>
                            View Details
                          </Button>
                          <Button
                            size="small"
                            color="error"
                            variant="outlined"
                            startIcon={<DeleteIcon />}
                            onClick={async () => {
                              const ok = window.confirm("Delete this emergency?");
                              if (!ok) return;
                              try {
                                const { error } = await supabase
                                  .from("emergencies")
                                  .delete()
                                  .eq("id", alert.id);
                                if (error) throw error;
                                setEmergencies((prev) => prev.filter((e) => e.id !== alert.id));
                              } catch (err) {
                                console.error("Delete error:", err);
                                alert("Failed to delete: " + err.message);
                              }
                            }}
                          >
                            Delete
                          </Button>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                ))
              )}
            </Grid>
          )}
        </>
      )}

      {/* 🙋 Volunteers Section (unchanged) */}
      {tab === "volunteers" && (
        <Box mt={3}>
          {loadingVolunteers ? (
            <Box display="flex" justifyContent="center" mt={4}>
              <CircularProgress />
            </Box>
          ) : volunteers.length === 0 ? (
            <Typography>No volunteers registered yet.</Typography>
          ) : (
            <Grid container spacing={2}>
              {volunteers.map((vol) => (
                <Grid item xs={12} sm={6} md={4} key={vol.id}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6">🙋 {vol.name}</Typography>
                      <Typography>Email: {vol.email}</Typography>
                      <Typography>Phone: {vol.phone}</Typography>
                      <Typography>Skill: {vol.skill}</Typography>
                      <Typography>
                        Availability:{" "}
                        {vol.availability === true || vol.availability === "true"
                          ? "✅ Yes"
                          : "✅ Yes"}
                      </Typography>
                      {vol.address && <Typography>📍 Address: {vol.address}</Typography>}
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </Box>
      )}

      {/* 📦 Products Section (previously labeled Projects) */}
      {tab === "projects" && (
        <Box mt={2}>
          {loadingProducts ? (
            <Box display="flex" justifyContent="center" mt={4}>
              <CircularProgress />
            </Box>
          ) : products.length === 0 ? (
            <Typography>No products found.</Typography>
          ) : (
            <Grid container spacing={2}>
              {products.map((prod) => (
                <Grid item xs={12} sm={6} md={4} key={prod.id}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6">📦 {prod.name}</Typography>
                      <Typography>🏭 {prod.company}</Typography>
                      <Typography>🚨 {prod.emergency_type}</Typography>
                      <Typography>{prod.description}</Typography>
                      <Typography>
                        {prod.available ? "✅ Available" : "❌ Not Available"}
                      </Typography>
                      <Typography>📍 {prod.address}</Typography>
                      <Typography>📱 {prod.mobile}</Typography>
                      <Box mt={1} display="flex" gap={1}>
                        <Button
                          size="small"
                          color="primary"
                          variant="outlined"
                          startIcon={<EditIcon />}
                          onClick={() => openProdEdit(prod)}
                        >
                          Edit
                        </Button>
                        <Button
                          size="small"
                          color="error"
                          variant="outlined"
                          startIcon={<DeleteIcon />}
                          onClick={() => deleteProd(prod.id)}
                        >
                          Delete
                        </Button>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </Box>
      )}

      {/* Emergency Details Dialog (unchanged) */}
      <Dialog open={!!selected} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>
          Emergency Details
          <IconButton
            aria-label="close"
            onClick={handleClose}
            sx={{ position: "absolute", right: 8, top: 8 }}
            size="large"
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          {selected && (
            <>
              <Typography variant="h6">🚨 {selected.category}</Typography>
              <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                Severity: <strong>{selected.severity}</strong>
              </Typography>
              <Typography variant="body1" paragraph>
                {selected.description || "No description provided."}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                📍 Location: Lat {formatNumber(selected.latitude)}, Lng {formatNumber(selected.longitude)}
              </Typography>
              {selected.created_at && (
                <Typography variant="body2" color="textSecondary" mt={1}>
                  🕒 Reported at: {formatTime(selected.created_at)}
                </Typography>
              )}
              {selected.latitude && selected.longitude && (
                <Box mt={2}>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      `${selected.latitude},${selected.longitude}`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View on Google Maps
                  </a>
                </Box>
              )}
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Close</Button>
          <Button
            color="error"
            startIcon={<DeleteIcon />}
            onClick={handleDelete}
            disabled={deleteLoading}
          >
            {deleteLoading ? <CircularProgress size={20} /> : "Delete Emergency"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Product Edit Dialog (unchanged) */}
      <Dialog open={prodEditOpen} onClose={() => setProdEditOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>
          Edit product
          <IconButton
            aria-label="close"
            onClick={() => setProdEditOpen(false)}
            sx={{ position: "absolute", right: 8, top: 8 }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <TextField
            label="Name"
            value={prodForm.name}
            onChange={(e) => onProdChange("name", e.target.value)}
            fullWidth
            margin="dense"
          />
          <TextField
            label="Company"
            value={prodForm.company}
            onChange={(e) => onProdChange("company", e.target.value)}
            fullWidth
            margin="dense"
          />
          <TextField
            label="Emergency Type"
            value={prodForm.emergency_type}
            onChange={(e) => onProdChange("emergency_type", e.target.value)}
            fullWidth
            margin="dense"
          />
          <TextField
            label="Description"
            value={prodForm.description}
            onChange={(e) => onProdChange("description", e.target.value)}
            fullWidth
            margin="dense"
            multiline
            minRows={2}
          />
          <FormControlLabel
            control={
              <Switch
                checked={prodForm.available}
                onChange={(e) => onProdChange("available", e.target.checked)}
              />
            }
            label="Available"
          />
          <TextField
            label="Address"
            value={prodForm.address}
            onChange={(e) => onProdChange("address", e.target.value)}
            fullWidth
            margin="dense"
          />
          <TextField
            label="Mobile"
            value={prodForm.mobile}
            onChange={(e) => onProdChange("mobile", e.target.value)}
            fullWidth
            margin="dense"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setProdEditOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={saveProd} disabled={prodSaveLoading}>
            {prodSaveLoading ? (
              <Box display="flex" alignItems="center" gap={1}>
                <CircularProgress size={18} /> Saving...
              </Box>
            ) : (
              "Save"
            )}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}



