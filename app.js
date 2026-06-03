require("dotenv").config();
const express = require("express");
const path = require("path");
const app = express();
const PORT = process.env.PORT || 8000; // USED WHEN WE ARE DEPLOYING THIS PROJECT, PORT - IS THE VARIABLE
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");
const blog = require("./models/blogs");

mongoose.connect(process.env.MONGO_URL)
    .then(() => console.log("Mongodb connected"))
    .catch((err) => console.error("Mongo Error", err));

app.use(express.urlencoded({ extended: false }));

const userRoute = require("./routes/user");
const blogRoute = require("./routes/blogs")

const checkForAuthenticationCookie = require("./middlewares/authentication");
app.set("view engine", "ejs");
app.set("views", path.resolve("./views"));
app.use(cookieParser());
app.use(checkForAuthenticationCookie("token"));
app.use(express.static(path.resolve('./public'))); // middleware used to consider the public folder as static not as a route - this will help in rendering the cover image

app.get("/", async (req,res) => {  //basically giving your HTML file a variable called user that it can use to change how the page looks!
    const allBlogs = await blog.find({}).sort("createdAt");
    res.render("home",{
        user: req.user,
        blogs: allBlogs,
    });
});

app.use("/user", userRoute);
app.use("/blog", blogRoute);

app.listen(PORT , ()=> {console.log("Server started at 8000")});
