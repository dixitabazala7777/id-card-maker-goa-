import app from './app.js';
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🌴 Frame in Goa API Server running on port ${PORT}`);
  console.log(`📡 Healthcheck: http://localhost:${PORT}/api/health`);
});

export default app;
