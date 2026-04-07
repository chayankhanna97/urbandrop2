var express = require('express');
var router = express.Router();
const conn = require('../my_modules/connection')
let session = require("express-session");
var nodeMailer = require('nodemailer');
/* GET users listing. */
router.get('/', isAdminLoggedIn, function (req, res, next) {
        res.render('admin/ahome', {asession: session.adminsession});

});
router.get('/manage-admins', isAdminLoggedIn,function (req, res, next) {

        res.render('admin/manage-admins');

});

router.get('/manage-cities',isAdminLoggedIn, function (req, res, next) {

        res.render('admin/manage-cities');

});

router.get("/get-admins", (req, res) => {
    let Select = `select * from admin where username !='${session.adminsession}'`;
    console.log(Select);
    conn.query(Select, (err, rows) => {
        if (err) throw err;
        if (rows.length > 0) {
            res.send(rows);
        } else {
            res.send("no co-admin");
        }
    })
});

router.post("/insert-admin", (req, res) => {
    let {username, pass, fullname, email, phone} = req.body;

    let select = "select * from admin where username='" + username + "'";
    conn.query(select, (err, row) => {
        if (err) throw err;
        if (row.length > 0) {
            res.send("exists");
        } else {

            let insert = `insert into admin values('${username}','${pass}','${fullname}','${email}','${phone}')`;
            conn.query(insert, (err) => {
                if (err) throw err;
                res.send("inserted");
            })
        }
    })
});

router.post("/insert-city", (req, res) => {
    let {state, cname, pincode} = req.body;

    let select = "select * from cities where name='" + cname + "'";
    conn.query(select, (err, row) => {
        if (err) throw err;
        if (row.length > 0) {
            res.send("exists");
        } else {

            let insert = `insert into cities values('${cname}','${state}','${pincode}')`;
            conn.query(insert, (err) => {
                if (err) throw err;
                res.send("inserted");
            })
        }
    })
});

router.get("/get-cities", (req, res) => {
    let select = "select * from cities";
    conn.query(select, (err, rows) => {
        if (err) throw err;
        if (rows.length > 0) {
            res.send(rows);
        } else {
            res.send("no data");
        }
    })
})

router.get("/get-locations", (req, res) => {
    let select = "select * from locations";
    conn.query(select, (err, rows) => {
        if (err) throw err;
        if (rows.length > 0) {
            res.send(rows);
        } else {
            res.send("no data");
        }
    })
})

router.get("/del_city", (req, res) => {
    let {q} = req.query;
    var delQuery = `delete from cities where name='${q}'`;
    conn.query(delQuery, (err) => {
        if (err) {
            res.send('error');
        } else {
            res.send("deleted");
        }
    })
})

router.get("/logout", (req, res) => {
    session.adminsession = undefined;
    res.redirect("/admin-login");
})

router.get("/manage-locations", isAdminLoggedIn,(req, res) => {
    res.render("admin/manage-locations")
})

router.post("/insert-loc", (req, res) => {
    let {city, loc} = req.body;

    let select = "select * from locations where loc_name='" + loc + "'";
    conn.query(select, (err, row) => {
        if (err) throw err;
        if (row.length > 0) {
            res.send("exists");
        } else {
            let insert = `insert into locations values(null,'${loc}','${city}')`;
            conn.query(insert, (err) => {
                if (err) throw err;
                res.send("inserted");
            });
        }
    })
});

router.get("/del_loc", (req, res) => {
    let {q} = req.query;
    var delQuery = `delete from locations where loc_id='${q}'`;
    conn.query(delQuery, (err) => {
        if (err) {
            res.send('error');
        } else {
            res.send("deleted");
        }
    })
});
router.get("/change-password", isAdminLoggedIn,(req, res) => {

        res.render("admin/admin_changepassword", {asession: session.adminsession});

})

router.post("/updatepass_action", (req, res) => {
    let {username, opass, npass, cpass} = req.body;
    let select = `select * from admin where username='${username}' and pass='${opass}'`;
    conn.query(select, (err, row) => {
        if (err) {
            res.send("error");
        } else {
            if (row.length > 0) {
                if (npass == cpass) {
                    let update = `update admin set pass='${npass}' where username='${username}'`;
                    conn.query(update, (err) => {
                        if (err) throw err;
                        res.send("updated");
                    })
                } else {
                    res.send("new not");
                }
            } else {
                res.send("old not");
            }
        }
    })
})
router.get("/pending-delivery-partners", isAdminLoggedIn,(req, res) => {
        res.render("admin/app_unapp_delpartners")

})

router.get("/rejected-delivery-partners", isAdminLoggedIn,(req, res) => {

        res.render("admin/rejected_delpartners")

})
router.get("/accepted-delivery-partners", isAdminLoggedIn,(req, res) => {

        res.render("admin/accepted_delpartners")

})
router.get("/get_pending_partners", (req, res) => {
    var Select = "select * from delivery_partner where status='pending'";
    conn.query(Select, (err, rows) => {
        if (err) throw err;
        if (rows.length > 0) {
            res.send(rows);
        } else {
            res.send("no data");
        }
    })
})

