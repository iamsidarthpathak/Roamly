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

// validation middleware
const validateListing =(req,res,next)=>{
    let{error}=listingSchema.validate(req.body);
    if(error){
        throw new expressError(400,error);
    }
    next()
}
//review validator
const validateReview =(req,res,next)=>{
    let{error}=reviewSchema.validate(req.body);
    if(error){
        throw new expressError(400,error);
    }
    next()
}

//request to see all the listing
app.get("/listings",wrapAsync(async(req,res)=>{
    const allListing = await listing.find({});
     res.render("listing/index.ejs",{allListing});
}))

// new route 
app.get("/listings/new",(req,res)=>{
    res.render("listing/new.ejs");
})

//show route means containg details about individual list
app.get("/listings/:id",wrapAsync(async(req,res)=>{
    let {id}= req.params;
    const list =await listing.findById(id).populate("reviews");
    res.render("listing/show.ejs",{list});


}))

//create route 
app.post("/listings",validateListing, wrapAsync(async (req, res, next) => {
    if (!req.body || !req.body.listing) {
        return next(new expressError(400, "send valid listing with request"));
    }
    const newListing = new listing(req.body.listing);
    await newListing.save();
    res.redirect("/listings");
}));

//edit route 
app.get("/listings/:id/edit",wrapAsync(async(req,res)=>{
    let {id}=req.params;
    const list = await listing.findById(id)
    res.render("listing/edit.ejs",{list});
}))
//update route
app.put("/listings/:id/",validateListing,wrapAsync(async(req,res)=>{
     if (!req.body || !req.body.listing) {
        return next(new expressError(400, "send valid listing with request"));
    }
    let {id}= req.params;
    await listing.findByIdAndUpdate(id, { ...req.body.listing });
    res.redirect(`/listings/${id}`)
}))

//delete route
app.delete("/listings/:id",wrapAsync(async(req,res)=>{
    let{id} = req.params;
    const deltedListing =await listing.findByIdAndDelete(id);
    res.redirect("/listings")

}))


//Review route
//post route
app.post("/listings/:id/reviews",validateReview,wrapAsync(async(req,res)=>{
    let {id} = req.params
    let Listing =await listing.findById(id)
    let newReview = new review(req.body.review);
    Listing.reviews.push(newReview);
   await newReview.save()
   await Listing.save()
    res.redirect(`/listings/${Listing._id}`);

}));
//delete Review route

app.delete("/listings/:id/reviews/:reviewId",wrapAsync(async (req,res)=>{
    let {id,reviewId}= req.params;
    await listing.findByIdAndUpdate(id,{$pull :{reviews:reviewId}});
    await review.findByIdAndDelete(reviewId);
    res.redirect(`/listings/${id}`);

}))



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