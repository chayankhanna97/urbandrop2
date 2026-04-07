let mysql=require('mysql');

const conn=mysql.createConnection({
    host:"localhost",
    user:"root",
    password:"system",
    database:"swiggy_genie"
})
conn.connect(function(err)
{
    if(err)throw err;
    console.log('connection created http://localhost:3000');
});
module.exports=conn;