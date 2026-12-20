const express = require("express");
const router = express.Router({mergeParams: true});
const wrapAsync = require("../utils/wrapAsync.js");
const { listingSchema,reviewSchema } = require("../schema.js");
const expressError= require("../utils/expressError.js");



const review= require("../models/review.js");
const listing= require("../models/listing.js");

//review validator
const validateReview =(req,res,next)=>{
    let{error}=reviewSchema.validate(req.body);
    if(error){
        throw new expressError(400,error);
    }
    next()
}


//post route
router.post("/",validateReview,wrapAsync(async(req,res)=>{
    let {id} = req.params
    let Listing =await listing.findById(id)
    let newReview = new review(req.body.review);
    Listing.reviews.push(newReview);
   await newReview.save()
   await Listing.save()
   req.flash("success","new review Added");
    res.redirect(`/listings/${Listing._id}`);

}));
//delete Review route

router.delete("/:reviewId",wrapAsync(async (req,res)=>{
    let {id,reviewId}= req.params;
    await listing.findByIdAndUpdate(id,{$pull :{reviews:reviewId}});
    await review.findByIdAndDelete(reviewId);
    req.flash("success","review deleted");
    res.redirect(`/listings/${id}`);

}))
module.exports = router;
