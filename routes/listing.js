const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");

const listing = require("../models/listing.js");
const expressError = require("../utils/expressError.js");
const {isLoggedIn} = require("../middleware.js")
const {isOwner,validateListing} = require("../middleware.js")
const routeController = require("../controllers/listing.js")




//request to see all the listing
router.route("/")
.get(wrapAsync(routeController.index))
.post(isLoggedIn,validateListing, wrapAsync(routeController.createListing));


router.route("/:id")
.get(wrapAsync(routeController.showListing))
.put(isLoggedIn,isOwner,validateListing,wrapAsync(routeController.updateListing))
.delete(isLoggedIn,isOwner,wrapAsync(routeController.deleteListing))

router.get("/new",isLoggedIn,routeController.renderNewForm);




router.get("/:id/edit",isLoggedIn,isOwner,wrapAsync(routeController.renderEditForm))




module.exports = router;