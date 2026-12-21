const express = require("express");
const app = express();
const mongoose = require("mongoose");
const listing= require("./models/listing.js");
const methosOverride = require("method-override");
const ejsMate = require("ejs-mate");
const wrapAsync = require("./utils/wrapAsync.js");
const expressError= require("./utils/expressError.js");
const { listingSchema,reviewSchema } = require("./schema.js");
const review= require("./models/review.js");
const session = require("express-session");
const flash = require("connect-flash")


const sessionOption = {
    secret :"mysupersecretcode",
    resave : false,
    saveUninitialized: true,
    cookie:{
        expires :Date.now() +7*24*60*60*1000,
        maxAge :7*24*60*60*1000,
        httpOnly:true,
    }

};
app.use(session(sessionOption));
app.use(flash());
app.use((req,res,next)=>{
    res.locals.success=req.flash("success");
     res.locals.error=req.flash("error");
    next();
})

const listings = require("./routes/listing.js");
const reviews = require("./routes/review.js");

//ejs setup
const path = require("path");
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
//parsing
app.use(express.urlencoded({extended:true}));
app.use(express.json());
app.use(methosOverride("_method"));
app.engine("ejs",ejsMate);
app.use(express.static(path.join(__dirname,"/public")));


main().then(()=>{
    console.log("connected to DB");
})
.catch((err)=>{
    console.log(err);
});
async function main(){
    await mongoose.connect('mongodb://127.0.0.1:27017/roamly');
}


app.get("/",(req,res)=>{
    res.send("root is working");
})

app.use("/listings",listings);
app.use("/listings/:id/reviews",reviews);








//middleware to handle err
app.use((req, res, next) => {
  next(new expressError(404, "Page Not Found!"));
});

app.use((err, req, res, next) => {
  let { statusCode =500, message="something went wrong" } = err;
  res.status(statusCode).render("error.ejs",{statusCode,message});
});


const port = 8080;
app.listen(port,()=>{
    console.log(`server is listening at port ${port}`);
})