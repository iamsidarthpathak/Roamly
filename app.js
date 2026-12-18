const express = require("express");
const app = express();
const mongoose = require("mongoose");
const listing= require("./models/listing.js");
const methosOverride = require("method-override");
const ejsMate = require("ejs-mate");
//ejs setup
const path = require("path");
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
//parsing
app.use(express.urlencoded({extended:true}));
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

const port = 8080;
app.listen(port,()=>{
    console.log(`server is listening at port ${port}`);
})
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

//request to see all the listing
app.get("/listings",async(req,res)=>{
    const allListing = await listing.find({});
     res.render("listing/index.ejs",{allListing});
})

// new route 
app.get("/listings/new",(req,res)=>{
    res.render("listing/new.ejs");
})

//show route means containg details about individual list
app.get("/listings/:id",async(req,res)=>{
    let {id}= req.params;
    const list =await listing.findById(id)
    res.render("listing/show.ejs",{list});


})

//create route 
app.post("/listings",async(req,res)=>{
    let newlisting= new listing(req.body.listing);
      await newlisting.save();
    res.redirect("/listings");
})

//edit route 
app.get("/listings/:id/edit",async(req,res)=>{
    let {id}=req.params;
    const list = await listing.findById(id)
    res.render("listing/edit.ejs",{list});
})
//update route
app.put("/listings/:id/",async(req,res)=>{
    let {id}= req.params;
    await listing.findByIdAndUpdate(id, { ...req.body.listing });
    res.redirect(`/listings/${id}`)
})

//delete route
app.delete("/listings/:id",async(req,res)=>{
    let{id} = req.params;
    const deltedListing =await listing.findByIdAndDelete(id);
    res.redirect("/listings")

})