const mongoose = require("mongoose");

/* mongo configuration */
const mongoHost = `${process.env.DB_HOST}/${process.env.DB_NAME}`;
const mongoUserPassword = process.env.DB_USERNAME ?
    `${process.env.DB_USERNAME}:${encodeURIComponent(process.env.DB_PASSWORD)}@`
    : '';

const dbUrl = `mongodb://${mongoUserPassword}${mongoHost}`;

const options = {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000
};
/* mongo configuration */
console.log("dbUrl ",dbUrl);
(() => {
    mongoose.connect(dbUrl, options).then(() => {
        console.log('MongoDB is connected');
    }).catch((err) => {
        console.log( "err ",err );
        console.log('MongoDB connection unsuccessful, retry after 5 seconds.');
    });
})();

