const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");

const listing = require("../models/listing.js");
const expressError = require("../utils/expressError.js");
const {isLoggedIn} = require("../middleware.js")
const {isOwner,validateListing} = require("../middleware.js")
const routeController = require("../controllers/listing.js")




//request to see all the listing
router.get("/",wrapAsync(routeController.index))

// new route 
router.get("/new",isLoggedIn,routeController.renderNewForm);

//show route means containg details about individual list
router.get("/:id",wrapAsync(routeController.showListing))

//create route 
router.post("/",isLoggedIn,validateListing, wrapAsync(routeController.createListing));

//edit route 
router.get("/:id/edit",isLoggedIn,isOwner,wrapAsync(routeController.renderEditForm))
//update route
router.put("/:id/",isLoggedIn,isOwner,validateListing,wrapAsync(routeController.updateListing))

//delete route
router.delete("/:id",isLoggedIn,isOwner,wrapAsync(routeController.deleteListing))
module.exports = router;