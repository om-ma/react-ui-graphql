import { Typography, Paper, Box } from "@mui/material";

const Dashboard = () => (
  <Box>
    <Typography variant="h4" gutterBottom>
      Dashboard
    </Typography>
    <Box sx={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
      {[1, 2, 3, 4].map((item) => (
        <Paper
          key={item}
          sx={{
            p: 3,
            minWidth: 200,
            textAlign: "center",
            boxShadow: 2,
          }}
        >
          <Typography variant="h6">Card {item}</Typography>
          <Typography variant="body2" color="text.secondary">
            This is a sample card
          </Typography>
        </Paper>
      ))}
    </Box>
  </Box>
);

export default Dashboard;
