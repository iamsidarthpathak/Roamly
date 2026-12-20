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

// listing testing route

// app.get("/testlisting",(req,res)=>{
//     let listing1 = new listing({
//         title : "my new willa",
//         description : "wonderful vila near mountains",
//         price : 1500,
//         location : "rishikesh,uttarakhand",
//         country : "india"
//     });
//     listing1.save().then(()=>{
//         console.log("data get saved");
//         res.send("data feeding work smoothly");
//     })
// })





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