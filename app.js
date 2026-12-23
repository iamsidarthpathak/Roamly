require('dotenv').config()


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
const MongoStore = require("connect-mongo").default;

const flash = require("connect-flash")

const passport =require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");


const dbUrl = process.env.ATLAS_URL;
const store = MongoStore.create({
    mongoUrl : dbUrl,
   crypto:{
    secret:"mysupersecretcode",
   },
   touchAfter :24*60*60,
});
store.on("error",(err)=>{
    console.log("ERROR in MONGO Session Store",err)
})
const sessionOption = {
    store,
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

//passport implementation
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()))

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req,res,next)=>{
    res.locals.success=req.flash("success");
     res.locals.error=req.flash("error");
      res.locals.currUser=req.user;
    next();
})

const listingsRouter = require("./routes/listing.js");
const reviewsRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");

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
    await mongoose.connect(dbUrl);
}


app.get("/",(req,res)=>{
    res.send("root is working");
})

app.use("/listings",listingsRouter);
app.use("/listings/:id/reviews",reviewsRouter);
app.use("/",userRouter);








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