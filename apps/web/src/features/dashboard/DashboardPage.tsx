import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Grid,
  Typography,
} from '@mui/material';

import {
  Add,
  FlightTakeoff,
  MapOutlined,
  DescriptionOutlined,
  RouteOutlined,
  AutoAwesome,
} from '@mui/icons-material';

const stats = [
  {
    title: 'Total Trips',
    value: '24',
    subtitle: 'All created trips',
    icon: <FlightTakeoff />,
    color: '#174A7E',
  },
  {
    title: 'Itineraries',
    value: '18',
    subtitle: 'Generated itineraries',
    icon: <MapOutlined />,
    color: '#16866A',
  },
  {
    title: 'Quotations',
    value: '12',
    subtitle: 'Prepared quotations',
    icon: <DescriptionOutlined />,
    color: '#B7791F',
  },
  {
    title: 'Proposals',
    value: '08',
    subtitle: 'Ready for customers',
    icon: <RouteOutlined />,
    color: '#8055A5',
  },
];

function DashboardPage() {
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', p: 4 }}>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 4,
          flexWrap: 'wrap',
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700 }}>
            Dashboard
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            Welcome to TripCraft AI. Manage your travel proposals in one place.
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<Add />}
          size="large"
        >
          Create New Trip
        </Button>
      </Box>

      <Grid container spacing={3}>
        {stats.map((stat) => (
          <Grid key={stat.title} size={{ xs: 12, sm: 6, lg: 3 }}>
            <Card>
              <CardContent sx={{ p: 3 }}>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    mb: 3,
                  }}
                >
                  <Typography color="text.secondary" sx={{ fontWeight: 600 }}>
                    {stat.title}
                  </Typography>

                  <Box
                    sx={{
                      bgcolor: `${stat.color}15`,
                      color: stat.color,
                      p: 1.2,
                      borderRadius: 2,
                      display: 'flex',
                    }}
                  >
                    {stat.icon}
                  </Box>
                </Box>

                <Typography variant="h3" sx={{ fontWeight: 700 }}>
                  {stat.value}
                </Typography>

                <Typography
                  color="text.secondary"
                  variant="body2"
                  sx={{ mt: 1 }}
                >
                  {stat.subtitle}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3} sx={{ mt: 1 }}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700 }} gutterBottom>
                Quick Actions
              </Typography>

              <Typography color="text.secondary" sx={{ mb: 3 }}>
                Start preparing your next travel proposal.
              </Typography>

              <Grid container spacing={2}>
                {[
                  {
                    title: 'Create a Trip',
                    description: 'Enter customer travel requirements.',
                    icon: <FlightTakeoff />,
                  },
                  {
                    title: 'AI Itinerary',
                    description: 'Generate a day-by-day travel plan.',
                    icon: <AutoAwesome />,
                  },
                  {
                    title: 'Plan a Route',
                    description: 'Organise destinations and travel routes.',
                    icon: <RouteOutlined />,
                  },
                  {
                    title: 'Create Quotation',
                    description: 'Prepare a customised trip quotation.',
                    icon: <DescriptionOutlined />,
                  },
                ].map((action) => (
                  <Grid key={action.title} size={{ xs: 12, sm: 6 }}>
                    <Box
                      sx={{
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: 2,
                        p: 2.5,
                        height: '100%',
                      }}
                    >
                      <Box sx={{ color: 'primary.main', mb: 1 }}>
                        {action.icon}
                      </Box>
                      <Typography sx={{ fontWeight: 600 }}>
                        {action.title}
                      </Typography>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mt: 0.5 }}
                      >
                        {action.description}
                      </Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700 }} gutterBottom>
                Recent Activity
              </Typography>

              <Box sx={{ py: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
                <Typography sx={{ fontWeight: 600 }}>Ooty Holiday Package</Typography>
                <Typography variant="body2" color="text.secondary">
                  2-day itinerary
                </Typography>
                <Chip label="Draft" size="small" sx={{ mt: 1 }} />
              </Box>

              <Box sx={{ py: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
                <Typography sx={{ fontWeight: 600 }}>Kerala Family Tour</Typography>
                <Typography variant="body2" color="text.secondary">
                  5-day itinerary
                </Typography>
                <Chip label="In Progress" color="warning" size="small" sx={{ mt: 1 }} />
              </Box>

              <Box sx={{ py: 2 }}>
                <Typography sx={{ fontWeight: 600 }}>Dubai Holiday Package</Typography>
                <Typography variant="body2" color="text.secondary">
                  4-day itinerary
                </Typography>
                <Chip label="Completed" color="success" size="small" sx={{ mt: 1 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

export default DashboardPage;

