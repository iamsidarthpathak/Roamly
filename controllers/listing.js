
const listing = require("../models/listing")

module.exports.index = async(req,res)=>{
    const allListing = await listing.find({});
     res.render("listing/index.ejs",{allListing});
}

module.exports.renderNewForm=(req,res)=>{
    res.render("listing/new.ejs");
}

module.exports.showListing=(async(req,res)=>{
    let {id}= req.params;
    const list =await listing.findById(id).populate({path :"reviews",populate :{path :"author"},}).populate("owner")
    
    if(!list){
        req.flash("error","Listing you requested for does'nt exist");
        return res.redirect("/listings")
    }
    res.render("listing/show.ejs",{list});


})


module.exports.createListing =(async (req, res, next) => {
    if (!req.body || !req.body.listing) {
        return next(new expressError(400, "send valid listing with request"));
    }
    let url =req.file.path;
    let fileName=req.file.filename;
    const newListing = new listing(req.body.listing);
    newListing.owner = req.user._id;
    newListing.image = {url,fileName};
    await newListing.save();
    req.flash("success","new listing created");
    res.redirect("/listings");
});


module.exports.renderEditForm=async(req,res)=>{
    let {id}=req.params;
    const list = await listing.findById(id)
    if(!list){
        req.flash("error","Listing you requested for doesn't exist");
        return res.redirect("/listings")
    }
    let originalImage=list.image.url;
    originalImage=originalImage.replace("/upload","/upload/h_300,w_250");
    res.render("listing/edit.ejs",{list,originalImage});
}

module.exports.updateListing=async(req,res)=>{
     if (!req.body || !req.body.listing) {
        return next(new expressError(400, "send valid listing with request"));
    }
    let {id}= req.params;
   
   let list = await listing.findByIdAndUpdate(id,{...req.body.listing})
    if(typeof req.file!=="undefined"){
        let url =req.file.path;
    let fileName=req.file.filename;
    list.image = {url,fileName}
    await list.save();
    }
    req.flash("success","listing updated");
    res.redirect(`/listings/${id}`)
}

module.exports.deleteListing = async(req,res)=>{
    let{id} = req.params;
    const deltedListing =await listing.findByIdAndDelete(id);
    req.flash("success","listing deleted");
    res.redirect("/listings")

}