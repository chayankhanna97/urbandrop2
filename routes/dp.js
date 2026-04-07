var express = require('express');
var router = express.Router();
const conn = require('../my_modules/connection')
let session = require("express-session");
/* GET users listing. */
router.get('/', isDpLoggedIn,function (req, res, next) {
    res.render("dp/dphome", {dpsession: session.dpsession})

});
router.get('/old-bookings', isDpLoggedIn,function (req, res, next) {
    res.render("dp/old-bookings", {dpsession: session.dpsession})

});


router.get("/change-password", isDpLoggedIn,(req, res) => {
        res.render("dp/dp_changepassword", {dpsession: session.dpsession});

})

router.get("/get-assigned-orders", (req, res) => {
    var dt = new Date();
    var tdate = dt.getDate();
    var tmon = dt.getMonth() + 1;
    if (tmon < 9) {
        tmon = "0" + tmon;
    }
    var tyear = dt.getFullYear();
    var tdate = tyear + "-" + tmon;
    let sQuery = "select DATE_FORMAT(orders.order_datetime,'%d-%m-%Y %T') as odatetime, orders.* from orders where status='assigned' and order_datetime like '" + tdate + "%' and partner=" + session.dp_id;
    console.log(sQuery);
    conn.query(sQuery, (err, rows) => {
        if (err) throw err;
        if (rows.length > 0) {
            res.send(rows);
        } else {
            res.send("zero")
        }
    })
})

router.get("/get-old-orders", (req, res) => {
    var dt = new Date();
    var tdate = dt.getDate();
    var tmon = dt.getMonth() + 1;
    if (tmon < 9) {
        tmon = "0" + tmon;
    }
    var tyear = dt.getFullYear();
    var tdate = tyear + "-" + tmon + "-" + tdate;
    let sQuery = "select DATE_FORMAT(orders.order_datetime,'%d-%m-%Y %T') as odatetime, orders.* from orders where partner=" + session.dp_id;
    console.log(sQuery);
    conn.query(sQuery, (err, rows) => {
        if (err) throw err;
        if (rows.length > 0) {
            res.send(rows);
        } else {
            res.send("zero")
        }
    })
})


router.post("/update-order", (req, res) => {
    console.log(req.body);
    let {order, recipient_person} = req.body;

    let updateSQL = "update orders set status='delivered' , recieved_by='" + recipient_person + "' where order_id=" + order;
    conn.query(updateSQL, (err) => {
        if (err) throw err;
        res.send("delivered");
    })
})

router.get("/completed-orders", isDpLoggedIn,(req, res) => {
        res.render("dp/completed-orders", {dpsession: session.dpsession});

})

router.get("/get-completed-orders", (req, res) => {
    let sQuery = "select DATE_FORMAT(orders.order_datetime,'%d-%m-%Y %T') as odatetime, orders.* from orders where status='delivered' and partner=" + session.dp_id;
    console.log(sQuery);
    conn.query(sQuery, (err, rows) => {
        if (err) throw err;
        if (rows.length > 0) {
            res.send(rows);
        } else {
            res.send("zero")
        }
    })
})

router.get("/logout", (req, res) => {
    session.dpsession = undefined;
    res.redirect("/dp-login");
})

function isDpLoggedIn(req, res, next) {
    if (session.dpsession !== undefined)
        next()
    else
        res.redirect("/dp-login")
}

module.exports = router;
