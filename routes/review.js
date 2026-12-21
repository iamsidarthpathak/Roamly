const express = require("express");
const router = express.Router({mergeParams: true});
const wrapAsync = require("../utils/wrapAsync.js");

const{validateReview,isLoggedIn,isReviewAuthor}=require("../middleware.js")



const review= require("../models/review.js");
const listing= require("../models/listing.js");




//post route
router.post("/",isLoggedIn,validateReview,wrapAsync(async(req,res)=>{
    let {id} = req.params
    let Listing =await listing.findById(id)
    let newReview = new review(req.body.review);
    newReview.author=req.user._id;
    Listing.reviews.push(newReview);
   await newReview.save()
   await Listing.save()
   req.flash("success","new review Added");
    res.redirect(`/listings/${Listing._id}`);

}));
//delete Review route

router.delete("/:reviewId",isLoggedIn,isReviewAuthor,wrapAsync(async (req,res)=>{
    let {id,reviewId}= req.params;
    await listing.findByIdAndUpdate(id,{$pull :{reviews:reviewId}});
    await review.findByIdAndDelete(reviewId);
    req.flash("success","review deleted");
    res.redirect(`/listings/${id}`);

}))
module.exports = router;
