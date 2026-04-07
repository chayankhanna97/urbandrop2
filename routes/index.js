let express = require('express');
let router = express.Router();
const conn = require('../my_modules/connection')
let session = require("express-session");
/* GET home page. */
router.get('/', function (req, res, next) {
    res.render('public/index', {title: 'Express'});
});
router.get('/contact-us', function (req, res, next) {
    res.render('public/contact-us');
});
router.get('/admin-login', function (req, res, next) {
    res.render('public/adminlogin');
});

router.post("/alogin_action", (req, res) => {
    console.log(req.body);
    let {username, password} = req.body;
    let Query = `select * from admin where username='${username}' and pass='${password}'`;
    console.log(Query);
    conn.query(Query, (err, row) => {
        if (err)
            res.send(err.message)
        if (row.length > 0) {
            session.adminsession = username;
            res.send("loggedin");
        } else {
            res.send("error");
        }
    })
})
router.get("/about-us", (req, res) => {
    res.render("public/about-us")
})
router.get("/signup", (req, res) => {
    res.render("public/signup")
})

router.post("/signup_action", (req, res) => {
    let {fullname, phone, email, pass, cpass, addr, location} = req.body;
    let photo= req.files.photo;
    let select = `select * from users where email='${email}'`;
    console.log(select);
    conn.query(select, (err, row) => {
        if (err) throw err;
        if (row.length > 0) {
            res.send("exists");
        }
        else{
            var path="public/images/"+photo.name;
            photo.mv(path,(err)=>{
                if(err) throw err;
            })
            var insert=`insert into users values('${email}','${pass}','${fullname}','${phone}','${addr}',${location},'${path}')`
            console.log(insert)
            conn.query(insert,(err)=>{
                if(err) throw err;
                res.send("inserted");
            })
        }

    })
})

router.get("/login",(req,res)=>{
    res.render('public/login')
})
router.post("/login_action",(req,res)=>{
    let {email, pass} = req.body;
    let select=`select * from users where email='${email}' and password = '${pass}'`;
    conn.query(select,(err,row)=>{
        if(err) throw err;
        if(row.length > 0){
            session.usersession = email;
            res.send("Logged In");
        }
        else{
            res.send("error");
        }
    })
})

router.get("/delivery-partner",(req,res)=>{
    res.render("public/delivery-partner")
});
router.post("/dp-signup",(req,res)=>{
    let {name,aadhar,cno,city,email,pass} = req.body;
    var photo = req.files.photo;
    var select=`select * from delivery_partner where contact_no='${cno}'`;
    conn.query(select,(err,row)=>{
        if(err) throw err;
        if(row.length >0){
            res.send("exists");
        }
        else{
            let path="public/images/"+photo.name;
            let dbpath="images/"+photo.name;
            photo.mv(path,(err)=>{
                if(err) throw err;
            })
            let insert=`insert into delivery_partner values(null,'${name}','${aadhar}','${dbpath}','${cno}','${pass}','${city}','${email}','pending')`;
            conn.query(insert,(err)=>{
                if(err) throw err;
                res.send("inserted");
            })
        }
    })
});

router.get("/dp-login",(req,res)=>{
    res.render("public/dp-login")
})
router.post("/dp-login_action",(req,res)=>{
    let {no,pass} = req.body;
    console.log(no,pass);
    let Select=`select * from delivery_partner where contact_no='${no}' and pass='${pass}'`;
    conn.query(Select,(err,row)=>{
        if(err) throw err;
        if(row.length > 0){
            console.log(row[0].status);
            if(row[0].status!="reject"){
                session.dpsession = no;
                session.dp_id = row[0].dp_id;
                res.send("logged in");
            }
            else{
                res.send("reject")
            }
        }
        else{
            res.send("error");
        }
    })

})



module.exports = router;
