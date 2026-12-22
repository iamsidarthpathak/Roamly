const express = require("express");
const router = express.Router({mergeParams: true});
const wrapAsync = require("../utils/wrapAsync.js");
const routeController = require("../controllers/review.js")
const{validateReview,isLoggedIn,isReviewAuthor}=require("../middleware.js")



const review= require("../models/review.js");
const listing= require("../models/listing.js");




//post route
router.post("/",isLoggedIn,validateReview,wrapAsync(routeController.createReview));
//delete Review route

router.delete("/:reviewId",isLoggedIn,isReviewAuthor,wrapAsync(routeController.deleteReview ))
module.exports = router;
