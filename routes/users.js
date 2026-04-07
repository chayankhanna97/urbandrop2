var express = require('express');
var router = express.Router();
const conn = require('../my_modules/connection')
let session = require("express-session");
const {del} = require("express/lib/application");
/* GET users listing. */
router.get('/', isUserLoggedIn, function (req, res, next) {

    res.render("user/userhome", {usersession: session.usersession})

});
router.post('/add_product', function (req, res, next) {
    let {name, descp, weight, price} = req.body;
    let photo1 = req.files.photo1;
    let photo2 = req.files.photo2;

    let select = `select * from products where name='${name}' and user='${session.usersession}'`;
    conn.query(select, (err, row) => {
        if (err) throw err;
        if (row.length > 0) {
            res.send("exists");
        } else {
            var path1 = "public/products/" + photo1.name;
            var dbpath1 = "products/" + photo1.name;
            photo1.mv(path1, (err) => {
                if (err) throw err;
            })
            var path2 = "public/products/" + photo2.name;
            var dbpath2 = "products/" + photo2.name;
            photo2.mv(path2, (err) => {
                if (err) throw err;
            })
            let insert = `insert into products values(null,'${name}','${descp}','${dbpath1}','${dbpath2}','${session.usersession}','${weight}',${price},'pending')`;
            console.log(insert);
            conn.query(insert, (err) => {
                if (err) throw err;
                res.send("inserted");
            })
        }
    })
});

router.get("/get_products", (req, res) => {
    var select = "select * from products where user='" + session.usersession + "'";
    conn.query(select, (err, rows) => {
        if (err) throw err;
        if (rows.length > 0) {
            res.send(rows);
        } else {
            res.send("zero");
        }
    })
})

router.get("/del_product", (req, res) => {
    var id = req.query.q;
    // console.log(id);
    var delQuery = `delete from products where pro_id=` + id;
    console.log(delQuery);
    console.log(delQuery);
    conn.query(delQuery, (err) => {
        if (err) throw err;
        res.send("deleted")
    })
})

router.get("/get_price", (req, res) => {
    var weight = req.query.w;
    console.log(weight);
    if (weight == "<1") {
        res.send("100");
    } else if (weight == "1-2") {
        res.send("200");
    } else if (weight == "2-3") {
        res.send("300");
    } else if (weight == "3-4") {
        res.send("400");
    } else {
        res.send("500");
    }
})

router.get("/addtocart", (req, res) => {
    var id = req.query.q;

    var select = "select * from cart where product=" + id + " and email='" + session.usersession + "'";
    console.log(select);
    conn.query(select, (err, row) => {
        if (err) throw err;
        if (row.length > 0) {
            console.log("exists");
            res.send("exists");
        } else {
            let insert = `insert into cart values(null,${id},'${session.usersession}')`;
            conn.query(insert, (err) => {
                if (err) throw err;
                res.send("inserted");
            })
        }
    })
})

router.get("/cart-count", (req, res) => {
    var select = "select count(id) as rowcount from cart where email='" + session.usersession + "'";
    console.log(select);
    conn.query(select, (err, row) => {
        if (err) throw err;
        var rc = row[0].rowcount;
        console.log(rc);
        res.send(rc.toString());
    })
})

router.get("/logout", (req, res) => {
    session.usersession = undefined;
    res.redirect("/login");
})

router.get('/cart-items', isUserLoggedIn, function (req, res, next) {
    res.render("user/my-cart", {usersession: session.usersession})

});

router.get("/get-cart-items", (req, res) => {
    var select = "select * from cart right join products on products.pro_id = cart.product where cart.email='" + session.usersession + "'";
    console.log(select);
    conn.query(select, (err, rows) => {
        if (err) throw err;
        if (rows.length > 0) {
            res.send(rows);
        } else {
            res.send("no data");
        }
    })
})

router.get("/get_adr_loc", (req, res) => {
    let select = "select address,loc_name, city from users inner join locations on locations.loc_id = users.location where email='" + session.usersession + "'";
    conn.query(select, (err, row) => {
        if (err) throw err;
        res.send(row);
    })
})

router.post("/place-new-order", (req, res) => {
    console.log(req.body);
    let {amount, ref_id, pick_from, location, city, recipient, address, pay_method, gt} = req.body;
    let useremail = session.usersession;
    let insertOrder = `INSERT INTO \`orders\`( \`recipient_address\`, \`city\`, \`pick_from\`, \`recipient_name\`, \`grand_total\`,\`status\`,user) 
VALUES ('${address}','${city}','${pick_from}','${recipient}',${gt},'paid','${useremail}')`;
    conn.query(insertOrder, (err) => {
        if (err) throw err;
        let getorderid = "select max(order_id) as maxorderid from orders";
        conn.query(getorderid, (err, row) => {
            if (err) throw err;
            let maxid = row[0].maxorderid;
            let cartitems = "select * from cart where email='" + session.usersession + "'";
            conn.query(cartitems, (err, rows) => {
                if (err) throw err;
                if (rows.length > 0) {
                    for (let i = 0; i < rows.length; i++) {
                        let product = rows[i].product;
                        let orderdetail = `insert into order_details values(null,${product},${maxid})`;
                        conn.query(orderdetail, (err) => {
                            if (err) throw err;
                        })
                    }
                    let delcart = "delete from cart where email='" + useremail + "'";
                    conn.query(delcart, (err) => {
                        if (err) throw err;
                        res.send("success");
                    })
                }
            })
        })
    })

})
router.get("/thank-you", isUserLoggedIn,(req, res) => {

        res.render("user/thank-you", {usersession: session.usersession})

})

router.get("/my-orders", isUserLoggedIn,(req, res) => {
        res.render("user/my-orders", {usersession: session.usersession})

})
router.get("/get-orders", (req, res) => {
    let select = `select DATE_FORMAT(order_datetime, "%d-%m-%Y %T") as book_dtime,orders.* from orders where user='` + session.usersession + `'`;
    console.log(select);
    conn.query(select, (err, rows) => {
        if (err) throw err;
        if (rows.length > 0)
            res.send(rows);
        else
            res.send("zero")
    })
})

router.get("/order-details", (req, res) => {
    let {oid} = req.query;
    console.log("Order Id: " + oid);
    let Query = "select * from order_details inner join products on products.pro_id=order_details.product where order_id=" + oid;
    conn.query(Query, (err, rows) => {
        if (err) throw err;
        if (rows.length > 0) {
            console.log(rows);
            res.send(rows);
        }
    })
})

router.get("/del-cart", (req, res) => {
    let {id} = req.query;
    let delSQL = "delete from cart where id=" + id;
    console.log(delSQL)
    conn.query(delSQL, (err) => {
        if (err) throw err;
        res.send("deleted");
    })
})

function isUserLoggedIn(req, res, next) {
    if (session.usersession !== undefined)
        next()
    else
        res.redirect('/login');
}

module.exports = router;
