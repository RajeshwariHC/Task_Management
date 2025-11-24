const app = require('./app');
const db = require('./models');
require('dotenv').config();

const PORT = process.env.PORT || 4000;

(async () => {
  try {
    await db.sequelize.sync({ alter: true }); 
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  } catch (err) {
    console.error('Failed to start server', err);
    process.exit(1);
  }
})();
