import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Box,
  Paper,
  CircularProgress,
} from '@mui/material';
import { propertiesAPI, clientsAPI, tasksAPI, invoicesAPI } from '../services/api';

const Dashboard = () => {
  const [stats, setStats] = useState({
    properties: 0,
    clients: 0,
    tasks: 0,
    revenue: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [propertiesRes, clientsRes, tasksRes, invoicesRes] = await Promise.all([
        propertiesAPI.getAll(),
        clientsAPI.getAll(),
        tasksAPI.getAll(),
        invoicesAPI.getAll(),
      ]);

      const properties = propertiesRes.data.data || [];
      const clients = clientsRes.data.data || [];
      const tasks = tasksRes.data.data || [];
      const invoices = invoicesRes.data.data || [];

      const pendingTasks = tasks.filter((t) => t.status === 'pending').length;
      const totalRevenue = invoices
        .filter((i) => i.status === 'paid')
        .reduce((sum, i) => sum + i.totalAmount, 0);

      setStats({
        properties: properties.length,
        clients: clients.length,
        tasks: pendingTasks,
        revenue: totalRevenue,
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const DashboardCard = ({ title, value, subtitle, color = '#1976d2' }) => (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box>
            <Typography variant="h4" component="div" gutterBottom>
              {value}
            </Typography>
            <Typography variant="h6" color="text.secondary">
              {title}
            </Typography>
            {subtitle && (
              <Typography variant="body2" color="text.secondary">
                {subtitle}
              </Typography>
            )}
          </Box>
        </Box>
      </CardContent>
      <CardActions>
        <Button size="small" sx={{ color }}>
          View Details
        </Button>
      </CardActions>
    </Card>
  );

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom component="div">
        Property Management Dashboard
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={3}>
          <DashboardCard
            title="Total Properties"
            value={stats.properties}
            subtitle="Active listings"
            color="#1976d2"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <DashboardCard
            title="Active Clients"
            value={stats.clients}
            subtitle="Registered clients"
            color="#388e3c"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <DashboardCard
            title="Pending Tasks"
            value={stats.tasks}
            subtitle="Needs attention"
            color="#f57c00"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <DashboardCard
            title="Total Revenue"
            value={`$${stats.revenue.toLocaleString()}`}
            subtitle="From paid invoices"
            color="#7b1fa2"
          />
        </Grid>

        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column', height: 240 }}>
            <Typography variant="h6" gutterBottom>
              Recent Activity
            </Typography>
            <Box sx={{ flex: 1, overflow: 'auto' }}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                • System is ready for property management
              </Typography>
              <Typography variant="body2" sx={{ mb: 1 }}>
                • Add clients to get started
              </Typography>
              <Typography variant="body2" sx={{ mb: 1 }}>
                • Create properties and assign them to clients
              </Typography>
              <Typography variant="body2" sx={{ mb: 1 }}>
                • Track tasks and generate invoices
              </Typography>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column', height: 240 }}>
            <Typography variant="h6" gutterBottom>
              Quick Actions
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Button variant="outlined" fullWidth>
                Add New Property
              </Button>
              <Button variant="outlined" fullWidth>
                Create Invoice
              </Button>
              <Button variant="outlined" fullWidth>
                Schedule Maintenance
              </Button>
              <Button variant="outlined" fullWidth>
                Generate Report
              </Button>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Dashboard;
