const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const { listingSchema,reviewSchema } = require("../schema.js");
const expressError= require("../utils/expressError.js");
const listing= require("../models/listing.js");
const {isLoggedIn} = require("../middleware.js")

// validation middleware
const validateListing =(req,res,next)=>{
    let{error}=listingSchema.validate(req.body);
    if(error){
        throw new expressError(400,error);
    }
    next()
}
//request to see all the listing
router.get("/",wrapAsync(async(req,res)=>{
    const allListing = await listing.find({});
     res.render("listing/index.ejs",{allListing});
}))

// new route 
router.get("/new",isLoggedIn,(req,res)=>{
    res.render("listing/new.ejs");
})

//show route means containg details about individual list
router.get("/:id",wrapAsync(async(req,res)=>{
    let {id}= req.params;
    const list =await listing.findById(id).populate("reviews").populate("owner")
    console.log(list.owner)
    if(!list){
        req.flash("error","Listing you requested for does'nt exist");
        return res.redirect("/listings")
    }
    res.render("listing/show.ejs",{list});


}))

//create route 
router.post("/",validateListing,isLoggedIn, wrapAsync(async (req, res, next) => {
    if (!req.body || !req.body.listing) {
        return next(new expressError(400, "send valid listing with request"));
    }
    const newListing = new listing(req.body.listing);
    newListing.owner = req.user._id;
    await newListing.save();
    req.flash("success","new listing created");
    res.redirect("/listings");
}));

//edit route 
router.get("/:id/edit",isLoggedIn,wrapAsync(async(req,res)=>{
    let {id}=req.params;
    const list = await listing.findById(id)
    if(!list){
        req.flash("error","Listing you requested for does'nt exist");
        return res.redirect("/listings")
    }
    res.render("listing/edit.ejs",{list});
}))
//update route
router.put("/:id/",validateListing,isLoggedIn,wrapAsync(async(req,res)=>{
     if (!req.body || !req.body.listing) {
        return next(new expressError(400, "send valid listing with request"));
    }
    let {id}= req.params;
    await listing.findByIdAndUpdate(id, { ...req.body.listing });
    req.flash("success","listing updated");
    res.redirect(`/listings/${id}`)
}))

//delete route
router.delete("/:id",isLoggedIn,wrapAsync(async(req,res)=>{
    let{id} = req.params;
    const deltedListing =await listing.findByIdAndDelete(id);
    req.flash("success","listing deleted");
    res.redirect("/listings")

}))
module.exports = router;