router.get("/get_accepted_partners", (req, res) => {
    var Select = "select * from delivery_partner where status='accept'";
    conn.query(Select, (err, rows) => {
        if (err) throw err;
        if (rows.length > 0) {
            res.send(rows);
        } else {
            res.send("no data");
        }
    })
})
router.get("/get_rejected_partners", (req, res) => {
    var Select = "select * from delivery_partner where status='reject'";
    conn.query(Select, (err, rows) => {
        if (err) throw err;
        if (rows.length > 0) {
            res.send(rows);
        } else {
            res.send("no data");
        }
    })
})

router.get("/update-status-dp", (req, res) => {
    let {id, ac, e} = req.query;
    console.log(e);
    let update = `update delivery_partner set status='${ac}' where dp_id=${id}`;
    console.log(update);
    var msg='';
    if(ac =="accept"){
         msg="Hello Delivery Partner, <br>Your account has been approved  by the admin <br/>You can now login to your account.<br/>Thank You."
    }
    else{
         msg="Hello Delivery Partner,<br/>Your account has been rejected by the admin<br/>Thank you."
    }
    conn.query(update, (err) => {
        if (err) throw err;
        let mailer = nodeMailer.createTransport({
            service: "gmail",
            auth: {
                user: "nodeemailtesting43@gmail.com",
                pass: "oarbcjnfpyeeyqhn"
            }
        })

        const options = {
            from: "nodeemailtesting43@gmail.com",
            to: e,
            subject: "Status Update",
            text: msg
        }


        mailer.sendMail(options, (err) => {
            if (err)
                console.log(err)
            else {
                console.log("sent");
                res.send("sent");
            }
        })

    })
})

router.get("/paid-orders", isAdminLoggedIn,(req, res) => {

        res.render("admin/paid-orders")

})
router.get("/get-paid-orders",(req,res)=>{
    var dt=new Date();
    var tdate = dt.getDate();

    var tmon=dt.getMonth()+1;
    if(tmon <9){
        tmon ="0"+tmon;
    }
    if(tdate < 9)
        tdate="0"+tdate;
    console.log(tdate)
    var tyear = dt.getFullYear();

    var td = tyear+"-"+tmon+"-";
    let sQuery ="select DATE_FORMAT(orders.order_datetime,'%d-%m-%Y %T') as odatetime, orders.* from orders where status='paid' and order_datetime like '"+td+"%'";
    console.log(sQuery);
    conn.query(sQuery,(err,rows)=>{
        if(err) throw err;
        if(rows.length > 0){
            res.send(rows);
        }
        else{
            res.send("zero")
        }
    })
});
router.get("/get-dp",(req,res)=>{
    var sQuery="select * from delivery_partner where status='accept'";
    conn.query(sQuery,(err,rows)=>{
        if(err) throw err;
        if(rows .length >0){
            res.send(rows)
        }
        else{
            res.send("zero");
        }
    })
})
router.post("/update-order",(req,res)=>{
    let {order,delivery_partner} = req.body;

    let selectSQL= "select email from delivery_partner where dp_id="+delivery_partner;
    conn.query(selectSQL,(err,row)=>{
        let email=row[0].email;

        let mailer = nodeMailer.createTransport({
            service: "gmail",
            auth: {
                user: "nodeemailtesting43@gmail.com",
                pass: "oarbcjnfpyeeyqhn"
            }
        })
        const options = {
            from: "nodeemailtesting43@gmail.com",
            to: email,
            subject: "New order assigned",
            text: "hello,\n You have been assigned a new order. Open your dashboard and have a look.\n Thank You."
        }
        mailer.sendMail(options, (err) => {
            if (err)
                console.log(err)
            else{
                console.log("sent");

                let updateSQL =`update orders set partner=${delivery_partner}, status='assigned' where order_id=${order}`;
                conn.query(updateSQL,(err)=>{
                    if(err) throw err;
                    res.send("updated");
                })
            }
        })
    })

})
router.get("/view-all-orders",isAdminLoggedIn,(req,res)=>{

        res.render("admin/all-orders")

})

router.get("/get-orders", (req, res) => {
    let select = `select DATE_FORMAT(order_datetime, "%d-%m-%Y %T") as book_dtime,orders.* from orders where status!='paid'`;
    console.log(select);
    conn.query(select, (err, rows) => {
        if (err) throw err;
        if (rows.length > 0)
            res.send(rows);
        else
            res.send("zero")
    })
})
router.get("/order-details",(req,res)=>{
    let {oid} = req.query;
    console.log("Order Id: "+oid);
    let Query="select * from order_details inner join products on products.pro_id=order_details.product where order_id="+oid;
    conn.query(Query,(err,rows)=>{
        if(err) throw err;
        if(rows.length > 0){
            console.log(rows);
            res.send(rows);
        }
    })
})
function  isAdminLoggedIn(req,res,next){
    if (session.adminsession != undefined)
        next();
    else
        res.redirect('/admin-login')
}
module.exports = router;
