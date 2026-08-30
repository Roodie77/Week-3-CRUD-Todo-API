
const dns =require("node:dns");
dns.setServers(["1.1.1.1", "8.8.8.8"]);
const  mongoose = require('mongoose');

 const connectDB = async () => {
   try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log ('Connected to MongoDB');
    } catch (error) {
    console.error( 'DB connection failed:', error.message);
    process.exit(1);
   }
};


module.exports = connectDB;